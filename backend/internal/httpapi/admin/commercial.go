package admin

import (
	"errors"
	"fmt"
	"net/http"
	"strings"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"

	"criedoseujeito/api/internal/clock"
	"criedoseujeito/api/internal/contracts"
	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/identity"
	"criedoseujeito/api/internal/plans"
	"criedoseujeito/api/internal/themes"
)

// Commercial management (decision 0051): catalogue, offers, contracts, programmed changes, groups and money. Nothing
// here accepts anything in a shop's name: acceptance is only the shop's API.

func (s *server) commercialProblem(w http.ResponseWriter, r *http.Request, err error) {
	var refusal *contracts.Refusal
	var pg *pgconn.PgError
	switch {
	case errors.As(err, &refusal):
		status := http.StatusConflict
		if refusal.Code == "INVALID" {
			status = http.StatusBadRequest
		}
		comum.Problem(w, r, status, refusal.Code, refusal.Message)
	case errors.Is(err, pgx.ErrNoRows):
		comum.Problem(w, r, http.StatusNotFound, "NOT_FOUND", "Não encontrado")
	case errors.As(err, &pg) && pg.Code == "23505":
		comum.Problem(w, r, http.StatusConflict, "ALREADY", "Isso já está registrado.")
	case errors.As(err, &pg) && (pg.Code == "22P02" || pg.Code == "22007" || pg.Code == "22008"):
		comum.Problem(w, r, http.StatusBadRequest, "INVALID", "Confira os dados informados.")
	case errors.As(err, &pg) && (pg.Code == "23503" || pg.Code == "23514"):
		comum.Problem(w, r, http.StatusBadRequest, "INVALID", "Confira os dados informados.")
	default:
		if !s.planProblem(w, r, err) {
			s.Fail(w, r, err)
		}
	}
}

// commercial runs a change as the platform, records it and answers what fn returns.
func (s *server) commercial(w http.ResponseWriter, r *http.Request, a identity.Admin, action string, fn func(pgx.Tx) (any, error)) {
	var out any
	err := db.PlatformTx(r.Context(), s.Pool, func(tx pgx.Tx) (err error) {
		if out, err = fn(tx); err != nil || action == "" {
			return err
		}
		return themes.Audit(r.Context(), tx, a.UserID, action, "commercial", comum.Info(r).ID, "{}")
	})
	switch {
	case err != nil:
		s.commercialProblem(w, r, err)
	case out == nil:
		w.WriteHeader(http.StatusNoContent)
	default:
		comum.WriteJSON(w, http.StatusOK, out)
	}
}

func rows[T any](r *http.Request, tx pgx.Tx, sql string, args ...any) ([]T, error) {
	q, err := tx.Query(r.Context(), sql, args...)
	if err != nil {
		return nil, err
	}
	return pgx.CollectRows(q, pgx.RowToStructByPos[T])
}

type statusCount struct {
	Status string `json:"status"`
	Count  int    `json:"count"`
}

type groupRow struct {
	ID      string `json:"id"`
	Name    string `json:"name"`
	Note    string `json:"note"`
	Members int    `json:"members"`
}

