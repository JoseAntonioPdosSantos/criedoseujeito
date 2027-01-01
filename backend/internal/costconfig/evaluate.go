// Package costconfig joins what the catalogue says a customer chose to what the sheets say it costs
// (decision 0034, delivery 3B). It reads the product and its selection, and never prices: the price
// engine (internal/product) is untouched and knows nothing of costs. Costs that are not known are never
// zero: the result is complete, partial or unavailable, and says what is missing.
package costconfig

import (
	"math/big"
	"slices"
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
	// CostMicro is in micro-reais, for one occurrence of the line: Units says how many occur.
	CostMicro *int64 `json:"costMicro"`
	Reason    string `json:"reason,omitempty"`
	// Basis is what the line is counted by: unit (each product), order (once), lot, or piece (the pieces of a
	// quantity divided among options). Units is how many times it counts and TotalMicro CostMicro times that.
	Basis      string `json:"basis"`
	Units      int    `json:"units"`
	TotalMicro *int64 `json:"totalMicro"`

	fixedMicro int64    // of one occurrence
	packaging  bool     // a packaging supply is in it
	loss       []string // supplies whose loss may be counted twice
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
	// FixedMicro is the part of TotalMicro that does not move with what is sold.
	FixedMicro int64 `json:"fixedMicro,omitempty"`
	// Warnings are things to review that do not make the cost unknown.
	Warnings []string `json:"warnings,omitempty"`
}

// Bases of a line.
const (
	PerProduct = "unit"
	PerOrder   = "order"
	PerLot     = "lot"
	PerPiece   = "piece"
)

// Version is the calculation that writes kept costs. Costs kept by version 1 carry the errors of the audit.
const Version = 2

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

	c := scope{t: t, quantity: ev.Quantity, weightG: r.WeightG, lot: soldByLot(t), varies: sizesVary(t), book: book}
	declared := book.Declaration(t.ID)

	// The base of the product: what goes in every sale besides the choices. It is needed whether or not the
	// menu charges for it; only a declaration takes it out.
	if sh, ok := book.Sheet(costing.TargetRef{ProductID: t.ID}); ok {
		ev.Lines = append(ev.Lines, c.base(sh))
	} else if declared.Base != "not_applicable" {
		ev.Lines = append(ev.Lines, Line{Code: "BASE", Label: t.Name, State: costing.Unavailable, Basis: PerProduct, Units: 1,
			Reason: "sem ficha da base do produto (ou diga que ele não tem custo de base)"})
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
			ev.Lines = append(ev.Lines, c.option(l, p, po, rule, hasRule))
		}
	}
	if l, ok := packagingLine(declared, ev.Lines); ok {
		ev.Lines = append(ev.Lines, l)
	}
	return finish(ev, c.lot)
}

// scope is what the incidence of every line depends on.
type scope struct {
	t        product.Type
	quantity int
	weightG  int
	lot      bool // sold as one configuration of many pieces
	varies   bool // the size changes what is spent
	book     *costing.Book
}

// soldByLot says the quantity counts pieces of one configuration, as the price engine reads it: the choices are
// made once and split choices already add up to the quantity.
func soldByLot(t product.Type) bool {
	return t.Lot != nil || slices.ContainsFunc(t.Attributes, func(a product.Attribute) bool { return a.Active && a.Interaction == product.Split })
}

// sizesVary says the product is offered in sizes that are not the same thing.
func sizesVary(t product.Type) bool {
	for _, a := range t.Attributes {
		if !a.Active || a.Interaction != product.Size {
			continue
		}
		seen := map[string]bool{}
		for _, o := range a.ActiveOptions() {
			seen[itoa(o.WeightG)+"/"+o.Column()+"/"+o.ID] = true
		}
		if len(seen) > 1 {
			return true
		}
	}
	return false
}

// spread sets how often a line counts from what its sheet says, or from how the product is sold.
func (c scope) spread(l Line, sh costing.Sheet, def string) Line {
	basis := sh.Incidence
	if basis == "" || basis == "kg" {
		basis = def
	}
	l.Basis, l.Units = basis, 1
	switch basis {
	case PerProduct:
		// of a configuration of many pieces, "each product" is each piece
		l.Units = c.quantity
	case PerLot:
		size := 0
		if c.t.Lot != nil {
			size = c.t.Lot.Size
		}
		if sh.PerUnits != nil {
			size = *sh.PerUnits
		}
		if size < 1 {
			return unknown(l, "informe quantas unidades cabem em um lote")
		}
		l.Units = (c.quantity + size - 1) / size
	}
	return l
}

