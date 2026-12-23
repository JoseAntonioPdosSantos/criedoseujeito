package painel

import (
	"net/http"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/costconfig"
	"criedoseujeito/api/internal/costing"
	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/identity"
)

// Real CMV by manual closing (decision 0034, delivery 6). Owner only. The shop types the stock at the start, the
// purchases and the stock at the end of a period; the real CMV comes from that, the theoretical one from the cost
// each confirmed order kept. Nothing here reaches the customer.

func (s *server) listClosings(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var out []costconfig.ClosingView
	err := db.WithTenant(r.Context(), s.Pool, p.TenantID, func(tx pgx.Tx) (err error) {
		out, err = costconfig.ListClosings(r.Context(), tx)
		return err
	})
	if err != nil {
		s.costFail(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, map[string]any{"closings": out})
}

func (s *server) previewClosing(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var in costing.ClosingInput
	if !comum.Decode(w, r, &in) {
		return
	}
	var out costconfig.ClosingView
	err := db.WithTenant(r.Context(), s.Pool, p.TenantID, func(tx pgx.Tx) (err error) {
		now, err := shopNow(r.Context(), tx)
		if err != nil {
			return err
		}
		out, err = costconfig.PreviewClosing(r.Context(), tx, in, now)
		return err
	})
	if err != nil {
		s.costFail(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, out)
}

func (s *server) saveClosing(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var in costing.ClosingInput
	if !comum.Decode(w, r, &in) {
		return
	}
	id := r.PathValue("id")
	var out costconfig.ClosingView
	err := s.shopTx(r, p, "COST_CLOSING_SAVED", func(tx pgx.Tx) (err error) {
		now, err := shopNow(r.Context(), tx)
		if err != nil {
			return err
		}
		out, err = costconfig.SaveClosing(r.Context(), tx, p.UserID, id, in, now)
		return err
	})
	if err != nil {
		s.costFail(w, r, err)
		return
	}
	status := http.StatusOK
	if id == "" {
		status = http.StatusCreated
	}
	comum.WriteJSON(w, status, out)
}
