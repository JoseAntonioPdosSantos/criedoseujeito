package admin

import (
	"encoding/json"
	"net/http"
	"time"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/clock"
	"criedoseujeito/api/internal/contracts"
	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/identity"
	"criedoseujeito/api/internal/plans"
	"criedoseujeito/api/internal/themes"
)

// The configuration of the plans (decision 0065): every change is written down with who made it, what it was before
// and after and how many contracts in force it changed, which for a plan is none.

// planState is a plan as it is configured: its latest version, how it is shown and what is on sale.
const planState = `SELECT coalesce((SELECT jsonb_build_object('active', p.active, 'draft', p.draft, 'archived', p.archived_at IS NOT NULL,
	'position', p.position, 'recommended', p.recommended, 'substitute', (SELECT code FROM plan x WHERE x.id = p.substitute_id),
	'version', v.version, 'name', v.name, 'description', v.description, 'priceCents', v.price_cents, 'limits', v.limits,
	'startsOn', v.starts_on, 'endsOn', v.ends_on,
	'offers', (SELECT coalesce(jsonb_agg(jsonb_build_object('cycle', o.cycle, 'priceCents', o.price_cents, 'startsOn', o.starts_on) ORDER BY o.cycle, o.starts_on), '[]')
	  FROM plan_offer o WHERE o.plan_id = p.id AND o.off_sale_at IS NULL))
	FROM plan p JOIN plan_version v ON v.plan_id = p.id WHERE p.code = $1 ORDER BY v.version DESC LIMIT 1), 'null')`

// inForce is what every shop has contracted and is charged, to show that a change touched none of it.
const inForce = `SELECT coalesce(jsonb_object_agg(s.tenant_id, jsonb_build_array(s.plan_version_id, s.price_cents, s.cycle, s.limits,
	(SELECT jsonb_agg(jsonb_build_array(t.id, t.price_cents, t.limits) ORDER BY t.id) FROM contract_term t WHERE t.tenant_id = s.tenant_id AND t.closed_on IS NULL))), '{}')
	FROM subscription s`

// planChange runs a change of a plan and writes it down.
func planChange(r *http.Request, tx pgx.Tx, admin, action, code string, change func() error) error {
	ctx := r.Context()
	var before, after, held, holds json.RawMessage
	if err := tx.QueryRow(ctx, planState, code).Scan(&before); err != nil {
		return err
	}
	if err := tx.QueryRow(ctx, inForce).Scan(&held); err != nil {
		return err
	}
	if err := change(); err != nil {
		return err
	}
	if err := tx.QueryRow(ctx, planState, code).Scan(&after); err != nil {
		return err
	}
	if err := tx.QueryRow(ctx, inForce).Scan(&holds); err != nil {
		return err
	}
	var on, changed int
	if err := tx.QueryRow(ctx, `SELECT (SELECT count(*) FROM subscription s JOIN plan_version v ON v.id = s.plan_version_id
		JOIN plan p ON p.id = v.plan_id WHERE p.code = $1),
		(SELECT count(*) FROM jsonb_each($2::jsonb) a WHERE a.value IS DISTINCT FROM ($3::jsonb)->a.key)`, code, held, holds).Scan(&on, &changed); err != nil {
		return err
	}
	detail, err := json.Marshal(map[string]any{"before": before, "after": after, "contractsOnPlan": on, "contractsChanged": changed})
	if err != nil {
		return err
	}
	return themes.Audit(ctx, tx, admin, action, code, comum.Info(r).ID, string(detail))
}

// configChange saves one value of the platform's configuration and writes down what it was.
func configChange(r *http.Request, tx pgx.Tx, admin, action, key string, value any) error {
	var before json.RawMessage
	if err := tx.QueryRow(r.Context(), `SELECT value FROM platform_default WHERE key = $1 FOR UPDATE`, key).Scan(&before); err != nil {
		return err
	}
	if _, err := tx.Exec(r.Context(), `UPDATE platform_default SET value = $2, version = version + 1, updated_at = now() WHERE key = $1`, key, value); err != nil {
		return err
	}
	detail, err := json.Marshal(map[string]any{"before": before, "after": value, "contractsChanged": 0})
	if err != nil {
		return err
	}
	return themes.Audit(r.Context(), tx, admin, action, key, comum.Info(r).ID, string(detail))
}

func (s *server) adminPlanPresentation(w http.ResponseWriter, r *http.Request, a identity.Admin) {
	var in struct {
		Position    int  `json:"position"`
		Recommended bool `json:"recommended"`
	}
	if !comum.Decode(w, r, &in) {
		return
	}
	code := r.PathValue("code")
	s.commercial(w, r, a, "", func(tx pgx.Tx) (any, error) {
		return nil, planChange(r, tx, a.UserID, "PLAN_PRESENTATION", code, func() error {
			return plans.SetPresentation(r.Context(), tx, code, in.Position, in.Recommended)
		})
	})
}