func (c scope) base(sh costing.Sheet) Line {
	l := Line{Code: "BASE", Label: c.t.Name, State: sh.Result.State, CostMicro: sh.Result.TotalMicro, fixedMicro: sh.Result.FixedMicro,
		packaging: sh.Result.HasPackaging, loss: sh.Result.LossReview}
	def := PerProduct
	if c.lot {
		def = PerLot
		if c.t.Lot == nil {
			def = PerOrder
		}
	}
	perKg := c.t.BasePerKgCents != nil && *c.t.BasePerKgCents > 0
	byWeight := sh.OutputKind == costing.Mass && (sh.Incidence == "kg" || sh.Incidence == "" && perKg)
	if byWeight {
		switch {
		case c.weightG <= 0:
			return unknown(l, "falta o peso: escolha o tamanho")
		case sh.Result.UnitCostMicro == nil:
			return unknown(l, "a ficha está sem custo")
		}
		v, ok := costing.PortionCostMicro(*sh.Result.UnitCostMicro, int64(c.weightG)*1000, "g", 1, 1)
		if !ok {
			return unknown(l, "custo grande demais")
		}
		if total := sh.Result.TotalMicro; total != nil && *total > 0 {
			l.fixedMicro = new(big.Int).Quo(new(big.Int).Mul(big.NewInt(v), big.NewInt(sh.Result.FixedMicro)), big.NewInt(*total)).Int64()
		}
		l.CostMicro = &v
	}
	l = c.spread(l, sh, def)
	if !byWeight && sh.Incidence == "" && def == PerProduct && c.varies && l.State == costing.Complete {
		l.State, l.Reason = costing.Partial, "o produto tem tamanhos: diga se o custo da base muda com o tamanho"
	}
	return withReason(l, sh)
}

// packagingLine is the pending of a product whose packaging is neither in a composition nor declared.
func packagingLine(d costing.Declaration, lines []Line) (Line, bool) {
	if d.Packaging == "not_applicable" || d.Packaging == "included" || slices.ContainsFunc(lines, func(l Line) bool { return l.packaging }) {
		return Line{}, false
	}
	reason := "diga se este produto usa embalagem"
	if d.Packaging == "required" {
		reason = "falta a embalagem na composição"
	}
	return Line{Code: "PACKAGING", Label: "Embalagem", State: costing.Unavailable, Basis: PerProduct, Units: 1, Reason: reason}, true
}

// option costs one chosen option and says how often it counts.
func (c scope) option(l Line, p product.Pick, po product.PickedOption, rule costing.Consumption, hasRule bool) Line {
	ref := costing.TargetRef{ProductID: c.t.ID, AttrID: p.Attr, OptionID: po.ID}
	if po.Charge == product.BySize && len(po.Parts) > 0 {
		ref.Column = po.Parts[0].Column
	}
	sh, ok := c.book.Sheet(ref)
	l = option1(l, c.t, p, po, rule, hasRule, c.book)
	l.Basis, l.Units = PerProduct, c.quantity
	if ok {
		l.fixedMicro, l.packaging, l.loss = share(l.CostMicro, sh), sh.Result.HasPackaging, sh.Result.LossReview
	}
	switch {
	case p.Interaction == product.Split:
		l.Basis, l.Units = PerPiece, 1
		return l
	case c.lot:
		l.Basis, l.Units = PerOrder, 1
	}
	if ok && sh.Incidence != "" && sh.Incidence != "kg" {
		l = c.spread(l, sh, sh.Incidence)
	}
	// Without a rule nor an incidence, the same sheet would go into every size: that has to be said, not assumed.
	counted := po.Charge == product.PerUnit || po.Charge == product.BySize || p.Interaction == product.Size
	if c.varies && !c.lot && !hasRule && !counted && sh.Incidence == "" && l.State == costing.Complete {
		l.State, l.Reason = costing.Partial, "o produto tem tamanhos: diga se o consumo muda com o tamanho"
	}
	return l
}

// share is the fixed part of a line's cost, in proportion to the sheet's.
func share(cost *int64, sh costing.Sheet) int64 {
	if cost == nil || sh.Result.TotalMicro == nil || *sh.Result.TotalMicro <= 0 || sh.Result.FixedMicro <= 0 {
		return 0
	}
	n := new(big.Int).Mul(big.NewInt(*cost), big.NewInt(sh.Result.FixedMicro))
	return n.Quo(n, big.NewInt(*sh.Result.TotalMicro)).Int64()
}

func itoa(n int) string { return big.NewInt(int64(n)).String() }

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
func finish(ev Evaluation, lot bool) Evaluation {
	sum, fixed, knownN, complete := new(big.Int), new(big.Int), 0, true
	for i := range ev.Lines {
		l := &ev.Lines[i]
		if l.CostMicro != nil {
			n := big.NewInt(int64(l.Units))
			total := new(big.Int).Mul(big.NewInt(*l.CostMicro), n)
			if total.IsInt64() {
				v := total.Int64()
				l.TotalMicro = &v
				sum.Add(sum, total)
				fixed.Add(fixed, new(big.Int).Mul(big.NewInt(l.fixedMicro), n))
				knownN++
			} else {
				*l = unknown(*l, "custo grande demais")
			}
		}
		if l.State != costing.Complete {
			complete = false
		}
		for _, name := range l.loss {
			w := name + ": o rendimento e o fator de correção podem contar a mesma perda duas vezes; revise a ficha"
			if !slices.Contains(ev.Warnings, w) {
				ev.Warnings = append(ev.Warnings, w)
			}
		}
	}
	if knownN == 0 || !sum.IsInt64() {
		ev.State = costing.Unavailable
		return ev
	}
	total := sum.Int64()
	ev.TotalMicro, ev.FixedMicro = &total, fixed.Int64()
	// One product: of a configuration of many pieces it is the whole configuration, as the price engine charges it.
	unit := total
	if !lot && ev.Quantity > 1 {
		unit = (total + int64(ev.Quantity)/2) / int64(ev.Quantity)
	}
	ev.UnitMicro = &unit
	ev.State = costing.Partial
	if complete && len(ev.Missing) == 0 {
		ev.State = costing.Complete
	}
	return ev
}
