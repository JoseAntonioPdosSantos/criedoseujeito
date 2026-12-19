// Package costconfig joins what the catalogue says a customer chose to what the sheets say it costs
// (decision 0034, delivery 3B). It reads the product and its selection, and never prices: the price
// engine (internal/product) is untouched and knows nothing of costs. Costs that are not known are never
// zero: the result is complete, partial or unavailable, and says what is missing.
package costconfig

import (
	"math/big"
	"strings"

	"criedoseujeito/api/internal/costing"
	"criedoseujeito/api/internal/product"
)

// Line is what one part of the configuration costs. CostMicro is nil when it is not known.
type Line struct {
	Code     string `json:"code"`
	Label    string `json:"label"`
	AttrID   string `json:"attrId,omitempty"`
	OptionID string `json:"optionId,omitempty"`
	Tier     int    `json:"tier"`
	State    string `json:"state"`
	// CostMicro is in micro-reais, for one product.
	CostMicro *int64 `json:"costMicro"`
	Reason    string `json:"reason,omitempty"`
}

// Evaluation is the cost of one configuration of one product.
type Evaluation struct {
	State      string   `json:"state"`
	UnitMicro  *int64   `json:"unitMicro"` // one product; with state partial, only what is known
	Quantity   int      `json:"quantity"`
	TotalMicro *int64   `json:"totalMicro"`
	WeightG    int      `json:"weightG"`
	Lines      []Line   `json:"lines"`
	Missing    []string `json:"missing"` // what the customer still has to answer
	Error      string   `json:"error,omitempty"`
}

func known(micro int64, state string) (*int64, string) { return &micro, state }

// Evaluate costs sel, a configuration of t, from the shop's sheets and consumption rules (by attribute).
func Evaluate(t product.Type, sel product.Selection, book *costing.Book, rules map[string]costing.Consumption) Evaluation {
	ev := Evaluation{State: costing.Unavailable, Lines: []Line{}, Missing: []string{}, Quantity: sel.Quantity}
	r, err := product.Resolve(t, sel)
	if err != nil {
		ev.Error = err.Error()
		return ev
	}
	ev.Quantity, ev.WeightG, ev.Missing = r.Units, r.WeightG, r.Missing

	// The base of the product: its sheet if there is one; if the product charges a base and has none, that is unknown.
	baseRef := costing.TargetRef{ProductID: t.ID}
	if sh, ok := book.Sheet(baseRef); ok {
		l := Line{Code: "BASE", Label: t.Name, State: sh.Result.State, CostMicro: sh.Result.TotalMicro}
		if t.BasePerKgCents != nil && *t.BasePerKgCents > 0 && sh.OutputKind == costing.Mass {
			switch {
			case r.WeightG <= 0:
				l.State, l.CostMicro, l.Reason = costing.Unavailable, nil, "falta o peso: escolha o tamanho"
			case sh.Result.UnitCostMicro == nil:
				l.State, l.CostMicro = costing.Unavailable, nil
			default:
				c, ok := costing.PortionCostMicro(*sh.Result.UnitCostMicro, int64(r.WeightG)*1000, "g", 1, 1)
				if !ok {
					l.State, l.CostMicro = costing.Unavailable, nil
				} else {
					l.CostMicro = &c
				}
			}
		}
		ev.Lines = append(ev.Lines, withReason(l, sh))
	} else if baseCharged(t) {
		ev.Lines = append(ev.Lines, Line{Code: "BASE", Label: t.Name, State: costing.Unavailable, Reason: "sem ficha da base do produto"})
	}

	for _, p := range r.Picks {
		attr, _ := attribute(t, p.Attr)
		rule, hasRule := rules[p.Attr]
		for _, po := range p.Options {
			opt, _ := option(attr, po.ID)
			l := Line{Code: strings.ToUpper(strings.ReplaceAll(p.Attr, "-", "_")), Label: attr.Name + ": " + opt.Name, AttrID: p.Attr, OptionID: po.ID, Tier: p.Tier}
			if p.Repeats && r.Tiers > 1 {
				l.Label += " (andar " + itoa(p.Tier+1) + ")"
			}
			// The size says the weight and the price column; it costs something only if the shop gave it a sheet.
			if p.Interaction == product.Size {
				if _, ok := book.Sheet(costing.TargetRef{ProductID: t.ID, AttrID: p.Attr, OptionID: po.ID}); !ok {
					continue
				}
			}
			ev.Lines = append(ev.Lines, option1(l, t, p, po, rule, hasRule, book))
		}
	}
	return finish(ev)
}

func itoa(n int) string { return big.NewInt(int64(n)).String() }

func baseCharged(t product.Type) bool {
	return (t.BaseCents != nil && *t.BaseCents > 0) || (t.BasePerKgCents != nil && *t.BasePerKgCents > 0)
}

func withReason(l Line, sh costing.Sheet) Line {
	if l.Reason == "" && l.State != costing.Complete {
		l.Reason = "a ficha está " + map[string]string{costing.Partial: "incompleta", costing.Unavailable: "sem custo"}[l.State]
	}
	return l
}

func attribute(t product.Type, id string) (product.Attribute, bool) {
	for _, a := range t.Attributes {
		if a.ID == id {
			return a, true
		}
	}
	return product.Attribute{}, false
}

func option(a product.Attribute, id string) (product.Option, bool) {
	for _, o := range a.Options {
		if o.ID == id {
			return o, true
		}
	}
	return product.Option{}, false
}

