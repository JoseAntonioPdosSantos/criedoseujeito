package costconfig

import (
	"context"
	"encoding/json"
	"fmt"
	"sort"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/costing"
)

// RecordOrder keeps the cost of an order at the moment it was confirmed. It is written once and never changed: a
// later change of a price or a sheet does not rewrite yesterday's sale.
func RecordOrder(ctx context.Context, tx pgx.Tx, orderID string, c OrderCost, p costing.Policy, catalogVersion int) error {
	detail, err := json.Marshal(struct {
		Lines []OrderLine `json:"lines"`
		Note  string      `json:"note,omitempty"`
	}{c.Lines, c.Note})
	if err != nil {
		return err
	}
	_, err = tx.Exec(ctx, `
		INSERT INTO order_cost_snapshot (tenant_id, order_id, state, price_cents, delivery_cents, cost_micro, variable_bps,
		  fixed_cents, policy_saved, catalog_version, detail, calc_version, fixed_direct_micro)
		VALUES (nullif(current_setting('app.tenant_id', true), '')::uuid, $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
		ON CONFLICT DO NOTHING`,
		orderID, c.State, c.PriceCents, c.DeliveryCents, c.CostMicro, p.VariableBps, p.FixedCents, p.Saved, catalogVersion, detail, Version, c.FixedMicro)
	return err
}

// Totals are the confirmed orders of the period whose value and cost are complete: the only ones a margin is told
// for. CostCents is the whole cost (what CMV is measured with); FixedDirectCents is the part of it that does not vary
// with sales and stays out of the contribution.
type Totals struct {
	Orders            int   `json:"orders"`
	PriceCents        int64 `json:"priceCents"`
	CostCents         int64 `json:"costCents"`
	CMVBps            int64 `json:"cmvBps"`
	VariableCents     int64 `json:"variableCents"`
	ContributionCents int64 `json:"contributionCents"`
	ContributionBps   int64 `json:"contributionBps"`
	FixedDirectCents  int64 `json:"fixedDirectCents"`
	FixedCents        int64 `json:"fixedCents"`
	ResultCents       int64 `json:"resultCents"`
	ResultBps         int64 `json:"resultBps"`
}

// ProductRow is the profitability of one product in the period, from the lines whose value and cost are known
// (LinesKnown of Lines). With none, every money field but the price is null: unknown is not zero. There is no
// fixed-cost share here: that is per sale, not per product.
type ProductRow struct {
	ProductID             string `json:"productId"`
	Name                  string `json:"name"`
	Units                 int    `json:"units"`
	Lines                 int    `json:"lines"`
	LinesKnown            int    `json:"linesKnown"`
	PriceCents            *int64 `json:"priceCents"` // of the lines whose cost is known
	CostCents             *int64 `json:"costCents"`
	CMVBps                *int64 `json:"cmvBps"`
	ContributionCents     *int64 `json:"contributionCents"`
	ContributionBps       *int64 `json:"contributionBps"`
	UnitContributionCents *int64 `json:"unitContributionCents"`
	Reason                string `json:"reason,omitempty"`

	sold int64 // value of every line, to order the ones without a margin
}

// Coverage says of how much of the sales a margin is told.
type Coverage struct {
	EligibleOrders       int    `json:"eligibleOrders"`
	CompleteOrders       int    `json:"completeOrders"`
	OrdersBps            *int64 `json:"ordersBasisPoints"`
	EligibleRevenueCents int64  `json:"eligibleRevenueCents"`
	CompleteRevenueCents int64  `json:"completeRevenueCents"`
	RevenueBps           *int64 `json:"revenueBasisPoints"`
}

// OrderCounts of a period.
type OrderCounts struct {
	Confirmed     int `json:"confirmed"`
	Complete      int `json:"complete"`
	Partial       int `json:"partial"`
	Unavailable   int `json:"unavailable"`
	WithoutRecord int `json:"withoutRecord"` // confirmed before costs were recorded
	ToAgree       int `json:"toAgree"`       // with items without a settled value
	Unreconciled  int `json:"unreconciled"`  // old costs with a known error and no correction
	Upcoming      int `json:"upcoming"`      // delivery date still to come
	Adjusted      int `json:"adjusted"`
}

