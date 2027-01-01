package painel

import (
	"net/http"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/costing"
	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/identity"
)

// What only the shop can say about the cost of a product: that it has no base cost, and what happens with
// packaging (decision 0076). Owner only; nothing here reaches the customer.

func (s *server) listDeclarations(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	out := map[string]costing.Declaration{}
	err := db.WithTenant(r.Context(), s.Pool, p.TenantID, func(tx pgx.Tx) (err error) {
		out, err = costing.Declarations(r.Context(), tx)
		return err
	})
	if err != nil {
		s.costFail(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, map[string]any{"products": out})
}

func (s *server) saveDeclaration(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var in costing.Declaration
	if !comum.Decode(w, r, &in) {
		return
	}
	var out costing.Declaration
	err := s.shopTx(r, p, "COST_PRODUCT_DECLARED", func(tx pgx.Tx) (err error) {
		if _, err = findProduct(r.Context(), tx, in.ProductID); err != nil {
			return err
		}
		out, err = costing.SaveDeclaration(r.Context(), tx, p.UserID, in)
		return err
	})
	if err != nil {
		s.costFail(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, out)
}