// adminCommercial is the overview: settings, indicators and groups.
func (s *server) adminCommercial(w http.ResponseWriter, r *http.Request, a identity.Admin) {
	s.commercial(w, r, a, "", func(tx pgx.Tx) (any, error) {
		settings, err := contracts.ReadSettings(r.Context(), tx)
		if err != nil {
			return nil, err
		}
		today := clock.Today()
		var n struct {
			Free      int   `json:"free"`
			Paying    int   `json:"paying"`
			MRR       int64 `json:"mrrCents"`
			Open      int64 `json:"openCents"`
			Overdue   int64 `json:"overdueCents"`
			Received  int64 `json:"received30Cents"`
			Renewals  int   `json:"renewals30"`
			Pending   int   `json:"pendingAcceptance"`
			Unsigned  int   `json:"unsigned"`
			Upgrades  int   `json:"upgrades30"`
			Downgrade int   `json:"downgrades30"`
			Cancels   int   `json:"cancellations30"`
		}
		// An annual price is worth a twelfth a month; what is projected is never called received.
		err = tx.QueryRow(r.Context(), `
			WITH now AS (SELECT c.id, c.status, t.cycle, t.price_cents, t.ends_on FROM contract c
			  JOIN contract_term t ON t.contract_id = c.id AND t.closed_on IS NULL WHERE c.status <> 'ENDED')
			SELECT count(*) FILTER (WHERE cycle = 'NONE'), count(*) FILTER (WHERE cycle <> 'NONE'),
			  coalesce(sum(CASE cycle WHEN 'ANNUAL' THEN (price_cents + 6) / 12 WHEN 'MONTHLY' THEN price_cents ELSE 0 END) FILTER (WHERE status <> 'SUSPENDED'), 0),
			  (SELECT coalesce(sum(amount_cents), 0) FROM invoice WHERE status = 'OPEN'),
			  (SELECT coalesce(sum(amount_cents), 0) FROM invoice WHERE status = 'OPEN' AND due_on < $1::date),
			  (SELECT coalesce(sum(amount_cents), 0) FROM payment WHERE created_at > now() - interval '30 days'),
			  count(*) FILTER (WHERE ends_on <= $1::date + 30),
			  (SELECT count(*) FROM contract_change WHERE status = 'AWAITING_ACCEPTANCE'),
			  (SELECT count(*) FROM now x WHERE NOT EXISTS (SELECT 1 FROM contract_acceptance a WHERE a.contract_id = x.id)),
			  (SELECT count(*) FROM contract_event WHERE action = 'TERM_UPGRADED' AND created_at > now() - interval '30 days'),
			  (SELECT count(*) FROM contract_event WHERE action = 'TERM_PLAN_CHANGED' AND created_at > now() - interval '30 days'),
			  (SELECT count(*) FROM contract_event WHERE action = 'TERM_CANCELLED_TO_FREE' AND created_at > now() - interval '30 days')
			FROM now`, today).Scan(&n.Free, &n.Paying, &n.MRR, &n.Open, &n.Overdue, &n.Received, &n.Renewals, &n.Pending, &n.Unsigned, &n.Upgrades, &n.Downgrade, &n.Cancels)
		if err != nil {
			return nil, err
		}
		status, err := rows[statusCount](r, tx, `SELECT status, count(*) FROM contract GROUP BY status ORDER BY status`)
		if err != nil {
			return nil, err
		}
		groups, err := rows[groupRow](r, tx, `SELECT g.id::text, g.name, g.note, count(m.contract_id) FROM commercial_group g
			LEFT JOIN commercial_group_member m ON m.group_id = g.id GROUP BY g.id ORDER BY lower(g.name)`)
		if err != nil {
			return nil, err
		}
		document, err := contracts.CurrentDocument(r.Context(), tx)
		if err != nil {
			return nil, err
		}
		return map[string]any{"settings": settings, "indicators": n, "arrCents": n.MRR * 12, "contracts": status, "groups": groups, "document": document}, nil
	})
}

func (s *server) adminCommercialSettings(w http.ResponseWriter, r *http.Request, a identity.Admin) {
	var in contracts.Settings
	if !comum.Decode(w, r, &in) {
		return
	}
	s.commercial(w, r, a, "", func(tx pgx.Tx) (any, error) {
		if err := in.Check(); err != nil {
			return nil, err
		}
		return nil, configChange(r, tx, a.UserID, "COMMERCIAL_SETTINGS", "commercial", in)
	})
}

// ---- catalogue ----

func planID(r *http.Request, tx pgx.Tx, code string) (id string, err error) {
	err = tx.QueryRow(r.Context(), `SELECT id::text FROM plan WHERE code = $1 FOR UPDATE`, code).Scan(&id)
	return id, err
}

func (s *server) adminPublishPlan(w http.ResponseWriter, r *http.Request, a identity.Admin) {
	s.commercial(w, r, a, "", func(tx pgx.Tx) (any, error) {
		return nil, planChange(r, tx, a.UserID, "PLAN_PUBLISHED", r.PathValue("code"), func() error {
			id, err := planID(r, tx, r.PathValue("code"))
			if err != nil {
				return err
			}
			// A paid plan goes on sale only with a price.
			var priced bool
			if err := tx.QueryRow(r.Context(), `SELECT v.price_cents = 0 OR EXISTS (SELECT 1 FROM plan_offer o WHERE o.plan_id = v.plan_id AND o.off_sale_at IS NULL)
			FROM plan_version v WHERE v.plan_id = $1::uuid ORDER BY v.version DESC LIMIT 1`, id).Scan(&priced); err != nil {
				return err
			}
			if !priced {
				return &contracts.Refusal{Code: "NO_OFFER", Message: "Cadastre o preço antes de publicar."}
			}
			_, err = tx.Exec(r.Context(), `UPDATE plan SET draft = false, active = true, archived_at = NULL WHERE id = $1::uuid`, id)
			return err
		})
	})
}