type historyRow struct {
	At      time.Time       `json:"at"`
	Who     string          `json:"who"`
	Action  string          `json:"action"`
	Subject string          `json:"subject"`
	Detail  json.RawMessage `json:"detail"`
}

func (s *server) adminPlanHistory(w http.ResponseWriter, r *http.Request, a identity.Admin) {
	s.commercial(w, r, a, "", func(tx pgx.Tx) (any, error) {
		list, err := rows[historyRow](r, tx, `SELECT l.created_at, coalesce(u.email::text, ''), l.action, l.subject, l.detail
			FROM platform_audit_log l LEFT JOIN app_user u ON u.id = l.admin_id
			WHERE l.action LIKE 'PLAN\_%' OR l.action LIKE 'OFFER\_%' OR l.action IN ('DEFAULT_PLAN', 'COMMERCIAL_SETTINGS', 'UNIT_ECONOMICS')
			ORDER BY l.created_at DESC LIMIT 50`)
		return map[string]any{"changes": list}, err
	})
}

func (s *server) adminPlanExtras(w http.ResponseWriter, r *http.Request, a identity.Admin) {
	s.commercial(w, r, a, "", func(tx pgx.Tx) (any, error) {
		e, err := contracts.ReadExtras(r.Context(), tx)
		if err != nil {
			return nil, err
		}
		var taken int
		err = tx.QueryRow(r.Context(), `SELECT count(*) FROM founder_seat`).Scan(&taken)
		return map[string]any{"extras": e, "founderSeatsTaken": taken}, err
	})
}

func (s *server) adminSavePlanExtras(w http.ResponseWriter, r *http.Request, a identity.Admin) {
	var in contracts.Extras
	if !comum.Decode(w, r, &in) {
		return
	}
	s.commercial(w, r, a, "", func(tx pgx.Tx) (any, error) {
		if err := in.Check(); err != nil {
			return nil, err
		}
		return nil, configChange(r, tx, a.UserID, "PLAN_EXTRAS", "plan_extras", in)
	})
}

// ---- what is left per shop ----

// planPremises are the costs of serving one shop of a plan, a month, and its share of the shops in each mix.
type planPremises struct {
	InfraCents      *int `json:"infraCents"`
	AICents         *int `json:"aiCents"`
	MessageCents    *int `json:"messageCents"`
	SupportCents    *int `json:"supportCents"`
	ConservativePct int  `json:"conservativePct"`
	OptimisticPct   int  `json:"optimisticPct"`
}

type premises struct {
	TaxBps     *int                    `json:"taxBps"`
	DefaultBps *int                    `json:"defaultBps"`
	ChurnBps   *int                    `json:"churnBps"`
	Plans      map[string]planPremises `json:"plans"`
}

func (p premises) check() error {
	between := func(v *int, most int) bool { return v == nil || *v >= 0 && *v <= most }
	ok := between(p.TaxBps, 10_000) && between(p.DefaultBps, 10_000) && between(p.ChurnBps, 10_000) && len(p.Plans) <= 50
	for _, x := range p.Plans {
		ok = ok && between(x.InfraCents, 100_000_000) && between(x.AICents, 100_000_000) && between(x.MessageCents, 100_000_000) &&
			between(x.SupportCents, 100_000_000) && x.ConservativePct >= 0 && x.ConservativePct <= 100 && x.OptimisticPct >= 0 && x.OptimisticPct <= 100
	}
	if !ok {
		return &contracts.Refusal{Code: "INVALID", Message: "Confira as premissas: percentuais de 0 a 100 e valores que não sejam negativos."}
	}
	return nil
}

// unit is the account of one shop on a plan, a month. A value that depends on a premise nobody wrote stays empty.
type unit struct {
	Code       string `json:"code"`
	Name       string `json:"name"`
	PriceCents int    `json:"priceCents"`
	Paying     int    `json:"paying"`
	Shops      int    `json:"shops"`
	TaxCents   *int   `json:"taxCents"`
	LossCents  *int   `json:"defaultCents"`
	ServeCents *int   `json:"serveCents"`
	NetCents   *int   `json:"netCents"`
	// LifetimeCents is the net while a shop is expected to stay, from the monthly cancellation.
	LifetimeCents *int     `json:"lifetimeCents"`
	Missing       []string `json:"missing"`
}

type mix struct {
	PriceCents *int   `json:"priceCents"`
	NetCents   *int   `json:"netCents"`
	Reason     string `json:"reason,omitempty"`
}

