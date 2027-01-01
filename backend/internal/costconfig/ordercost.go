package costconfig

import (
	"slices"

	"criedoseujeito/api/internal/costing"
	"criedoseujeito/api/internal/product"
)

// What an order cost, worked out once when the shop confirms it (decision 0034, delivery 5). The cost comes from the
// sheets and consumption rules of that moment, applied to the configuration the customer chose in the catalogue
// version the order was priced against. Nothing here touches the price engine.

// LineInput is one product line of an order: what was configured and what the engine charged for it.
type LineInput struct {
	ProductID  string
	Config     product.Selection
	TotalCents int64
	// Unpriced: the value settled for the order cannot be told apart for this line.
	Unpriced bool
}

// OrderLine is the cost of one product line. CostMicro is nil when it is not known; with state partial it is only
// what is known, and the line is left out of every margin.
type OrderLine struct {
	ProductID  string `json:"productId"`
	Name       string `json:"name"`
	Quantity   int    `json:"quantity"`
	PriceCents int64  `json:"priceCents"`
	State      string `json:"state"`
	CostMicro  *int64 `json:"costMicro"`
	Reason     string `json:"reason,omitempty"`
	FixedMicro int64  `json:"fixedMicro,omitempty"`
	Unpriced   bool   `json:"unpriced,omitempty"`
}

// OrderCost is the cost of a whole order. PriceCents is the products only: the delivery fee is kept apart because
// its cost is not modelled and must not look like a margin.
type OrderCost struct {
	State         string      `json:"state"`
	PriceCents    int64       `json:"priceCents"`
	DeliveryCents int64       `json:"deliveryCents"`
	CostMicro     *int64      `json:"costMicro"`
	Lines         []OrderLine `json:"lines"`
	Note          string      `json:"note,omitempty"`
	FixedMicro    int64       `json:"fixedMicro,omitempty"`
}

// Unrecorded is the cost of an order whose cost cannot be worked out.
func Unrecorded(price, delivery int64, note string) OrderCost {
	return OrderCost{State: costing.Unavailable, PriceCents: price, DeliveryCents: delivery, Lines: []OrderLine{}, Note: note}
}

// CostOrder costs each line against the catalogue version's products. The order is complete only when every line
// is; a known cost is never invented for a part that is not.
func CostOrder(types []product.Type, lines []LineInput, deliveryCents int64, book *costing.Book, rules map[string]map[string]costing.Consumption) OrderCost {
	out := OrderCost{State: costing.Complete, DeliveryCents: deliveryCents, Lines: []OrderLine{}}
	if len(lines) == 0 {
		return Unrecorded(0, deliveryCents, "O pedido não guardou a configuração dos produtos")
	}
	var sum int64
	anyKnown := false
	for _, in := range lines {
		l := OrderLine{ProductID: in.ProductID, PriceCents: in.TotalCents, Unpriced: in.Unpriced, Quantity: max(in.Config.Quantity, 1), State: costing.Unavailable}
		out.PriceCents += in.TotalCents
		i := slices.IndexFunc(types, func(t product.Type) bool { return t.ID == in.ProductID })
		if i < 0 {
			l.Reason = "o produto não existe mais nesta versão do cardápio"
		} else {
			l.Name = types[i].Name
			if offered, ok := product.Offer(types[i]); !ok {
				l.Reason = "o produto não estava à venda"
			} else {
				ev := Evaluate(offered, in.Config, book, rules[in.ProductID])
				l.State, l.CostMicro, l.Reason = ev.State, ev.TotalMicro, ev.Error
				l.FixedMicro = ev.FixedMicro
				out.FixedMicro += ev.FixedMicro
				if l.Quantity < ev.Quantity {
					l.Quantity = ev.Quantity
				}
				if l.CostMicro == nil {
					l.State = costing.Unavailable
				}
			}
		}
		if l.CostMicro != nil {
			sum += *l.CostMicro
			anyKnown = true
		}
		if l.State != costing.Complete {
			out.State = costing.Partial
		}
		out.Lines = append(out.Lines, l)
	}
	switch {
	case !anyKnown:
		out.State, out.CostMicro = costing.Unavailable, nil
	default:
		out.CostMicro = &sum
	}
	return out
}