func (s *server) adminArchivePlan(w http.ResponseWriter, r *http.Request, a identity.Admin) {
	s.commercial(w, r, a, "", func(tx pgx.Tx) (any, error) {
		return nil, planChange(r, tx, a.UserID, "PLAN_ARCHIVED", r.PathValue("code"), func() error {
			code := r.PathValue("code")
			id, err := planID(r, tx, code)
			if err != nil {
				return err
			}
			var used int
			var chosen bool
			if err := tx.QueryRow(r.Context(), `SELECT
			(SELECT count(*) FROM contract_term t JOIN plan_version v ON v.id = t.plan_version_id JOIN contract c ON c.id = t.contract_id
			  WHERE v.plan_id = $1::uuid AND t.closed_on IS NULL AND c.status <> 'ENDED')
			+ (SELECT count(*) FROM contract_change x JOIN plan_version v ON v.id = x.plan_version_id
			  WHERE v.plan_id = $1::uuid AND x.status IN ('SCHEDULED', 'AWAITING_ACCEPTANCE', 'AWAITING_PAYMENT'))
			+ (SELECT count(*) FROM subscription s JOIN plan_version v ON v.id = s.plan_version_id JOIN tenant t ON t.id = s.tenant_id
			  WHERE v.plan_id = $1::uuid AND t.erased_at IS NULL),
			(SELECT value->>'defaultPlan' = $2 OR (SELECT value->>'freePlan' FROM platform_default WHERE key = 'commercial') = $2
			  FROM platform_default WHERE key = 'shop')`, id, code).Scan(&used, &chosen); err != nil {
				return err
			}
			switch {
			case chosen:
				return &contracts.Refusal{Code: "PLAN_IS_DEFAULT", Message: "Este é o plano das lojas novas ou o plano gratuito de retorno. Escolha outro antes."}
			case used > 0:
				return &contracts.Refusal{Code: "PLAN_IN_USE", Message: "Há contratos ou mudanças programadas neste plano. Retire-o de venda; os contratos continuam."}
			}
			_, err = tx.Exec(r.Context(), `UPDATE plan SET archived_at = now(), active = false WHERE id = $1::uuid`, id)
			return err
		})
	})
}

// adminSubstitute says which plan replaces one that leaves sale. It moves nobody.
func (s *server) adminSubstitute(w http.ResponseWriter, r *http.Request, a identity.Admin) {
	var in struct {
		Code string `json:"code"`
	}
	if !comum.Decode(w, r, &in) {
		return
	}
	s.commercial(w, r, a, "", func(tx pgx.Tx) (any, error) {
		id, err := planID(r, tx, r.PathValue("code"))
		if err != nil {
			return nil, err
		}
		var target any
		if in.Code != "" {
			other, err := planID(r, tx, in.Code)
			if err != nil {
				return nil, err
			}
			var cycle bool
			if err := tx.QueryRow(r.Context(), `WITH RECURSIVE chain AS (SELECT $1::uuid AS id UNION
				SELECT p.substitute_id FROM plan p JOIN chain c ON c.id = p.id WHERE p.substitute_id IS NOT NULL)
				SELECT EXISTS (SELECT 1 FROM chain WHERE id = $2::uuid)`, other, id).Scan(&cycle); err != nil {
				return nil, err
			}
			var usable bool
			if err := tx.QueryRow(r.Context(), `SELECT NOT draft AND active AND archived_at IS NULL FROM plan WHERE id = $1::uuid`, other).Scan(&usable); err != nil {
				return nil, err
			}
			if cycle || !usable {
				return nil, &contracts.Refusal{Code: "BAD_SUBSTITUTE", Message: "O substituto precisa estar à venda e não pode apontar de volta para este plano."}
			}
			target = other
		}
		return nil, planChange(r, tx, a.UserID, "PLAN_SUBSTITUTE", r.PathValue("code"), func() error {
			_, err := tx.Exec(r.Context(), `UPDATE plan SET substitute_id = $2::uuid WHERE id = $1::uuid`, id, target)
			return err
		})
	})
}