func share(cents, bps int) int { return int((int64(cents)*int64(bps) + 5_000) / 10_000) }

func account(u *unit, p premises) {
	x := p.Plans[u.Code]
	u.Missing = []string{}
	for _, f := range []struct {
		name  string
		value *int
	}{{"imposto", p.TaxBps}, {"inadimplência", p.DefaultBps}, {"infraestrutura", x.InfraCents}, {"IA", x.AICents}, {"mensagens", x.MessageCents}, {"suporte", x.SupportCents}} {
		if f.value == nil {
			u.Missing = append(u.Missing, f.name)
		}
	}
	if len(u.Missing) > 0 {
		return
	}
	tax, loss := share(u.PriceCents, *p.TaxBps), share(u.PriceCents, *p.DefaultBps)
	serve := *x.InfraCents + *x.AICents + *x.MessageCents + *x.SupportCents
	net := u.PriceCents - tax - loss - serve
	u.TaxCents, u.LossCents, u.ServeCents, u.NetCents = &tax, &loss, &serve, &net
	if p.ChurnBps != nil && *p.ChurnBps > 0 {
		life := int(int64(net) * 10_000 / int64(*p.ChurnBps))
		u.LifetimeCents = &life
	}
}

func mixOf(units []unit, p premises, pct func(planPremises) int) mix {
	total, price, net := 0, 0, 0
	for _, u := range units {
		n := pct(p.Plans[u.Code])
		if n == 0 {
			continue
		}
		if u.NetCents == nil {
			return mix{Reason: "faltam premissas do plano " + u.Name}
		}
		total, price, net = total+n, price+n*u.PriceCents, net+n**u.NetCents
	}
	if total != 100 {
		return mix{Reason: "as participações da mistura precisam somar 100%"}
	}
	price, net = price/100, net/100
	return mix{PriceCents: &price, NetCents: &net}
}

func (s *server) adminUnitEconomics(w http.ResponseWriter, r *http.Request, a identity.Admin) {
	s.commercial(w, r, a, "", func(tx pgx.Tx) (any, error) {
		var p premises
		var raw []byte
		if err := tx.QueryRow(r.Context(), `SELECT value FROM platform_default WHERE key = 'unit_economics'`).Scan(&raw); err != nil {
			return nil, err
		}
		if err := json.Unmarshal(raw, &p); err != nil {
			return nil, err
		}
		list, err := plans.List(r.Context(), tx)
		if err != nil {
			return nil, err
		}
		units := []unit{}
		for _, plan := range list {
			if plan.Archived {
				continue
			}
			u := unit{Code: plan.Code, Name: plan.Latest.Name, PriceCents: plan.Latest.PriceCents}
			// The price on sale today, when one was published apart from the version.
			if err := tx.QueryRow(r.Context(), `SELECT coalesce((SELECT o.price_cents FROM plan_offer o JOIN plan p ON p.id = o.plan_id
				WHERE p.code = $1 AND o.cycle = 'MONTHLY' AND o.off_sale_at IS NULL AND o.starts_on <= $3::date ORDER BY o.starts_on DESC LIMIT 1), $2),
				(SELECT count(*) FROM subscription s JOIN plan_version v ON v.id = s.plan_version_id JOIN plan p ON p.id = v.plan_id
				  WHERE p.code = $1 AND s.price_cents > 0),
				(SELECT count(*) FROM subscription s JOIN plan_version v ON v.id = s.plan_version_id JOIN plan p ON p.id = v.plan_id WHERE p.code = $1)`,
				plan.Code, plan.Latest.PriceCents, clock.Today()).Scan(&u.PriceCents, &u.Paying, &u.Shops); err != nil {
				return nil, err
			}
			if plan.Latest.PriceCents == 0 {
				u.PriceCents = 0
			}
			account(&u, p)
			units = append(units, u)
		}
		return map[string]any{"premises": p, "plans": units,
			"conservative": mixOf(units, p, func(x planPremises) int { return x.ConservativePct }),
			"optimistic":   mixOf(units, p, func(x planPremises) int { return x.OptimisticPct })}, nil
	})
}

func (s *server) adminSaveUnitEconomics(w http.ResponseWriter, r *http.Request, a identity.Admin) {
	var in premises
	if !comum.Decode(w, r, &in) {
		return
	}
	err := db.PlatformTx(r.Context(), s.Pool, func(tx pgx.Tx) error {
		if err := in.check(); err != nil {
			return err
		}
		return configChange(r, tx, a.UserID, "UNIT_ECONOMICS", "unit_economics", in)
	})
	if err != nil {
		s.commercialProblem(w, r, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}