// Overview is the profitability of a period, from what each order cost when it was confirmed. The period is by
// delivery date: these are sales confirmed for delivery, not proof of delivery, and not money received.
type Overview struct {
	From     string         `json:"from"`
	To       string         `json:"to"`
	Basis    string         `json:"basis"`
	Currency string         `json:"currency"`
	Policy   costing.Policy `json:"policy"`
	Orders   OrderCounts    `json:"orders"`
	// RevenueCents is the products of every confirmed order with a known value; delivery is apart.
	RevenueCents         int64        `json:"revenueCents"`
	DeliveryCents        int64        `json:"deliveryRevenueCents"`
	UpcomingRevenueCents int64        `json:"upcomingRevenueCents"`
	ReceivedCents        *int64       `json:"receivedCents"` // always null: no receipt is recorded
	Coverage             Coverage     `json:"coverage"`
	Totals               *Totals      `json:"totals"` // nil when no order has a complete cost
	Products             []ProductRow `json:"products"`
	Alerts               []string     `json:"alerts"`
	Truncated            bool         `json:"truncated"`
}

// StaleAfterDays is when the price of a supply is asked to be checked again.
const StaleAfterDays = 60

// BasisScheduled is how a period is counted: confirmed orders, by delivery date.
const BasisScheduled = "CONFIRMED_BY_DELIVERY_DATE"

type acc struct {
	row                      ProductRow
	price, cost, contr, unit int64 // cents, micro, micro, pieces
}

// round converts micro-reais to cents, half away from zero.
func round(micro int64) int64 {
	if micro >= 0 {
		return (micro + costing.MicroPerCent/2) / costing.MicroPerCent
	}
	return -((-micro + costing.MicroPerCent/2) / costing.MicroPerCent)
}

func bps(num, den int64) int64 {
	if den <= 0 {
		return 0
	}
	if num >= 0 {
		return (num*2 + den) / (2 * den)
	}
	return -((-num*2 + den) / (2 * den))
}

// ratio is bps, unknown when there is nothing to divide by.
func ratio(num, den int64) *int64 {
	if den <= 0 {
		return nil
	}
	v := bps(num, den)
	return &v
}

