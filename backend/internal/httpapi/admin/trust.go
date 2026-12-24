package admin

import (
	"encoding/json"
	"errors"
	"net/http"
	"slices"
	"strconv"
	"strings"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/cnae"
	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/identity"
	"criedoseujeito/api/internal/reputation"
	"criedoseujeito/api/internal/safety"
	"criedoseujeito/api/internal/trust"
)

var rank = map[string]int{safety.Viewer: 1, safety.Analyst: 2, safety.Admin: 3}

// role asks for a signed-in administrator of at least this role in the trust center.
func (s *server) role(min string, next func(http.ResponseWriter, *http.Request, identity.Admin)) http.Handler {
	return s.admin(func(w http.ResponseWriter, r *http.Request, a identity.Admin) {
		role, err := s.adminRole(r, a)
		if err != nil {
			s.Fail(w, r, err)
			return
		}
		if rank[role] < rank[min] {
			comum.Problem(w, r, http.StatusForbidden, "FORBIDDEN", "Seu perfil não permite esta ação")
			return
		}
		next(w, r, a)
	})
}

func (s *server) adminRole(r *http.Request, a identity.Admin) (role string, err error) {
	err = s.Pool.QueryRow(r.Context(), `SELECT role FROM platform_admin WHERE user_id = $1`, a.UserID).Scan(&role)
	return role, err
}

func uuidPath(w http.ResponseWriter, r *http.Request, name string) (string, bool) {
	id := r.PathValue(name)
	if len(id) != 36 || strings.Trim(id, "0123456789abcdef-") != "" {
		comum.Problem(w, r, http.StatusNotFound, "NOT_FOUND", "Não encontrado")
		return "", false
	}
	return id, true
}

func (s *server) trustError(w http.ResponseWriter, r *http.Request, err error) {
	switch {
	case errors.Is(err, safety.ErrNotFound), errors.Is(err, reputation.ErrNotFound), errors.Is(err, pgx.ErrNoRows):
		comum.Problem(w, r, http.StatusNotFound, "NOT_FOUND", "Não encontrado")
	case errors.Is(err, safety.ErrStale):
		comum.Problem(w, r, http.StatusConflict, "STALE", "Outra pessoa alterou este caso. Recarregue.")
	case errors.Is(err, safety.ErrState):
		comum.Problem(w, r, http.StatusConflict, "NOT_POSSIBLE", "Não é possível agora. Confira a situação e informe o motivo (pelo menos 5 letras).")
	default:
		s.Feedback(w, r, err)
	}
}

