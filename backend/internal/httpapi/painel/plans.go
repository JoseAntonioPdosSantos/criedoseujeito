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
	var products, photos, users, orders int
	err = s.shopTx(r, p, "", func(tx pgx.Tx) (err error) {
		if products, err = catalogDraftCount(r, tx); err != nil {
			return err
		}
		// The month is the shop's own, not the server's.
		return tx.QueryRow(r.Context(), `SELECT
			(SELECT count(DISTINCT product_id) FROM product_image WHERE content <> ''::bytea),
			(SELECT count(*) FROM membership WHERE tenant_id = t.id AND status = 'ACTIVE'),
			(SELECT count(*) FROM customer_order WHERE created_at >= date_trunc('month', now() AT TIME ZONE t.timezone) AT TIME ZONE t.timezone)
			FROM tenant t WHERE t.id = $1::uuid`, p.TenantID).Scan(&photos, &users, &orders)
	})
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	usage := map[string]int{"products": products, "productPhotos": photos, "users": users, "monthlyOrders": orders}
	// The connections live in the worker: without it the page shows the rest.
	if list, err := s.WhatsApp.List(r.Context(), p.TenantID); err == nil {
		usage["whatsApp"] = len(list)
	}
	comum.WriteJSON(w, http.StatusOK, map[string]any{"plan": cur, "usage": usage})
}

// What a plan may leave out (decision 0050).
func costControl(f plans.Features) bool { return f.CostControl }
func sheets(f plans.Features) bool      { return f.Sheets }
func supplies(f plans.Features) bool    { return f.Supplies }
func anyCost(f plans.Features) bool     { return f.CostControl || f.Sheets || f.Supplies }

// included answers only for a shop whose plan has the feature. What was registered before stays stored.
func (s *server) included(has func(plans.Features) bool, next func(http.ResponseWriter, *http.Request, identity.Principal)) func(http.ResponseWriter, *http.Request, identity.Principal) {
	return func(w http.ResponseWriter, r *http.Request, p identity.Principal) {
		cur, err := plans.Of(r.Context(), s.Pool, p.TenantID)
		switch {
		case err != nil:
			s.Fail(w, r, err)
		case !cur.Includes(has):
			comum.Problem(w, r, http.StatusForbidden, "PLAN_FEATURE", "O seu plano não inclui este recurso. O que você já cadastrou continua guardado.")
		default:
			next(w, r, p)
		}
	}
}

func productsLimit(limit, have, want int) error {
	if want > limit && want > have {
		return &comum.PlanLimitError{Message: fmt.Sprintf("O seu plano permite até %d produtos ativos (você tem %d). Para ligar mais, desligue outro ou fale com a plataforma.", limit, have)}
	}
	return nil
}
