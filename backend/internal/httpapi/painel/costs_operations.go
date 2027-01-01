package painel

import (
	"net/http"
	"time"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/costconfig"
	"criedoseujeito/api/internal/costing"
	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/identity"
)

// Day to day of the cost book (decision 0078): the impact of a price before saving it, the review it opens, the
// import of a file of costs, the plan of fixed expenses, the continuity of closings and the exports. Owner only;
// the shop comes from the session and nothing here changes a menu price or a kept order cost.

// read runs a read in the shop's transaction and answers with what fn returns.
func read[T any](s *server, w http.ResponseWriter, r *http.Request, p identity.Principal, fn func(pgx.Tx) (T, error)) {
	var out T
	err := db.WithTenant(r.Context(), s.Pool, p.TenantID, func(tx pgx.Tx) (err error) {
		out, err = fn(tx)
		return err
	})
	if err != nil {
		s.costFail(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, out)
}

// write is read with an audit record of the action.
func write[T any](s *server, w http.ResponseWriter, r *http.Request, p identity.Principal, action string, fn func(pgx.Tx) (T, error)) {
	var out T
	err := s.shopTx(r, p, action, func(tx pgx.Tx) (err error) {
		out, err = fn(tx)
		return err
	})
	if err != nil {
		s.costFail(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, out)
}

func (s *server) ingredientImpact(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var in costing.Input
	if !comum.Decode(w, r, &in) {
		return
	}
	read(s, w, r, p, func(tx pgx.Tx) (map[string]any, error) {
		cur, err := costing.Get(r.Context(), tx, r.PathValue("id"))
		if err != nil {
			return nil, err
		}
		unit, err := costing.UnitCostOf(in)
		if err != nil {
			return nil, err
		}
		products, err := costconfig.Preview(r.Context(), tx, cur.ID, unit)
		if err != nil {
			return nil, err
		}
		// A change of what the supply is, not only of its price, is for the kitchen to look at.
		material := in.Name != cur.Name || in.Source != cur.Source
		return map[string]any{"beforeUnitCostMicro": cur.UnitCostMicro, "afterUnitCostMicro": unit, "products": products,
			"kitchenReview": material}, nil
	})
}

func (s *server) listReviews(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	read(s, w, r, p, func(tx pgx.Tx) (map[string]any, error) {
		reviews, err := costconfig.OpenReviews(r.Context(), tx)
		return map[string]any{"reviews": reviews}, err
	})
}

func (s *server) finishReview(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var in struct {
		ProductID    string `json:"productId"`
		IngredientID string `json:"ingredientId"`
		Revision     int    `json:"revision"`
		Note         string `json:"note"`
	}
	if !comum.Decode(w, r, &in) {
		return
	}
	write(s, w, r, p, "COST_REVIEWED", func(tx pgx.Tx) (map[string]bool, error) {
		return map[string]bool{"done": true}, costconfig.FinishReview(r.Context(), tx, p.UserID, in.ProductID, in.IngredientID, in.Revision, in.Note)
	})
}

type costFile struct {
	CSV  string `json:"csv"`
	Hash string `json:"hash"`
}

func (s *server) importPreview(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var in costFile
	if !comum.DecodeUpTo(w, r, &in, 2*costing.MaxImportBytes) {
		return
	}
	read(s, w, r, p, func(tx pgx.Tx) (costing.ImportPlan, error) {
		today, err := shopToday(r.Context(), tx)
		if err != nil {
			return costing.ImportPlan{}, err
		}
		return costing.PlanImport(r.Context(), tx, in.CSV, today)
	})
}

func (s *server) importApply(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var in costFile
	if !comum.DecodeUpTo(w, r, &in, 2*costing.MaxImportBytes) {
		return
	}
	write(s, w, r, p, "COST_IMPORTED", func(tx pgx.Tx) (costing.ImportPlan, error) {
		today, err := shopToday(r.Context(), tx)
		if err != nil {
			return costing.ImportPlan{}, err
		}
		return costing.ApplyImport(r.Context(), tx, p.UserID, in.CSV, in.Hash, today, func(i costing.Ingredient) error {
			return costconfig.QueueReviews(r.Context(), tx, i.ID, i.Revision)
		})
	})
}

func (s *server) listFixedPlans(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	read(s, w, r, p, func(tx pgx.Tx) (map[string]any, error) {
		plans, err := costing.FixedPlans(r.Context(), tx)
		return map[string]any{"plans": plans}, err
	})
}

// saveFixedPlan previews (?preview=1) or keeps a new version.
func (s *server) saveFixedPlan(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var in costing.FixedPlan
	if !comum.Decode(w, r, &in) {
		return
	}
	if r.URL.Query().Get("preview") != "" {
		out, err := costing.PreviewFixedPlan(in)
		if err != nil {
			s.costFail(w, r, err)
			return
		}
		comum.WriteJSON(w, http.StatusOK, out)
		return
	}
	write(s, w, r, p, "COST_FIXED_PLAN_SAVED", func(tx pgx.Tx) (costing.FixedPlan, error) {
		return costing.SaveFixedPlan(r.Context(), tx, p.UserID, in)
	})
}

func (s *server) carryClosing(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	from := r.URL.Query().Get("from")
	if _, err := time.Parse("2006-01-02", from); err != nil {
		s.costFail(w, r, &costing.FieldError{Field: "from", Message: "Data inválida"})
		return
	}
	read(s, w, r, p, func(tx pgx.Tx) (costconfig.CarrySuggestion, error) {
		return costconfig.Carry(r.Context(), tx, from)
	})
}

func (s *server) closingHistory(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	read(s, w, r, p, func(tx pgx.Tx) (map[string]any, error) {
		v, err := costconfig.ClosingHistory(r.Context(), tx, r.PathValue("id"))
		return map[string]any{"versions": v}, err
	})
}
