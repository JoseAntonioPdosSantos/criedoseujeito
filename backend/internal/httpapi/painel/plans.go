package painel

import (
	"fmt"
	"net/http"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/identity"
	"criedoseujeito/api/internal/plans"
)

// shopPlan tells a shop which plan it is on, its limits and how much it uses.
func (s *server) shopPlan(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	cur, err := plans.Of(r.Context(), s.Pool, p.TenantID)
	if err != nil {
		s.Fail(w, r, err)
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
		s.Fail(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, map[string]any{"plan": cur, "usage": map[string]int{"products": products, "productPhotos": photoCount}})
}

func productsLimit(limit, have, want int) error {
	if want > limit && want > have {
		return &comum.PlanLimitError{Message: fmt.Sprintf("O seu plano permite até %d produtos (você tem %d). Para criar mais, fale com a plataforma.", limit, have)}
	}
	return nil
}
