package httpapi

import (
	"errors"
	"fmt"
	"net/http"
	"regexp"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/identity"
	"criedoseujeito/api/internal/plans"
)

// Plans (decision 0027): the platform registers them; a shop's limits come from
// the plan it is on.

var planCodeShape = regexp.MustCompile(`^[a-z0-9]+(-[a-z0-9]+)*$`)

func (s *server) planProblem(w http.ResponseWriter, r *http.Request, err error) bool {
	var p *plans.Problem
	switch {
	case errors.As(err, &p):
		s.fieldProblem(w, r, p.Field, p.Message)
	case errors.Is(err, plans.ErrExists):
		problem(w, r, http.StatusConflict, "PLAN_EXISTS", "Já existe um plano com esse código.")
	case errors.Is(err, plans.ErrUnknown):
		problem(w, r, http.StatusNotFound, "NOT_FOUND", "Plano não encontrado")
	case errors.Is(err, plans.ErrClosed):
		problem(w, r, http.StatusConflict, "PLAN_CLOSED", "Este plano não aceita novos clientes (fechado ou fora da vigência). Quem já está nele continua.")
	default:
		return false
	}
	return true
}

func (s *server) adminPlans(w http.ResponseWriter, r *http.Request, _ identity.Admin) {
	list, err := plans.List(r.Context(), s.pool)
	if err != nil {
		s.fail(w, r, err)
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{"plans": list})
}

func (s *server) adminCreatePlan(w http.ResponseWriter, r *http.Request, _ identity.Admin) {
	var in struct {
		Code string `json:"code"`
		plans.Spec
	}
	if !decode(w, r, &in) {
		return
	}
	if len(in.Code) > 40 || !planCodeShape.MatchString(in.Code) {
		s.fieldProblem(w, r, "code", "Código com letras minúsculas, números e hífens (até 40).")
		return
	}
	err := db.PlatformTx(r.Context(), s.pool, func(tx pgx.Tx) error { return plans.Create(r.Context(), tx, in.Code, in.Spec) })
	if err != nil {
		if !s.planProblem(w, r, err) {
			s.fail(w, r, err)
		}
		return
	}
	writeJSON(w, http.StatusCreated, map[string]any{"code": in.Code, "version": 1})
}

// adminEditPlan makes the next version of a plan; shops already on it keep theirs.
func (s *server) adminEditPlan(w http.ResponseWriter, r *http.Request, _ identity.Admin) {
	var in plans.Spec
	if !decode(w, r, &in) {
		return
	}
	var version int
	err := db.PlatformTx(r.Context(), s.pool, func(tx pgx.Tx) (err error) {
		version, err = plans.NewVersion(r.Context(), tx, r.PathValue("code"), in)
		return err
	})
	if err != nil {
		if !s.planProblem(w, r, err) {
			s.fail(w, r, err)
		}
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{"code": r.PathValue("code"), "version": version})
}

func (s *server) adminPlanActive(w http.ResponseWriter, r *http.Request, _ identity.Admin) {
	var in struct {
		Active bool `json:"active"`
	}
	if !decode(w, r, &in) {
		return
	}
	err := db.PlatformTx(r.Context(), s.pool, func(tx pgx.Tx) error { return plans.SetActive(r.Context(), tx, r.PathValue("code"), in.Active) })
	if err != nil {
		if !s.planProblem(w, r, err) {
			s.fail(w, r, err)
		}
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

// shopPlan tells a shop which plan it is on, its limits and how much it uses.
func (s *server) shopPlan(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	cur, err := plans.Of(r.Context(), s.pool, p.TenantID)
	if err != nil {
		s.fail(w, r, err)
		return
	}
	var products, photoCount int
	err = s.shopTx(r, p, "", func(tx pgx.Tx) error {
		d, err := catalogDraftCount(r, tx)
		if err != nil {
			return err
		}
		products = d
		return tx.QueryRow(r.Context(), `SELECT count(DISTINCT product_id) FROM product_image WHERE content <> ''::bytea`).Scan(&photoCount)
	})
	if err != nil {
		s.fail(w, r, err)
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{"plan": cur, "usage": map[string]int{"products": products, "productPhotos": photoCount}})
}

// planLimitError is a refusal that comes from the plan, not from a mistake.
type planLimitError struct{ message string }

func (e *planLimitError) Error() string { return e.message }

func productsLimit(limit, have, want int) error {
	if want > limit && want > have {
		return &planLimitError{fmt.Sprintf("O seu plano permite até %d produtos (você tem %d). Para criar mais, fale com a plataforma.", limit, have)}
	}
	return nil
}