type offerRow struct {
	ID      string     `json:"id"`
	Cycle   string     `json:"cycle"`
	Cents   int        `json:"priceCents"`
	Starts  string     `json:"startsOn"`
	OffSale *time.Time `json:"offSaleAt,omitempty"`
}

func (s *server) adminOffers(w http.ResponseWriter, r *http.Request, a identity.Admin) {
	s.commercial(w, r, a, "", func(tx pgx.Tx) (any, error) {
		list, err := rows[offerRow](r, tx, `SELECT o.id::text, o.cycle, o.price_cents, to_char(o.starts_on, 'YYYY-MM-DD'), o.off_sale_at
			FROM plan_offer o JOIN plan p ON p.id = o.plan_id WHERE p.code = $1 ORDER BY o.cycle DESC, o.starts_on DESC, o.created_at DESC`, r.PathValue("code"))
		return map[string]any{"offers": list}, err
	})
}

// adminAddOffer publishes a price. Who already contracted keeps theirs.
func (s *server) adminAddOffer(w http.ResponseWriter, r *http.Request, a identity.Admin) {
	var in struct {
		Cycle      string `json:"cycle"`
		PriceCents int    `json:"priceCents"`
		StartsOn   string `json:"startsOn"`
	}
	if !comum.Decode(w, r, &in) {
		return
	}
	from, err := time.Parse(time.DateOnly, in.StartsOn)
	if (in.Cycle != contracts.Monthly && in.Cycle != contracts.Annual) || in.PriceCents <= 0 || in.PriceCents > 100_000_000 || err != nil || in.StartsOn < clock.Today() {
		s.FieldProblem(w, r, "offer", "Informe a periodicidade, um preço maior que zero e uma data de hoje em diante.")
		return
	}
	s.commercial(w, r, a, "", func(tx pgx.Tx) (any, error) {
		id, err := planID(r, tx, r.PathValue("code"))
		if err != nil {
			return nil, err
		}
		return nil, planChange(r, tx, a.UserID, "OFFER_PUBLISHED", r.PathValue("code"), func() error {
			return plans.PutOffer(r.Context(), tx, id, in.Cycle, in.PriceCents, from)
		})
	})
}

func (s *server) adminOfferOffSale(w http.ResponseWriter, r *http.Request, a identity.Admin) {
	s.commercial(w, r, a, "", func(tx pgx.Tx) (any, error) {
		var code string
		if err := tx.QueryRow(r.Context(), `SELECT p.code FROM plan_offer o JOIN plan p ON p.id = o.plan_id WHERE o.id = $1::uuid AND o.off_sale_at IS NULL`,
			r.PathValue("id")).Scan(&code); err != nil {
			return nil, err
		}
		return nil, planChange(r, tx, a.UserID, "OFFER_OFF_SALE", code, func() error {
			_, err := tx.Exec(r.Context(), `UPDATE plan_offer SET off_sale_at = now() WHERE id = $1::uuid`, r.PathValue("id"))
			return err
		})
	})
}

// ---- contracts ----

type contractRow struct {
	ShopID    string  `json:"shopId"`
	Shop      string  `json:"shop"`
	Company   string  `json:"company"`
	Status    string  `json:"status"`
	Plan      string  `json:"planName"`
	Code      string  `json:"planCode"`
	Version   int     `json:"version"`
	Cycle     string  `json:"cycle"`
	Cents     int     `json:"priceCents"`
	EndsOn    *string `json:"endsOn"`
	Protected *string `json:"protectedUntil"`
	Accepted  bool    `json:"accepted"`
	Pending   int     `json:"openChanges"`
}