// OverviewOf reads the confirmed orders whose day falls between from and to (YYYY-MM-DD, inclusive). today is the
// shop's date.
func OverviewOf(ctx context.Context, tx pgx.Tx, from, to, today string, policy costing.Policy) (Overview, error) {
	out := Overview{From: from, To: to, Basis: BasisScheduled, Currency: "BRL", Policy: policy, Products: []ProductRow{}, Alerts: []string{}}
	sales, truncated, err := Sales(ctx, tx, from, to, today)
	if err != nil {
		return out, err
	}
	out.Truncated = truncated
	var t Totals
	var costMicro, varMicro, fixedDirect, fixedCents int64
	products := map[string]*acc{}
	for _, s := range sales {
		o := &out.Orders
		o.Confirmed++
		if s.Upcoming {
			o.Upcoming++
		}
		if s.Adjusted {
			o.Adjusted++
		}
		if s.ValueKnown {
			out.RevenueCents += s.ProductsCents
			out.DeliveryCents += s.DeliveryCents
			if s.Upcoming {
				out.UpcomingRevenueCents += s.ProductsCents
			}
		} else {
			o.ToAgree++
		}
		switch s.State {
		case "":
			o.WithoutRecord++
		case costing.Complete:
			o.Complete++
		case costing.Partial:
			o.Partial++
		case Unreconciled:
			o.Unreconciled++
		default:
			o.Unavailable++
		}
		if s.Costed() {
			t.Orders++
			t.PriceCents += s.ProductsCents
			costMicro += s.CostMicro
			varMicro += s.ProductsCents * s.VariableBps
			fixedDirect += s.FixedDirect
			fixedCents += s.FixedCents
		}
		for _, l := range s.Lines {
			a := products[l.ProductID]
			if a == nil {
				a = &acc{row: ProductRow{ProductID: l.ProductID, Name: l.Name}}
				products[l.ProductID] = a
			}
			a.row.Lines++
			a.row.Units += l.Quantity
			a.row.sold += l.PriceCents
			switch {
			case l.State == Unreconciled:
				a.row.Reason = l.Reason
			case l.Unpriced || !s.ValueKnown:
				a.row.Reason = "valor combinado sem divisão por produto"
			case l.State == costing.Complete && l.CostMicro != nil && s.State != "":
				a.row.LinesKnown++
				a.unit += int64(l.Quantity)
				a.price += l.PriceCents
				a.cost += *l.CostMicro
				a.contr += l.PriceCents*costing.MicroPerCent - (*l.CostMicro - l.FixedMicro) - l.PriceCents*s.VariableBps
			default:
				if a.row.Reason == "" {
					a.row.Reason = "sem custo completo: falta ficha, consumo ou embalagem"
				}
			}
		}
	}
	out.Coverage = Coverage{EligibleOrders: out.Orders.Confirmed, CompleteOrders: t.Orders,
		EligibleRevenueCents: out.RevenueCents, CompleteRevenueCents: t.PriceCents}
	if out.Orders.Confirmed > 0 {
		out.Coverage.OrdersBps = ratio(int64(t.Orders)*10_000, int64(out.Orders.Confirmed))
	}
	out.Coverage.RevenueBps = ratio(t.PriceCents*10_000, out.RevenueCents)
	if t.Orders > 0 {
		t.CostCents = round(costMicro)
		t.VariableCents = round(varMicro)
		t.FixedDirectCents = round(fixedDirect)
		t.CMVBps = bps(costMicro, t.PriceCents)
		contribution := t.PriceCents*costing.MicroPerCent - (costMicro - fixedDirect) - varMicro
		t.ContributionCents = round(contribution)
		t.ContributionBps = bps(contribution, t.PriceCents)
		t.FixedCents = fixedCents
		result := contribution - fixedDirect - fixedCents*costing.MicroPerCent
		t.ResultCents = round(result)
		t.ResultBps = bps(result, t.PriceCents)
		out.Totals = &t
		if policy.TargetCMVBps != nil && t.PriceCents > 0 && t.CMVBps > int64(*policy.TargetCMVBps) {
			out.Alerts = append(out.Alerts, "O CMV do período está acima da meta da loja.")
		}
		if policy.TargetMarBps != nil && t.PriceCents > 0 && t.ResultBps < int64(*policy.TargetMarBps) {
			out.Alerts = append(out.Alerts, "A margem do período está abaixo da meta da loja.")
		}
		if t.ResultCents < 0 {
			out.Alerts = append(out.Alerts, "No período, o resultado das vendas com custo completo ficou negativo.")
		}
	}
	// A price informed long ago may no longer be the price: one alert for all of them, not one each.
	var old int
	if err := tx.QueryRow(ctx, `SELECT count(*) FROM cost_ingredient WHERE active AND valid_from < $1::date - $2::int`, today, StaleAfterDays).Scan(&old); err != nil {
		return out, err
	}
	if old > 0 {
		out.Alerts = append(out.Alerts, fmt.Sprintf("Insumos com preço informado há mais de %d dias: %d. Confira se ainda vale.", StaleAfterDays, old))
	}
	for _, a := range products {
		if a.row.LinesKnown > 0 {
			price, cost, contribution := a.price, round(a.cost), round(a.contr)
			a.row.PriceCents, a.row.CostCents, a.row.ContributionCents = &price, &cost, &contribution
			a.row.CMVBps, a.row.ContributionBps = ratio(a.cost, price), ratio(a.contr, price)
			if a.unit > 0 {
				per := contribution / a.unit
				a.row.UnitContributionCents = &per
			}
		}
		out.Products = append(out.Products, a.row)
	}
	// The lowest known margin first; what has no margin comes after, never as a margin of zero.
	sort.Slice(out.Products, func(i, j int) bool {
		a, b := out.Products[i], out.Products[j]
		switch {
		case (a.ContributionBps == nil) != (b.ContributionBps == nil):
			return a.ContributionBps != nil
		case a.ContributionBps != nil && *a.ContributionBps != *b.ContributionBps:
			return *a.ContributionBps < *b.ContributionBps
		case a.sold != b.sold:
			return a.sold > b.sold
		}
		return a.Name < b.Name
	})
	return out, nil
}
