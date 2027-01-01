package painel

import (
	"context"
	"errors"
	"fmt"
	"net/http"
	"time"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/catalog"
	"criedoseujeito/api/internal/costconfig"
	"criedoseujeito/api/internal/costing"
	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/identity"
	"criedoseujeito/api/internal/ordering"
	"criedoseujeito/api/internal/plans"
	"criedoseujeito/api/internal/scheduling"
)

// Profitability overview and the cost of each order (decision 0034, delivery 5). The cost of an order is worked
// out and kept when the shop confirms it; the overview only reads what was kept. Owner only, and never public.

// recordOrderCost keeps what a just-confirmed order cost. A cost that cannot be worked out is kept as such: the
// confirmation is never held back by costs, and an unknown cost is never zero.
func recordOrderCost(ctx context.Context, tx pgx.Tx, o ordering.Order) error {
	var extras int64
	for _, e := range o.Snapshot.Extras {
		extras += e.Total
	}
	delivery := max(o.TotalCents-extras, 0)
	price := extras
	var agreed, agreedDelivery int64
	settled := false
	switch err := tx.QueryRow(ctx, `SELECT products_cents, delivery_cents FROM order_agreement WHERE order_id::text = $1`, o.ID).Scan(&agreed, &agreedDelivery); {
	case err == nil:
		price, delivery, settled = agreed, agreedDelivery, true
	case !errors.Is(err, pgx.ErrNoRows):
		return err
	}
	cost := costconfig.Unrecorded(price, delivery, "")
	version, found, err := catalog.AtVersion(ctx, tx, o.Snapshot.CatalogVersion)
	if err != nil {
		return err
	}
	lines := o.Snapshot.Lines
	switch {
	case !found:
		cost.Note = "A versão do cardápio deste pedido não está mais disponível"
	case len(lines) == 0 || len(lines) != len(o.Snapshot.Extras):
		cost.Note = "O pedido não guardou a configuração dos produtos"
	default:
		if err := costing.Lock(ctx, tx, false); err != nil {
			return err
		}
		book, err := costing.LoadBook(ctx, tx)
		if err != nil {
			return err
		}
		rules, err := costing.Consumptions(ctx, tx)
		if err != nil {
			return err
		}
		in := make([]costconfig.LineInput, len(lines))
		open, quoted := []int{}, int64(0)
		for i, l := range lines {
			e := o.Snapshot.Extras[i]
			in[i] = costconfig.LineInput{ProductID: l.ProductID, TotalCents: e.Total}
			if l.Config != nil {
				in[i].Config = *l.Config
			}
			if e.Partial {
				open = append(open, i)
			} else {
				quoted += e.Total
			}
		}
		// The value settled for the order is told apart by product only when one line alone had no price, or when
		// there is only one line. Nothing is divided by guess.
		if settled && o.Partial {
			if len(lines) == 1 {
				in[0].TotalCents = price
			} else if len(open) == 1 && price >= quoted {
				in[open[0]].TotalCents = price - quoted
			} else {
				for i := range in {
					in[i].TotalCents, in[i].Unpriced = 0, true
				}
			}
		}
		cost = costconfig.CostOrder(version.Document.ProductTypes, in, delivery, book, rules)
		cost.PriceCents = price
	}
	policy, err := costing.GetPolicy(ctx, tx)
	if err != nil {
		return err
	}
	return costconfig.RecordOrder(ctx, tx, o.ID, cost, policy, o.Snapshot.CatalogVersion)
}

func (s *server) costOverview(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var today time.Time
	if err := db.WithTenant(r.Context(), s.Pool, p.TenantID, func(tx pgx.Tx) (err error) {
		today, err = shopToday(r.Context(), tx)
		return err
	}); err != nil {
		s.costFail(w, r, err)
		return
	}
	cur, err := plans.Of(r.Context(), s.Pool, p.TenantID)
	if err != nil {
		s.costFail(w, r, err)
		return
	}
	// A plan may bound how long a period one report covers (decision 0065): every past day stays reachable.
	window := cur.Limits.MaxReportDays
	back := 29
	if window != nil {
		back = min(back, *window-1)
	}
	from, to := today.AddDate(0, 0, -back), today
	parse := func(field string, def time.Time) (time.Time, error) {
		v := r.URL.Query().Get(field)
		if v == "" {
			return def, nil
		}
		d, err := time.Parse(scheduling.DateLayout, v)
		if err != nil {
			return d, &costing.FieldError{Field: field, Message: "Data inválida"}
		}
		return d, nil
	}
	if from, err = parse("from", from); err == nil {
		to, err = parse("to", to)
	}
	if err == nil && (to.Before(from) || to.Sub(from) > 366*24*time.Hour) {
		err = &costing.FieldError{Field: "to", Message: "Escolha um período de até 1 ano, com o fim depois do início"}
	}
	if err != nil {
		s.costFail(w, r, err)
		return
	}
	if window != nil && int(to.Sub(from).Hours()/24)+1 > *window {
		comum.Problem(w, r, http.StatusForbidden, "PLAN_REPORT_WINDOW",
			fmt.Sprintf("O seu plano mostra períodos de até %d dias por vez. Escolha um período menor: o histórico continua todo guardado e disponível.", *window))
		return
	}
	var out costconfig.Overview
	err = db.WithTenant(r.Context(), s.Pool, p.TenantID, func(tx pgx.Tx) error {
		policy, err := costing.GetPolicy(r.Context(), tx)
		if err != nil {
			return err
		}
		out, err = costconfig.OverviewOf(r.Context(), tx, from.Format(scheduling.DateLayout), to.Format(scheduling.DateLayout), today.Format(scheduling.DateLayout), policy)
		return err
	})
	if err != nil {
		s.costFail(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, out)
}