// adminContracts lists them, filtered; "due" is days until the renewal.
func (s *server) adminContracts(w http.ResponseWriter, r *http.Request, a identity.Admin) {
	q := r.URL.Query()
	due := -1
	if v := q.Get("due"); v != "" {
		if _, err := fmt.Sscanf(v, "%d", &due); err != nil || due < 0 || due > 400 {
			s.FieldProblem(w, r, "due", "Informe os dias.")
			return
		}
	}
	s.commercial(w, r, a, "", func(tx pgx.Tx) (any, error) {
		list, err := rows[contractRow](r, tx, `
			SELECT t.id::text, trim(t.display_name || ' ' || t.unit_label), coalesce(co.name, ''), c.status, tm.plan_name, p.code, v.version, tm.cycle,
			  tm.price_cents, to_char(tm.ends_on, 'YYYY-MM-DD'), to_char(tm.protected_until, 'YYYY-MM-DD'),
			  EXISTS (SELECT 1 FROM contract_acceptance x WHERE x.contract_id = c.id),
			  (SELECT count(*) FROM contract_change x WHERE x.contract_id = c.id AND x.status IN ('SCHEDULED', 'AWAITING_ACCEPTANCE', 'AWAITING_PAYMENT'))
			FROM contract c JOIN tenant t ON t.id = c.tenant_id LEFT JOIN company co ON co.id = t.company_id
			JOIN contract_term tm ON tm.contract_id = c.id AND tm.closed_on IS NULL
			JOIN plan_version v ON v.id = tm.plan_version_id JOIN plan p ON p.id = v.plan_id
			WHERE t.erased_at IS NULL
			  AND ($1 = '' OR t.display_name ILIKE '%' || $1 || '%' OR co.name ILIKE '%' || $1 || '%' OR t.slug ILIKE '%' || $1 || '%')
			  AND ($2 = '' OR c.status = $2) AND ($3 = '' OR p.code = $3)
			  AND ($4 < 0 OR tm.ends_on <= $5::date + $4)
			  AND (NOT $6 OR EXISTS (SELECT 1 FROM contract_change x WHERE x.contract_id = c.id AND x.status = 'AWAITING_ACCEPTANCE'))
			ORDER BY tm.ends_on NULLS LAST, lower(t.display_name) LIMIT 200`,
			strings.TrimSpace(q.Get("q")), q.Get("status"), q.Get("plan"), due, clock.Today(), q.Get("pending") == "1")
		return map[string]any{"contracts": list}, err
	})
}

// contractOf gets the locked contract of the shop of the path.
func contractOf(r *http.Request, tx pgx.Tx, shopID string) (contracts.Contract, error) {
	return contracts.Get(r.Context(), tx, shopID, true)
}

func (s *server) adminContract(w http.ResponseWriter, r *http.Request, a identity.Admin) {
	s.commercial(w, r, a, "", func(tx pgx.Tx) (any, error) {
		return contracts.ReadDetail(r.Context(), tx, r.PathValue("id"), true)
	})
}

type scope struct {
	PlanCode     string   `json:"planCode"`
	Version      int      `json:"version"`
	Cycle        string   `json:"cycle"`
	GroupID      string   `json:"groupId"`
	ShopIDs      []string `json:"shopIds"`
	Exclude      []string `json:"exclude"`
	SignedBefore string   `json:"signedBefore"`
}

func scoped(r *http.Request, tx pgx.Tx, sc scope) ([][2]string, error) {
	type pair struct{ ID, Name string }
	if sc.ShopIDs == nil {
		sc.ShopIDs = []string{}
	}
	if sc.Exclude == nil {
		sc.Exclude = []string{}
	}
	list, err := rows[pair](r, tx, `
		SELECT c.tenant_id::text, t.display_name FROM contract c JOIN tenant t ON t.id = c.tenant_id
		JOIN contract_term tm ON tm.contract_id = c.id AND tm.closed_on IS NULL
		JOIN plan_version v ON v.id = tm.plan_version_id JOIN plan p ON p.id = v.plan_id
		WHERE c.status <> 'ENDED' AND t.erased_at IS NULL AND t.deletion_requested_at IS NULL
		  AND ($1 = '' OR p.code = $1) AND ($2 = 0 OR v.version = $2) AND ($3 = '' OR tm.cycle = $3)
		  AND ($4 = '' OR EXISTS (SELECT 1 FROM commercial_group_member m WHERE m.contract_id = c.id AND m.group_id::text = $4))
		  AND (cardinality($5::text[]) = 0 OR c.tenant_id::text = ANY($5::text[])) AND NOT c.tenant_id::text = ANY($6::text[])
		  AND ($7 = '' OR c.created_at < nullif($7, '')::date)
		ORDER BY lower(t.display_name) LIMIT 1000`, sc.PlanCode, sc.Version, sc.Cycle, sc.GroupID, sc.ShopIDs, sc.Exclude, sc.SignedBefore)
	out := make([][2]string, len(list))
	for i, p := range list {
		out[i] = [2]string{p.ID, p.Name}
	}
	return out, err
}

