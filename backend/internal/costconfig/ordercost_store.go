package costconfig

import (
	"context"
	"encoding/json"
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
		  fixed_cents, policy_saved, catalog_version, detail)
		VALUES (nullif(current_setting('app.tenant_id', true), '')::uuid, $1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
		ON CONFLICT DO NOTHING`,
		orderID, c.State, c.PriceCents, c.DeliveryCents, c.CostMicro, p.VariableBps, p.FixedCents, p.Saved, catalogVersion, detail)
	return err
}

// Totals are the confirmed orders of the period whose cost is complete: the only ones a margin is told for.
type Totals struct {
	Orders            int   `json:"orders"`
	PriceCents        int64 `json:"priceCents"`
	CostCents         int64 `json:"costCents"`
	CMVBps            int64 `json:"cmvBps"`
	VariableCents     int64 `json:"variableCents"`
	ContributionCents int64 `json:"contributionCents"`
	ContributionBps   int64 `json:"contributionBps"`
	FixedCents        int64 `json:"fixedCents"`
	ResultCents       int64 `json:"resultCents"`
	ResultBps         int64 `json:"resultBps"`
}

// ProductRow is the profitability of one product in the period, from the lines whose cost is known. There is no
// fixed-cost share here: that is per sale, not per product.
type ProductRow struct {
	ProductID         string `json:"productId"`
	Name              string `json:"name"`
	Units             int    `json:"units"`
	Lines             int    `json:"lines"`
	LinesKnown        int    `json:"linesKnown"`
	PriceCents        int64  `json:"priceCents"` // of the lines whose cost is known
	CostCents         int64  `json:"costCents"`
	CMVBps            int64  `json:"cmvBps"`
	ContributionCents int64  `json:"contributionCents"`
	ContributionBps   int64  `json:"contributionBps"`
}

// Overview is the profitability of a period, from what each order cost when it was confirmed.
type Overview struct {
	From   string         `json:"from"`
	To     string         `json:"to"`
	Policy costing.Policy `json:"policy"`
	Orders struct {
		Confirmed     int `json:"confirmed"`
		Complete      int `json:"complete"`
		Partial       int `json:"partial"`
		Unavailable   int `json:"unavailable"`
		WithoutRecord int `json:"withoutRecord"` // confirmed before costs were recorded
	} `json:"orders"`
	RevenueCents int64        `json:"revenueCents"` // every confirmed order, cost known or not
	Totals       *Totals      `json:"totals"`       // nil when no order has a complete cost
	Products     []ProductRow `json:"products"`
	Alerts       []string     `json:"alerts"`
	Truncated    bool         `json:"truncated"`
}

const overviewMaxOrders = 20000

type acc struct {
	row        ProductRow
	priceMicro int64 // price in micro-reais, to keep the cents exact
	costMicro  int64
	contrMicro int64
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

// OverviewOf reads the confirmed orders whose day falls between from and to (YYYY-MM-DD, inclusive).
func OverviewOf(ctx context.Context, tx pgx.Tx, from, to string, policy costing.Policy) (Overview, error) {
	out := Overview{From: from, To: to, Policy: policy, Products: []ProductRow{}, Alerts: []string{}}
	rows, err := tx.Query(ctx, `
		SELECT o.total_cents, c.state, c.price_cents, c.cost_micro, c.variable_bps, c.fixed_cents, c.detail
		FROM customer_order o
		LEFT JOIN order_cost_snapshot c ON c.tenant_id = o.tenant_id AND c.order_id = o.id
		WHERE o.status = 'CONFIRMADO' AND o.day BETWEEN $1::date AND $2::date
		ORDER BY o.day, o.created_at LIMIT $3`, from, to, overviewMaxOrders+1)
	if err != nil {
		return out, err
	}
	defer rows.Close()
	var t Totals
	var priceMicro, costMicro, varMicro, fixedCents int64
	products := map[string]*acc{}
	n := 0
	for rows.Next() {
		var total int64
		var state *string
		var price, vbps, fixed *int64
		var cost *int64
		var detail []byte
		if err := rows.Scan(&total, &state, &price, &cost, &vbps, &fixed, &detail); err != nil {
			return out, err
		}
		if n++; n > overviewMaxOrders {
			out.Truncated = true
			break
		}
		out.Orders.Confirmed++
		out.RevenueCents += total
		if state == nil {
			out.Orders.WithoutRecord++
			continue
		}
		switch *state {
		case costing.Complete:
			out.Orders.Complete++
		case costing.Partial:
			out.Orders.Partial++
		default:
			out.Orders.Unavailable++
		}
		if *state == costing.Complete && cost != nil {
			t.Orders++
			t.PriceCents += *price
			priceMicro += *price * costing.MicroPerCent
			costMicro += *cost
			varMicro += *price * *vbps
			fixedCents += *fixed
		}
		var d struct {
			Lines []OrderLine `json:"lines"`
		}
		if json.Unmarshal(detail, &d) != nil {
			continue
		}
		for _, l := range d.Lines {
			a := products[l.ProductID]
			if a == nil {
				a = &acc{row: ProductRow{ProductID: l.ProductID, Name: l.Name}}
				products[l.ProductID] = a
			}
			a.row.Lines++
			a.row.Units += l.Quantity
			if l.State == costing.Complete && l.CostMicro != nil && vbps != nil {
				a.row.LinesKnown++
				a.priceMicro += l.PriceCents * costing.MicroPerCent
				a.row.PriceCents += l.PriceCents
				a.costMicro += *l.CostMicro
				a.contrMicro += l.PriceCents*costing.MicroPerCent - *l.CostMicro - l.PriceCents**vbps
			}
		}
	}
	if err := rows.Err(); err != nil {
		return out, err
	}
	if t.Orders > 0 {
		t.CostCents = round(costMicro)
		t.VariableCents = round(varMicro)
		t.CMVBps = bps(costMicro, t.PriceCents)
		contribution := priceMicro - costMicro - varMicro
		t.ContributionCents = round(contribution)
		t.ContributionBps = bps(contribution, t.PriceCents)
		t.FixedCents = fixedCents
		result := contribution - fixedCents*costing.MicroPerCent
		t.ResultCents = round(result)
		t.ResultBps = bps(result, t.PriceCents)
		out.Totals = &t
		if policy.TargetCMVBps != nil && t.CMVBps > int64(*policy.TargetCMVBps) {
			out.Alerts = append(out.Alerts, "O CMV do período está acima da meta da loja.")
		}
		if policy.TargetMarBps != nil && t.ResultBps < int64(*policy.TargetMarBps) {
			out.Alerts = append(out.Alerts, "A margem do período está abaixo da meta da loja.")
		}
		if t.ResultCents < 0 {
			out.Alerts = append(out.Alerts, "No período, o resultado das vendas com custo completo ficou negativo.")
		}
	}
	for _, a := range products {
		a.row.CostCents = round(a.costMicro)
		a.row.CMVBps = bps(a.costMicro, a.row.PriceCents)
		a.row.ContributionCents = round(a.contrMicro)
		a.row.ContributionBps = bps(a.contrMicro, a.row.PriceCents)
		out.Products = append(out.Products, a.row)
	}
	sort.Slice(out.Products, func(i, j int) bool {
		if out.Products[i].PriceCents != out.Products[j].PriceCents {
			return out.Products[i].PriceCents > out.Products[j].PriceCents
		}
		return out.Products[i].Name < out.Products[j].Name
	})
	return out, nil
}
