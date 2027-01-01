package painel

import (
	"errors"
	"net/http"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/costconfig"
	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/identity"
)

// Later facts about a confirmed order. Owner only; the order and its kept cost are never changed.

func (s *server) orderCostHistory(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var out costconfig.History
	err := db.WithTenant(r.Context(), s.Pool, p.TenantID, func(tx pgx.Tx) (err error) {
		out, err = costconfig.HistoryOf(r.Context(), tx, r.PathValue("id"))
		return err
	})
	if err != nil {
		s.costFail(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, out)
}

func (s *server) adjustOrderCost(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var in costconfig.Adjustment
	if !comum.Decode(w, r, &in) {
		return
	}
	var out costconfig.Adjustment
	err := s.shopTx(r, p, "ORDER_COST_ADJUSTED", func(tx pgx.Tx) error {
		today, err := shopToday(r.Context(), tx)
		if err != nil {
			return err
		}
		out, err = costconfig.Adjust(r.Context(), tx, p.UserID, r.PathValue("id"), in, today)
		return err
	})
	if errors.Is(err, costconfig.ErrAdjustment) {
		comum.Problem(w, r, http.StatusConflict, "ADJUSTMENT_REFUSED", "Este pedido não aceita este ajuste, ou ele já foi registrado de outra forma.")
		return
	}
	if err != nil {
		s.costFail(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, out)
}
