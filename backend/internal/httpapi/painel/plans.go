package painel

import (
	"fmt"
	"net/http"
	"strconv"
	"time"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/identity"
	"criedoseujeito/api/internal/pilot"
	"criedoseujeito/api/internal/plans"
)

// shopPlan tells a shop which plan it is on, its limits and how much it uses.
func (s *server) shopPlan(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	cur, err := plans.Of(r.Context(), s.Pool, p.TenantID)
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	var u plans.Usage
	err = s.shopTx(r, p, "", func(tx pgx.Tx) (err error) {
		u, err = plans.UsageOf(r.Context(), tx, p.TenantID)
		return err
	})
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	usage := map[string]int{"products": u.Products, "productPhotos": u.ProductPhotos, "users": u.Users, "monthlyOrders": u.MonthlyOrders}
	// The connections live in the worker: without it the page shows the rest.
	if list, err := s.WhatsApp.List(r.Context(), p.TenantID); err == nil {
		usage["whatsApp"] = len(list)
	}
	var resets string
	if err := s.shopTx(r, p, "", func(tx pgx.Tx) error {
		today, err := shopToday(r.Context(), tx)
		resets = time.Date(today.Year(), today.Month()+1, 1, 0, 0, 0, 0, time.UTC).Format(time.DateOnly)
		return err
	}); err != nil {
		s.Fail(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, map[string]any{"plan": cur, "usage": usage, "ordersResetOn": resets})
}

// pilotReport is what the system did for the shop in a period (decision 0065). It is the owner's alone: nothing here
// is published or shown to the platform.
func (s *server) pilotReport(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	number := func(name string, def, most int) (int, bool) {
		v := r.URL.Query().Get(name)
		if v == "" {
			return def, true
		}
		n, err := strconv.Atoi(v)
		return n, err == nil && n >= 1 && n <= most
	}
	days, ok := number("days", 30, 90)
	minutes, okMinutes := number("minutes", 0, 240)
	if !ok || !okMinutes {
		s.FieldProblem(w, r, "days", "Período de 1 a 90 dias e de 1 a 240 minutos por orçamento.")
		return
	}
	cur, err := plans.Of(r.Context(), s.Pool, p.TenantID)
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	var said *int
	if minutes > 0 {
		said = &minutes
	}
	var out pilot.Report
	if err := s.shopTx(r, p, "", func(tx pgx.Tx) error {
		today, err := shopToday(r.Context(), tx)
		if err != nil {
			return err
		}
		out, err = pilot.Read(r.Context(), tx, p.TenantID, today.AddDate(0, 0, 1-days), today, said, cur.Includes(costControl), time.Now())
		return err
	}); err != nil {
		s.Fail(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, out)
}

// What a plan may leave out (decision 0050).
func costControl(f plans.Features) bool { return f.CostControl }
func sheets(f plans.Features) bool      { return f.Sheets }
func supplies(f plans.Features) bool    { return f.Supplies }
func anyCost(f plans.Features) bool     { return f.CostControl || f.Sheets || f.Supplies }
func simulation(f plans.Features) bool {
	return f.CostControl && (f.Simulation == nil || *f.Simulation)
}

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