func (s *server) trustDashboard(w http.ResponseWriter, r *http.Request, a identity.Admin) {
	var out struct {
		safety.Dashboard
		Role string `json:"role"`
		Mode string `json:"mode"`
	}
	var err error
	if out.Role, err = s.adminRole(r, a); err != nil {
		s.Fail(w, r, err)
		return
	}
	out.Mode = "shadow"
	if s.Rules.ScoreBlocks {
		out.Mode = "review"
	}
	if err := db.PlatformTx(r.Context(), s.Pool, func(tx pgx.Tx) (err error) {
		out.Dashboard, err = safety.Summary(r.Context(), tx)
		return err
	}); err != nil {
		s.Fail(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, out)
}

func (s *server) trustShops(w http.ResponseWriter, r *http.Request, _ identity.Admin) {
	q := r.URL.Query()
	page, _ := strconv.Atoi(q.Get("page"))
	var out struct {
		Shops []safety.ShopLine `json:"shops"`
		More  bool              `json:"more"`
	}
	if err := db.PlatformTx(r.Context(), s.Pool, func(tx pgx.Tx) (err error) {
		out.Shops, out.More, err = safety.Shops(r.Context(), tx, safety.ShopFilter{Search: strings.TrimSpace(q.Get("q")), Band: q.Get("band"),
			State: q.Get("state"), Kind: q.Get("kind"), Sort: q.Get("sort"), Page: min(max(page, 0), 1000)})
		return err
	}); err != nil {
		s.Fail(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, out)
}

type complaintView struct {
	reputation.Complaint
	HasContact bool `json:"hasContact"`
}

// trustShop is everything about one shop. Reading it is itself written in the audit.
func (s *server) trustShop(w http.ResponseWriter, r *http.Request, a identity.Admin) {
	id, ok := uuidPath(w, r, "id")
	if !ok {
		return
	}
	var out struct {
		Shop       safety.ShopLine     `json:"shop"`
		Blocked    string              `json:"blockedReason"`
		Assessment json.RawMessage     `json:"assessment"`
		History    []safety.Point      `json:"history"`
		Events     []safety.Event      `json:"events"`
		Cases      []safety.Case       `json:"cases"`
		Audit      []safety.Entry      `json:"audit"`
		Reviews    []reputation.Review `json:"reviews"`
		Complaints []complaintView     `json:"complaints"`
		Movement   []safety.Window     `json:"movement"`
		Companies  []safety.Consulted  `json:"companies"`
		// Owner says what was confirmed about who answers for the shop, without the numbers themselves.
		Owner struct {
			EmailConfirmed bool   `json:"emailConfirmed"`
			PhoneConfirmed bool   `json:"phoneConfirmed"`
			CPFGiven       bool   `json:"cpfGiven"`
			Terms          string `json:"termsVersion"`
		} `json:"owner"`
		Note string `json:"reviewNote"`
	}
	ctx := r.Context()
	err := db.PlatformTx(ctx, s.Pool, func(tx pgx.Tx) (err error) {
		if err = tx.QueryRow(ctx, `SELECT id::text, slug, display_name, kind, status, published, blocked, blocked_reason FROM tenant WHERE id = $1`, id).
			Scan(&out.Shop.ID, &out.Shop.Slug, &out.Shop.Name, &out.Shop.Kind, &out.Shop.Status, &out.Shop.Published, &out.Shop.Blocked, &out.Blocked); err != nil {
			return err
		}
		if out.Assessment, out.History, out.Events, err = safety.History(ctx, tx, id); err != nil {
			return err
		}
		if out.Cases, err = safety.Cases(ctx, tx, "", "", id, 50); err != nil {
			return err
		}
		if out.Audit, err = safety.Audit(ctx, tx, id, 50); err != nil {
			return err
		}
		return safety.Record(ctx, tx, a.UserID, id, "shop.viewed", id, "", comum.Info(r).ID, nil)
	})
	if err == nil {
		err = db.WithTenant(ctx, s.Pool, id, func(tx pgx.Tx) (err error) {
			if out.Reviews, _, err = reputation.List(ctx, tx, reputation.Filter{All: true}); err != nil {
				return err
			}
			rows, err := tx.Query(ctx, `SELECT id::text, reason, detail, status, resolution, to_char(created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"'), contact_cipher IS NOT NULL
				FROM shop_complaint ORDER BY created_at DESC LIMIT 50`)
			if err != nil {
				return err
			}
			out.Complaints = []complaintView{}
			var c complaintView
			if _, err = pgx.ForEachRow(rows, []any{&c.ID, &c.Reason, &c.Detail, &c.Status, &c.Resolution, &c.CreatedAt, &c.HasContact}, func() error { out.Complaints = append(out.Complaints, c); return nil }); err != nil {
				return err
			}
			if err = tx.QueryRow(ctx, `SELECT review_note FROM tenant WHERE id = $1`, id).Scan(&out.Note); err != nil {
				return err
			}
			err = tx.QueryRow(ctx, `SELECT i.email_verified_at IS NOT NULL, i.phone_verified_at IS NOT NULL, i.cpf_mac IS NOT NULL, coalesce(i.terms_version, '')
				FROM membership m JOIN account_identity i ON i.user_id = m.user_id WHERE m.tenant_id = $1 AND m.role = 'OWNER' AND m.status = 'ACTIVE' ORDER BY m.created_at LIMIT 1`, id).
				Scan(&out.Owner.EmailConfirmed, &out.Owner.PhoneConfirmed, &out.Owner.CPFGiven, &out.Owner.Terms)
			if err != nil && !errors.Is(err, pgx.ErrNoRows) {
				return err
			}
			if out.Companies, err = safety.Consultations(ctx, tx); err != nil {
				return err
			}
			out.Movement, err = safety.Movement(ctx, tx)
			return err
		})
	}
	if err != nil {
		s.trustError(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, out)
}

func (s *server) trustCases(w http.ResponseWriter, r *http.Request, _ identity.Admin) {
	q := r.URL.Query()
	var out []safety.Case
	if err := db.PlatformTx(r.Context(), s.Pool, func(tx pgx.Tx) (err error) {
		out, err = safety.Cases(r.Context(), tx, q.Get("status"), q.Get("kind"), "", 100)
		return err
	}); err != nil {
		s.Fail(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, out)
}

func (s *server) trustCase(w http.ResponseWriter, r *http.Request, a identity.Admin) {
	id, ok := uuidPath(w, r, "id")
	if !ok {
		return
	}
	var in safety.Change
	if !comum.Decode(w, r, &in) {
		return
	}
	if err := db.PlatformTx(r.Context(), s.Pool, func(tx pgx.Tx) error {
		return safety.UpdateCase(r.Context(), tx, id, a.UserID, comum.Info(r).ID, in)
	}); err != nil {
		s.trustError(w, r, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

// trustDecision publishes, takes down or gives back a shop.
func (s *server) trustDecision(w http.ResponseWriter, r *http.Request, a identity.Admin) {
	id, ok := uuidPath(w, r, "id")
	if !ok {
		return
	}
	var in struct {
		Action string `json:"action"`
		Reason string `json:"reason"`
	}
	if !comum.Decode(w, r, &in) {
		return
	}
	if err := db.PlatformTx(r.Context(), s.Pool, func(tx pgx.Tx) error {
		return safety.Decide(r.Context(), tx, id, a.UserID, comum.Info(r).ID, in.Action, strings.TrimSpace(in.Reason))
	}); err != nil {
		s.trustError(w, r, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

// inShop runs a change on a shop's own data and writes it in the audit in the same transaction.
func (s *server) inShop(w http.ResponseWriter, r *http.Request, a identity.Admin, event, action, object, reason string, detail map[string]any, change func(pgx.Tx) error) {
	id, ok := uuidPath(w, r, "id")
	if !ok {
		return
	}
	err := db.WithTenant(r.Context(), s.Pool, id, func(tx pgx.Tx) error {
		if err := change(tx); err != nil {
			return err
		}
		if err := safety.Emit(r.Context(), tx, id, comum.Info(r).ID, event, "admin", map[string]any{"action": action}); err != nil {
			return err
		}
		return db.AsPlatform(r.Context(), tx, func() error {
			return safety.Record(r.Context(), tx, a.UserID, id, action, object, reason, comum.Info(r).ID, detail)
		})
	})
	if err != nil {
		s.trustError(w, r, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

func (s *server) moderateReview(w http.ResponseWriter, r *http.Request, a identity.Admin) {
	var in struct {
		Status string `json:"status"`
		Note   string `json:"note"`
		// Fraud: proven manipulation, which weighs on the shop's risk.
		Fraud bool `json:"fraud"`
	}
	if !comum.Decode(w, r, &in) {
		return
	}
	review, ok := uuidPath(w, r, "review")
	if !ok {
		return
	}
	if n := len([]rune(strings.TrimSpace(in.Note))); n < 5 || n > 300 {
		s.FieldProblem(w, r, "note", "Informe o motivo (5 a 300 letras).")
		return
	}
	action := "review.moderated"
	if in.Fraud {
		if in.Status == reputation.Published {
			s.FieldProblem(w, r, "fraud", "Uma avaliação fraudulenta não pode ser publicada.")
			return
		}
		action = "review.fraud"
	}
	s.inShop(w, r, a, safety.ReviewModerated, action, review, in.Note, map[string]any{"status": in.Status}, func(tx pgx.Tx) error {
		return reputation.Moderate(r.Context(), tx, review, in.Status, strings.TrimSpace(in.Note))
	})
}

func (s *server) resolveComplaint(w http.ResponseWriter, r *http.Request, a identity.Admin) {
	var in struct {
		Status     string `json:"status"`
		Resolution string `json:"resolution"`
	}
	if !comum.Decode(w, r, &in) {
		return
	}
	complaint, ok := uuidPath(w, r, "complaint")
	if !ok {
		return
	}
	in.Resolution = strings.TrimSpace(in.Resolution)
	if !slices.Contains([]string{"IN_REVIEW", "RESOLVED", "DISMISSED"}, in.Status) || len([]rune(in.Resolution)) < 5 || len([]rune(in.Resolution)) > 500 {
		s.FieldProblem(w, r, "resolution", "Escolha a situação e informe o que foi feito (5 a 500 letras).")
		return
	}
	s.inShop(w, r, a, safety.ComplaintUpdated, "complaint."+strings.ToLower(in.Status), complaint, in.Resolution, nil, func(tx pgx.Tx) error {
		tag, err := tx.Exec(r.Context(), `UPDATE shop_complaint SET status = $2, resolution = $3, updated_at = now() WHERE id = $1`, complaint, in.Status, in.Resolution)
		if err == nil && tag.RowsAffected() == 0 {
			err = safety.ErrNotFound
		}
		return err
	})
}

// reassess weighs a shop now.
func (s *server) reassess(w http.ResponseWriter, r *http.Request, a identity.Admin) {
	id, ok := uuidPath(w, r, "id")
	if !ok {
		return
	}
	out, err := safety.Assess(r.Context(), s.Pool, id)
	if err == nil {
		err = db.PlatformTx(r.Context(), s.Pool, func(tx pgx.Tx) error {
			return safety.Record(r.Context(), tx, a.UserID, id, "shop.reassessed", id, "", comum.Info(r).ID, nil)
		})
	}
	if err != nil {
		s.trustError(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, out)
}

// trustPolicy shows the rules in force, the examples of the simulator and the adjustments.
func (s *server) trustPolicy(w http.ResponseWriter, r *http.Request, _ identity.Admin) {
	type override struct {
		Code        string `json:"code"`
		Category    string `json:"category"`
		Allow       bool   `json:"allow"`
		Description string `json:"description"`
	}
	type category struct{ ID, Name string }
	out := struct {
		Policy     int              `json:"policyVersion"`
		Taxonomy   int              `json:"taxonomyVersion"`
		Catalog    string           `json:"cnaeCatalog"`
		Scenarios  []trust.Scenario `json:"scenarios"`
		Categories []category       `json:"categories"`
		Overrides  []override       `json:"overrides"`
	}{Policy: trust.PolicyVersion, Taxonomy: cnae.TaxonomyVersion, Catalog: cnae.CatalogVersion, Scenarios: trust.Scenarios(), Overrides: []override{}}
	for _, c := range cnae.Categories {
		out.Categories = append(out.Categories, category{c.ID, c.Name})
	}
	if err := db.PlatformTx(r.Context(), s.Pool, func(tx pgx.Tx) error {
		list, err := safety.Overrides(r.Context(), tx)
		for _, o := range list {
			d, _ := cnae.Description(o.Code)
			out.Overrides = append(out.Overrides, override{o.Code, o.Category, o.Allow, d})
		}
		return err
	}); err != nil {
		s.Fail(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, out)
}

// simulate runs the same rules over made-up numbers. It reads and writes nothing.
func (s *server) simulateTrust(w http.ResponseWriter, r *http.Request, _ identity.Admin) {
	var in trust.Input
	if !comum.Decode(w, r, &in) {
		return
	}
	comum.WriteJSON(w, http.StatusOK, trust.Assess(in))
}

func (s *server) saveOverride(w http.ResponseWriter, r *http.Request, a identity.Admin) {
	var in struct {
		Code     string `json:"code"`
		Category string `json:"category"`
		Allow    *bool  `json:"allow"` // absent: remove the adjustment
		Reason   string `json:"reason"`
	}
	if !comum.Decode(w, r, &in) {
		return
	}
	code := cnae.Normalize(in.Code)
	_, known := cnae.Description(code)
	if !known || !slices.ContainsFunc(cnae.Categories, func(c cnae.Category) bool { return c.ID == in.Category }) {
		s.FieldProblem(w, r, "code", "Informe um CNAE da lista oficial e uma categoria.")
		return
	}
	if len([]rune(strings.TrimSpace(in.Reason))) < 5 {
		s.FieldProblem(w, r, "reason", "Informe o motivo.")
		return
	}
	if err := db.PlatformTx(r.Context(), s.Pool, func(tx pgx.Tx) error {
		var err error
		if in.Allow == nil {
			_, err = tx.Exec(r.Context(), `DELETE FROM cnae_override WHERE code = $1 AND category = $2`, code, in.Category)
		} else {
			_, err = tx.Exec(r.Context(), `INSERT INTO cnae_override (code, category, allow, updated_by) VALUES ($1, $2, $3, $4)
				ON CONFLICT (code, category) DO UPDATE SET allow = excluded.allow, updated_by = excluded.updated_by, updated_at = now()`, code, in.Category, *in.Allow, a.UserID)
		}
		if err != nil {
			return err
		}
		return safety.Record(r.Context(), tx, a.UserID, "", "policy.cnae", code+"/"+in.Category, in.Reason, comum.Info(r).ID, map[string]any{"allow": in.Allow})
	}); err != nil {
		s.Fail(w, r, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

func (s *server) trustAudit(w http.ResponseWriter, r *http.Request, _ identity.Admin) {
	var out []safety.Entry
	if err := db.PlatformTx(r.Context(), s.Pool, func(tx pgx.Tx) (err error) {
		out, err = safety.Audit(r.Context(), tx, "", 200)
		return err
	}); err != nil {
		s.Fail(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, out)
}

// revokeSessions signs out everyone of a shop, for an account that may be in someone else's hands. They come
// back with their password, which they can reset by e-mail.
func (s *server) revokeSessions(w http.ResponseWriter, r *http.Request, a identity.Admin) {
	id, ok := uuidPath(w, r, "id")
	if !ok {
		return
	}
	var in struct {
		Reason string `json:"reason"`
	}
	if !comum.Decode(w, r, &in) {
		return
	}
	in.Reason = strings.TrimSpace(in.Reason)
	if n := len([]rune(in.Reason)); n < 5 || n > 300 {
		s.FieldProblem(w, r, "reason", "Informe o motivo (5 a 300 letras).")
		return
	}
	if err := pgx.BeginFunc(r.Context(), s.Pool, func(tx pgx.Tx) error {
		return db.AsPlatform(r.Context(), tx, func() error {
			// Sessions are of people (decision 0043): everyone with access to the shop signs in again. The members
			// of a shop are behind its isolation, so this is read with the platform's role.
			tag, err := tx.Exec(r.Context(), `DELETE FROM staff_session WHERE user_id IN (SELECT user_id FROM membership WHERE tenant_id = $1)`, id)
			if err != nil {
				return err
			}
			if _, err := tx.Exec(r.Context(), `UPDATE invitation SET revoked_at = now() WHERE accepted_at IS NULL AND revoked_at IS NULL
				AND created_by IN (SELECT user_id FROM membership WHERE tenant_id = $1)`, id); err != nil {
				return err
			}
			// An account in doubt is a signal of its own, until a person closes the case.
			if err := safety.OpenCase(r.Context(), tx, id, "ACCOUNT_COMPROMISE", "account", 1, "Conta possivelmente invadida", map[string]any{}); err != nil {
				return err
			}
			return safety.Record(r.Context(), tx, a.UserID, id, "shop.sessions_revoked", id, in.Reason, comum.Info(r).ID, map[string]any{"sessions": tag.RowsAffected()})
		})
	}); err != nil {
		s.trustError(w, r, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}
