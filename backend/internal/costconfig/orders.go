package costconfig

import (
	"context"
	"encoding/json"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/catalog"
	"criedoseujeito/api/internal/costing"
)

const overviewMaxOrders = 20000

// Sale is a confirmed order of a period as every report reads it: the overview, the closing and the exports use
// this one reading, so that they agree to the cent on the same period.
type Sale struct {
	ID, Day string
	// Upcoming: the delivery date has not come yet.
	Upcoming bool
	// ValueKnown is false while an order with items without a price has no settled value: it is no revenue yet.
	ValueKnown    bool
	ProductsCents int64 // settled or quoted value of the products, without delivery
	DeliveryCents int64
	// State of the kept cost: complete, partial, unavailable, "" without record, or Unreconciled.
	State       string
	CostMicro   int64 // with adjustments
	VariableBps int64
	FixedCents  int64
	FixedDirect int64 // micro-reais of the cost that does not vary with sales
	Adjusted    bool
	Lines       []OrderLine
}

// Unreconciled is a cost kept by the first calculation for a product it got wrong, with no correction since.
const Unreconciled = "unreconciled"

// Sales reads the confirmed orders whose delivery day falls between from and to (YYYY-MM-DD, inclusive), adjustments
// applied. today is the shop's date. truncated says there were more than the limit.
func Sales(ctx context.Context, tx pgx.Tx, from, to, today string) (out []Sale, truncated bool, err error) {
	draft, err := catalog.Draft(ctx, tx)
	if err != nil {
		return nil, false, err
	}
	rules, err := costing.Consumptions(ctx, tx)
	if err != nil {
		return nil, false, err
	}
	doubt := map[string]bool{}
	for _, t := range draft.Document.ProductTypes {
		doubt[t.ID] = UnreliableV1(t, rules[t.ID]) != ""
	}
	rows, err := tx.Query(ctx, `
		SELECT o.id::text, o.day::text, o.day > $4::date, o.partial, o.total_cents,
		  (SELECT sum((e->>'totalCents')::bigint) FROM jsonb_array_elements(CASE WHEN jsonb_typeof(o.snapshot->'extras') = 'array' THEN o.snapshot->'extras' ELSE '[]' END) e)::bigint,
		  g.products_cents, g.delivery_cents,
		  c.state, c.price_cents, c.delivery_cents, c.cost_micro, c.variable_bps, c.fixed_cents, c.fixed_direct_micro, c.calc_version, c.detail,
		  a.revenue, a.cost, a.n, a.corrected
		FROM customer_order o
		LEFT JOIN order_cost_snapshot c ON c.tenant_id = o.tenant_id AND c.order_id = o.id
		LEFT JOIN order_agreement g ON g.tenant_id = o.tenant_id AND g.order_id = o.id
		LEFT JOIN LATERAL (
		  SELECT sum(x.revenue_cents)::bigint AS revenue, sum(x.cost_micro)::bigint AS cost, count(*)::int AS n,
		    bool_or(x.kind = 'cost_correction') AS corrected
		  FROM order_adjustment x WHERE x.tenant_id = o.tenant_id AND x.order_id = o.id AND x.kind <> 'reversal'
		    AND NOT EXISTS (SELECT 1 FROM order_adjustment r WHERE r.tenant_id = x.tenant_id AND r.reverses = x.id)) a ON true
		WHERE o.status = 'CONFIRMADO' AND o.day BETWEEN $1::date AND $2::date
		ORDER BY o.day, o.created_at LIMIT $3`, from, to, overviewMaxOrders+1, today)
	if err != nil {
		return nil, false, err
	}
	defer rows.Close()
	for rows.Next() {
		var s Sale
		var partial bool
		var total int64
		var extras, agreed, agreedDelivery, price, delivery, cost, vbps, fixed, fixedDirect, adjRevenue, adjCost *int64
		var state *string
		var version, n *int
		var corrected *bool
		var detail []byte
		if err := rows.Scan(&s.ID, &s.Day, &s.Upcoming, &partial, &total, &extras, &agreed, &agreedDelivery,
			&state, &price, &delivery, &cost, &vbps, &fixed, &fixedDirect, &version, &detail,
			&adjRevenue, &adjCost, &n, &corrected); err != nil {
			return nil, false, err
		}
		if len(out) == overviewMaxOrders {
			truncated = true
			break
		}
		s.ValueKnown = !partial || agreed != nil
		switch {
		case agreed != nil:
			s.ProductsCents, s.DeliveryCents = *agreed, *agreedDelivery
		case price != nil:
			s.ProductsCents, s.DeliveryCents = *price, *delivery
		case extras != nil:
			s.ProductsCents, s.DeliveryCents = *extras, max(total-*extras, 0)
		default:
			s.ProductsCents = total
		}
		if state != nil {
			s.State = *state
			s.VariableBps, s.FixedCents, s.FixedDirect = *vbps, *fixed, *fixedDirect
			if cost != nil {
				s.CostMicro = *cost
			}
			var d struct {
				Lines []OrderLine `json:"lines"`
			}
			if json.Unmarshal(detail, &d) == nil {
				s.Lines = d.Lines
			}
			if *version < Version {
				for i := range s.Lines {
					if wrong, known := doubt[s.Lines[i].ProductID]; wrong || !known {
						s.Lines[i].State, s.Lines[i].Reason = Unreconciled, "custo antigo não reconciliado"
						s.State = Unreconciled
					}
				}
			}
		}
		if n != nil && *n > 0 {
			s.Adjusted = true
			s.ProductsCents += *adjRevenue
			s.CostMicro += *adjCost
			// A correction with evidence makes an old record usable again at the order's level.
			if corrected != nil && *corrected && s.State == Unreconciled {
				s.State = costing.Complete
			}
		}
		out = append(out, s)
	}
	return out, truncated, rows.Err()
}

// Costed says the sale has a value and a whole cost: only these have a margin.
func (s Sale) Costed() bool { return s.ValueKnown && s.State == costing.Complete }