func unknown(l Line, reason string) Line {
	l.State, l.CostMicro, l.Reason = costing.Unavailable, nil, reason
	return l
}

// option1 costs one chosen option.
func option1(l Line, t product.Type, p product.Pick, po product.PickedOption, rule costing.Consumption, hasRule bool, book *costing.Book) Line {
	ref := costing.TargetRef{ProductID: t.ID, AttrID: p.Attr, OptionID: po.ID}
	mult := int64(1)
	if po.Charge == product.PerUnit || p.Interaction == product.Split {
		mult = int64(po.Quantity)
	}

	// An option priced by size has a sheet for each size column; each part costs its sheet, whole.
	if po.Charge == product.BySize {
		if len(po.Parts) == 0 {
			return unknown(l, "escolha o tamanho")
		}
		sum, state := new(big.Int), costing.Complete
		for _, part := range po.Parts {
			ref.Column = part.Column
			sh, ok := book.Sheet(ref)
			if !ok || sh.Result.TotalMicro == nil {
				return unknown(l, "falta a ficha do tamanho")
			}
			sum.Add(sum, big.NewInt(*sh.Result.TotalMicro))
			if sh.Result.State != costing.Complete {
				state = costing.Partial
			}
		}
		if !sum.IsInt64() {
			return unknown(l, "custo grande demais")
		}
		c, s := known(sum.Int64(), state)
		l.CostMicro, l.State = c, s
		if state != costing.Complete {
			l.Reason = "alguma ficha está incompleta"
		}
		return l
	}

	sh, ok := book.Sheet(ref)
	if !ok {
		return unknown(l, "sem ficha")
	}
	if sh.Result.TotalMicro == nil {
		return unknown(l, "a ficha está sem custo")
	}
	incomplete := func(l Line, c int64) Line {
		l.CostMicro, l.State = &c, sh.Result.State
		if sh.Result.State != costing.Complete {
			l.Reason = "a ficha está incompleta"
		}
		return l
	}

	// Without a rule the whole sheet goes in, once (times the pieces when the option is counted)...
	if !hasRule || rule.Basis == costing.BasisSheet {
		if po.Charge == product.PerKg && !hasRule {
			return unknown(l, "defina quanto deste atributo vai em cada produto")
		}
		return incomplete(l, *sh.Result.TotalMicro*mult)
	}

	// ...with one, the sheet's cost per unit times the share of the attribute's amount this option takes.
	if sh.Result.UnitCostMicro == nil {
		return unknown(l, "a ficha está sem custo")
	}
	var qtyMilli, num, den int64 = 0, 1, 1
	var unit string
	n := int64(len(p.Options))
	switch rule.Strategy {
	case costing.StrategyFixed:
		part, ok := rule.Parts[po.ID]
		if !ok || part.QtyMilli < 1 {
			return unknown(l, "falta a quantidade fixa desta opção")
		}
		qtyMilli, unit = part.QtyMilli, part.Unit
	case costing.StrategyEqual:
		qtyMilli, unit, den = rule.AmountMilli, rule.Unit, n
	case costing.StrategyIntegral:
		qtyMilli, unit = rule.AmountMilli, rule.Unit
	case costing.StrategyProportional:
		var sum int64
		for _, other := range p.Options {
			s := rule.Parts[other.ID].ShareBps
			if s < 1 {
				name := other.ID
				if a, ok := attribute(t, p.Attr); ok {
					if o, ok := option(a, other.ID); ok {
						name = o.Name
					}
				}
				return unknown(l, "falta a cota de "+name)
			}
			sum += int64(s)
		}
		qtyMilli, unit, num, den = rule.AmountMilli, rule.Unit, int64(rule.Parts[po.ID].ShareBps), sum
	default:
		return unknown(l, "consumo inválido")
	}
	switch rule.Basis {
	case costing.BasisKg:
		if p.WeightG <= 0 {
			return unknown(l, "falta o peso: escolha o tamanho")
		}
		num, den = num*int64(p.WeightG), den*1000
	case costing.BasisOptionQty:
		num *= int64(po.Quantity)
	}
	if k, ok := costing.KindOfUnit(unit); !ok || k != sh.OutputKind {
		return unknown(l, "a unidade do consumo não combina com a da ficha")
	}
	c, ok := costing.PortionCostMicro(*sh.Result.UnitCostMicro, qtyMilli, unit, num, den)
	if !ok {
		return unknown(l, "custo grande demais")
	}
	return incomplete(l, c)
}

// finish adds the lines up and says how much of the cost is known.
func finish(ev Evaluation) Evaluation {
	sum, knownN, complete := new(big.Int), 0, true
	for _, l := range ev.Lines {
		if l.CostMicro != nil {
			sum.Add(sum, big.NewInt(*l.CostMicro))
			knownN++
		}
		if l.State != costing.Complete {
			complete = false
		}
	}
	if knownN == 0 || !sum.IsInt64() {
		ev.State = costing.Unavailable
		return ev
	}
	u := sum.Int64()
	ev.UnitMicro = &u
	total := new(big.Int).Mul(sum, big.NewInt(int64(ev.Quantity)))
	if total.IsInt64() {
		t := total.Int64()
		ev.TotalMicro = &t
	}
	ev.State = costing.Partial
	if complete && len(ev.Missing) == 0 {
		ev.State = costing.Complete
	}
	return ev
}
