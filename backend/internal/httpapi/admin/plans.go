package admin

import (
	"errors"
	"net/http"
	"regexp"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/identity"
	"criedoseujeito/api/internal/plans"
	"criedoseujeito/api/internal/themes"
)

// Plans (decision 0027): the platform registers them; a shop's limits come from
// the plan it is on.

var planCodeShape = regexp.MustCompile(`^[a-z0-9]+(-[a-z0-9]+)*$`)

func (s *server) planProblem(w http.ResponseWriter, r *http.Request, err error) bool {
	var p *plans.Problem
	switch {
	case errors.As(err, &p):
		s.FieldProblem(w, r, p.Field, p.Message)
	case errors.Is(err, plans.ErrExists):
		comum.Problem(w, r, http.StatusConflict, "PLAN_EXISTS", "Já existe um plano com esse código.")
	case errors.Is(err, plans.ErrUnknown):
		comum.Problem(w, r, http.StatusNotFound, "NOT_FOUND", "Plano não encontrado")
	case errors.Is(err, plans.ErrDefault):
		comum.Problem(w, r, http.StatusConflict, "PLAN_IS_DEFAULT", "Este é o plano das lojas novas e não pode ser fechado. Escolha outro para as lojas novas antes.")
	case errors.Is(err, plans.ErrClosed):
		comum.Problem(w, r, http.StatusConflict, "PLAN_CLOSED", "Este plano não aceita novos clientes (fechado ou fora da vigência). Quem já está nele continua.")
	default:
		return false
	}
	return true
}

func (s *server) adminPlans(w http.ResponseWriter, r *http.Request, _ identity.Admin) {
	list, err := plans.List(r.Context(), s.Pool)
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	def, err := plans.DefaultCode(r.Context(), s.Pool)
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, map[string]any{"plans": list, "default": def, "capabilities": plans.Capabilities()})
}

func (s *server) adminCreatePlan(w http.ResponseWriter, r *http.Request, a identity.Admin) {
	var in struct {
		Code string `json:"code"`
		plans.Spec
	}
	if !comum.Decode(w, r, &in) {
		return
	}
	if len(in.Code) > 40 || !planCodeShape.MatchString(in.Code) {
		s.FieldProblem(w, r, "code", "Código com letras minúsculas, números e hífens (até 40).")
		return
	}
	err := db.PlatformTx(r.Context(), s.Pool, func(tx pgx.Tx) error {
		return planChange(r, tx, a.UserID, "PLAN_CREATED", in.Code, func() error { return plans.Create(r.Context(), tx, in.Code, in.Spec) })
	})
	if err != nil {
		if !s.planProblem(w, r, err) {
			s.Fail(w, r, err)
		}
		return
	}
	comum.WriteJSON(w, http.StatusCreated, map[string]any{"code": in.Code, "version": 1})
}

// adminEditPlan makes the next version of a plan; shops already on it keep theirs.
func (s *server) adminEditPlan(w http.ResponseWriter, r *http.Request, a identity.Admin) {
	var in plans.Spec
	if !comum.Decode(w, r, &in) {
		return
	}
	var version int
	err := db.PlatformTx(r.Context(), s.Pool, func(tx pgx.Tx) (err error) {
		return planChange(r, tx, a.UserID, "PLAN_VERSION", r.PathValue("code"), func() (err error) {
			version, err = plans.NewVersion(r.Context(), tx, r.PathValue("code"), in)
			return err
		})
	})
	if err != nil {
		if !s.planProblem(w, r, err) {
			s.Fail(w, r, err)
		}
		return
	}
	comum.WriteJSON(w, http.StatusOK, map[string]any{"code": r.PathValue("code"), "version": version})
}

func (s *server) adminPlanActive(w http.ResponseWriter, r *http.Request, a identity.Admin) {
	var in struct {
		Active bool `json:"active"`
	}
	if !comum.Decode(w, r, &in) {
		return
	}
	err := db.PlatformTx(r.Context(), s.Pool, func(tx pgx.Tx) error {
		return planChange(r, tx, a.UserID, "PLAN_ACTIVE", r.PathValue("code"), func() error { return plans.SetActive(r.Context(), tx, r.PathValue("code"), in.Active) })
	})
	if err != nil {
		if !s.planProblem(w, r, err) {
			s.Fail(w, r, err)
		}
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

func (s *server) adminPlanDefault(w http.ResponseWriter, r *http.Request, a identity.Admin) {
	code := r.PathValue("code")
	err := db.PlatformTx(r.Context(), s.Pool, func(tx pgx.Tx) error {
		if err := plans.SetDefault(r.Context(), tx, code); err != nil {
			return err
		}
		return themes.Audit(r.Context(), tx, a.UserID, "DEFAULT_PLAN", code, comum.Info(r).ID, "{}")
	})
	if err != nil {
		if !s.planProblem(w, r, err) {
			s.Fail(w, r, err)
		}
		return
	}
	w.WriteHeader(http.StatusNoContent)
}
