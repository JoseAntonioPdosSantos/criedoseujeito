package painel

import (
	"context"
	"encoding/json"
	"errors"
	"net/http"
	"strconv"
	"time"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/costconfig"
	"criedoseujeito/api/internal/costing"
	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/identity"
	"criedoseujeito/api/internal/scheduling"
)

// What the shop spends (decision 0034). Private: only the owner reads or changes any of it, the
// shop always comes from the session, and nothing here reaches a public route or the customer's app.

// shopNow is the moment in the shop's zone: "today" in its costs is its own day (decision 0039).
func shopNow(ctx context.Context, tx pgx.Tx) (time.Time, error) {
	zone, err := scheduling.ZoneOf(ctx, tx)
	if err != nil {
		return time.Time{}, err
	}
	return time.Now().In(zone), nil
}

// shopToday is that day as a date without time, the way the dates typed are read.
func shopToday(ctx context.Context, tx pgx.Tx) (time.Time, error) {
	now, err := shopNow(ctx, tx)
	y, m, d := now.Date()
	return time.Date(y, m, d, 0, 0, 0, 0, time.UTC), err
}

// costFail answers the errors the costing package knows; false means it was something else.
func (s *server) costFail(w http.ResponseWriter, r *http.Request, err error) {
	var field *costing.FieldError
	var use *inUseError
	switch {
	case errors.As(err, &field):
		comum.Problem(w, r, http.StatusBadRequest, "VALIDATION_ERROR", "Dados inválidos", map[string]string{"field": field.Field, "message": field.Message})
	case errors.As(err, &use):
		w.Header().Set("Content-Type", "application/problem+json")
		w.WriteHeader(http.StatusConflict)
		_ = json.NewEncoder(w).Encode(map[string]any{"type": "about:blank", "title": use.title(), "status": http.StatusConflict,
			"code": "IN_USE", "requestId": comum.Info(r).ID, "usedBy": use.Uses})
	case errors.Is(err, costing.ErrNotFound):
		comum.Problem(w, r, http.StatusNotFound, "NOT_FOUND", "Item não encontrado")
	case errors.Is(err, costing.ErrChanged):
		comum.Problem(w, r, http.StatusConflict, "INGREDIENT_CHANGED", "Este insumo foi alterado por outra pessoa. Recarregue para ver a versão atual.")
	case errors.Is(err, costing.ErrClosingChanged):
		comum.Problem(w, r, http.StatusConflict, "CLOSING_CHANGED", "Este fechamento foi alterado por outra pessoa. Recarregue para ver a versão atual.")
	case errors.Is(err, costing.ErrInactive):
		comum.Problem(w, r, http.StatusConflict, "INGREDIENT_INACTIVE", "Reative o insumo para poder editá-lo.")
	default:
		s.Fail(w, r, err)
	}
}

func (s *server) listIngredients(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	q := r.URL.Query()
	limit, _ := strconv.Atoi(q.Get("limit"))
	offset, _ := strconv.Atoi(q.Get("offset"))
	f := costing.Filter{Query: q.Get("q"), Status: q.Get("status"), Kind: costing.Kind(q.Get("kind")), Limit: limit, Offset: offset}
	if f.Kind != "" && len(costing.Units(f.Kind)) == 0 {
		comum.Problem(w, r, http.StatusBadRequest, "VALIDATION_ERROR", "Tipo inválido")
		return
	}
	var items []costing.Ingredient
	var total int
	err := db.WithTenant(r.Context(), s.Pool, p.TenantID, func(tx pgx.Tx) (err error) {
		items, total, err = costing.List(r.Context(), tx, f)
		return err
	})
	if err != nil {
		s.costFail(w, r, err)
		return
	}
	if f.Limit < 1 || f.Limit > costing.MaxPage {
		f.Limit = 50
	}
	comum.WriteJSON(w, http.StatusOK, map[string]any{"items": items, "total": total, "limit": f.Limit, "offset": max(f.Offset, 0)})
}

func (s *server) getIngredient(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var out costing.Ingredient
	var changes []costing.Change
	err := db.WithTenant(r.Context(), s.Pool, p.TenantID, func(tx pgx.Tx) (err error) {
		if out, err = costing.Get(r.Context(), tx, r.PathValue("id")); err != nil {
			return err
		}
		changes, err = costing.History(r.Context(), tx, out.ID)
		return err
	})
	if err != nil {
		s.costFail(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, map[string]any{"ingredient": out, "history": changes})
}

func (s *server) createIngredient(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var in costing.Input
	if !comum.Decode(w, r, &in) {
		return
	}
	var out costing.Ingredient
	err := s.shopTx(r, p, "COST_INGREDIENT_CREATED", func(tx pgx.Tx) (err error) {
		today, err := shopToday(r.Context(), tx)
		if err != nil {
			return err
		}
		out, err = costing.Create(r.Context(), tx, p.UserID, in, today)
		return err
	})
	if err != nil {
		s.costFail(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusCreated, out)
}

func (s *server) updateIngredient(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var in costing.Input
	if !comum.Decode(w, r, &in) {
		return
	}
	var out costing.Ingredient
	err := s.shopTx(r, p, "COST_INGREDIENT_UPDATED", func(tx pgx.Tx) (err error) {
		today, err := shopToday(r.Context(), tx)
		if err != nil {
			return err
		}
		before, err := costing.Get(r.Context(), tx, r.PathValue("id"))
		if err != nil {
			return err
		}
		if out, err = costing.Update(r.Context(), tx, p.UserID, r.PathValue("id"), in, today); err != nil {
			return err
		}
		if out.UnitCostMicro != before.UnitCostMicro {
			return costconfig.QueueReviews(r.Context(), tx, out.ID, out.Revision)
		}
		return nil
	})
	if err != nil {
		s.costFail(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, out)
}

func (s *server) setIngredientActive(active bool) func(http.ResponseWriter, *http.Request, identity.Principal) {
	action := map[bool]string{true: "COST_INGREDIENT_REACTIVATED", false: "COST_INGREDIENT_DEACTIVATED"}[active]
	return func(w http.ResponseWriter, r *http.Request, p identity.Principal) {
		var out costing.Ingredient
		confirmed := confirmBody(r)
		err := s.shopTx(r, p, action, func(tx pgx.Tx) (err error) {
			if !active && !confirmed {
				if err := s.checkNotInUse(r.Context(), tx, costing.RefIngredient, r.PathValue("id"), "insumo"); err != nil {
					return err
				}
			}
			out, err = costing.SetActive(r.Context(), tx, p.UserID, r.PathValue("id"), active)
			return err
		})
		if err != nil {
			s.costFail(w, r, err)
			return
		}
		comum.WriteJSON(w, http.StatusOK, out)
	}
}