// adminAdjust simulates a change over many contracts and, when asked, programs it. Programming evaluates each one
// again: a simulation authorises nothing.
func (s *server) adminAdjust(w http.ResponseWriter, r *http.Request, a identity.Admin) {
	var in struct {
		Proposal    contracts.Proposal `json:"proposal"`
		Scope       scope              `json:"scope"`
		Program     bool               `json:"program"`
		Description string             `json:"description"`
	}
	if !comum.Decode(w, r, &in) {
		return
	}
	in.Description, in.Proposal.Note = strings.TrimSpace(in.Description), strings.TrimSpace(in.Proposal.Note)
	if in.Program && (len([]rune(in.Description)) < 3 || len([]rune(in.Description)) > 300) {
		s.FieldProblem(w, r, "description", "Descreva o motivo, com 3 a 300 letras.")
		return
	}
	action := ""
	if in.Program {
		action = "ADJUSTMENT_PROGRAMMED"
	}
	s.commercial(w, r, a, action, func(tx pgx.Tx) (any, error) {
		shops, err := scoped(r, tx, in.Scope)
		if err != nil {
			return nil, err
		}
		batch := ""
		if in.Program {
			if err := tx.QueryRow(r.Context(), `INSERT INTO contract_batch (description, scope, created_by) VALUES ($1, $2, $3::uuid) RETURNING id::text`,
				in.Description, map[string]any{"proposal": in.Proposal, "scope": in.Scope}, a.UserID).Scan(&batch); err != nil {
				return nil, err
			}
			if in.Proposal.Note == "" {
				in.Proposal.Note = in.Description
			}
		}
		out := struct {
			Effects  []contracts.Effect `json:"effects"`
			Eligible int                `json:"eligible"`
			Skipped  int                `json:"skipped"`
			MRRNow   int                `json:"mrrCents"`
			MRRNew   int                `json:"mrrProposedCents"`
			Batch    string             `json:"batchId,omitempty"`
		}{Effects: []contracts.Effect{}, Batch: batch}
		for _, shop := range shops {
			c, err := contractOf(r, tx, shop[0])
			if err != nil {
				return nil, err
			}
			e, err := contracts.Evaluate(r.Context(), tx, c, in.Proposal, clock.Today())
			if err != nil {
				return nil, err
			}
			e.Shop = shop[1]
			before := contracts.MonthlyCents(c.Term.Cycle, c.Term.PriceCents)
			out.MRRNow += before
			if e.Eligible {
				out.Eligible++
				out.MRRNew += contracts.MonthlyCents(e.NewCycle(), e.ProposedCents)
				if in.Program {
					if _, err := contracts.Program(r.Context(), tx, c, in.Proposal, e, batch, a.UserID); err != nil {
						return nil, err
					}
				}
			} else {
				out.Skipped++
				out.MRRNew += before
			}
			out.Effects = append(out.Effects, e)
		}
		return out, nil
	})
}

func (s *server) adminWithdrawChange(w http.ResponseWriter, r *http.Request, a identity.Admin) {
	s.commercial(w, r, a, "CHANGE_WITHDRAWN", func(tx pgx.Tx) (any, error) {
		c, err := contractOf(r, tx, r.PathValue("id"))
		if err != nil {
			return nil, err
		}
		return nil, contracts.Withdraw(r.Context(), tx, c, r.PathValue("change"), "PLATFORM", a.UserID)
	})
}

// ---- groups and benefits ----

func (s *server) adminSaveGroup(w http.ResponseWriter, r *http.Request, a identity.Admin) {
	var in struct {
		Name string `json:"name"`
		Note string `json:"note"`
	}
	if !comum.Decode(w, r, &in) {
		return
	}
	s.commercial(w, r, a, "GROUP_CREATED", func(tx pgx.Tx) (any, error) {
		var id string
		err := tx.QueryRow(r.Context(), `INSERT INTO commercial_group (name, note) VALUES ($1, $2) RETURNING id::text`,
			strings.TrimSpace(in.Name), strings.TrimSpace(in.Note)).Scan(&id)
		return map[string]string{"id": id}, err
	})
}

func (s *server) adminGroupMember(w http.ResponseWriter, r *http.Request, a identity.Admin) {
	var in struct {
		ShopID string `json:"shopId"`
		Remove bool   `json:"remove"`
	}
	if !comum.Decode(w, r, &in) {
		return
	}
	// Leaving a group takes back no benefit already granted.
	s.commercial(w, r, a, "GROUP_MEMBER", func(tx pgx.Tx) (any, error) {
		c, err := contractOf(r, tx, in.ShopID)
		if err != nil {
			return nil, err
		}
		if in.Remove {
			_, err = tx.Exec(r.Context(), `DELETE FROM commercial_group_member WHERE group_id = $1::uuid AND contract_id = $2::uuid`, r.PathValue("id"), c.ID)
		} else {
			_, err = tx.Exec(r.Context(), `INSERT INTO commercial_group_member (group_id, contract_id) VALUES ($1::uuid, $2::uuid) ON CONFLICT DO NOTHING`, r.PathValue("id"), c.ID)
		}
		return nil, err
	})
}

func (s *server) grant(w http.ResponseWriter, r *http.Request, a identity.Admin, group string, shops func(pgx.Tx) ([]string, error)) {
	var in contracts.Benefit
	if !comum.Decode(w, r, &in) {
		return
	}
	s.commercial(w, r, a, "BENEFIT_GRANTED", func(tx pgx.Tx) (any, error) {
		list, err := shops(tx)
		if err != nil {
			return nil, err
		}
		for _, id := range list {
			c, err := contractOf(r, tx, id)
			if err != nil {
				return nil, err
			}
			if err := contracts.Grant(r.Context(), tx, c, in, group, a.UserID, clock.Today()); err != nil {
				return nil, err
			}
		}
		return map[string]int{"granted": len(list)}, nil
	})
}

func (s *server) adminGrantBenefit(w http.ResponseWriter, r *http.Request, a identity.Admin) {
	s.grant(w, r, a, "", func(pgx.Tx) ([]string, error) { return []string{r.PathValue("id")}, nil })
}

func (s *server) adminGroupBenefit(w http.ResponseWriter, r *http.Request, a identity.Admin) {
	s.grant(w, r, a, r.PathValue("id"), func(tx pgx.Tx) ([]string, error) {
		list, err := scoped(r, tx, scope{GroupID: r.PathValue("id")})
		ids := make([]string, len(list))
		for i, p := range list {
			ids[i] = p[0]
		}
		return ids, err
	})
}

func (s *server) adminRevokeBenefit(w http.ResponseWriter, r *http.Request, a identity.Admin) {
	s.commercial(w, r, a, "BENEFIT_REVOKED", func(tx pgx.Tx) (any, error) {
		c, err := contractOf(r, tx, r.PathValue("id"))
		if err != nil {
			return nil, err
		}
		return nil, contracts.Revoke(r.Context(), tx, c, r.PathValue("benefit"), a.UserID, clock.Today())
	})
}

// ---- money ----

func (s *server) adminInvoicePaid(w http.ResponseWriter, r *http.Request, a identity.Admin) {
	var in struct {
		AmountCents int64  `json:"amountCents"`
		Note        string `json:"note"`
	}
	if !comum.Decode(w, r, &in) {
		return
	}
	note := strings.TrimSpace(in.Note)
	if len([]rune(note)) > 200 {
		s.FieldProblem(w, r, "note", "Até 200 letras.")
		return
	}
	s.commercial(w, r, a, "INVOICE_PAID", func(tx pgx.Tx) (any, error) {
		result, err := contracts.Settle(r.Context(), tx, r.PathValue("id"), in.AmountCents, a.UserID, note, clock.Today())
		return map[string]string{"result": result}, err
	})
}
