package product

import (
	"slices"
	"strconv"
	"strings"
)

// Line is one entry of the price. AmountCents is absent when the confectioner
// still has to set it.
type Line struct {
	Code        string `json:"code"`
	Label       string `json:"label"`
	Charge      string `json:"charge"`
	UnitCents   int64  `json:"unitCents"`
	WeightG     int    `json:"weightG,omitempty"`
	Quantity    int    `json:"quantity,omitempty"`
	AmountCents *int64 `json:"amountCents"`
}

// Allergens of the product. Unknown means something edible was not reviewed, so
// the lists are incomplete.
type Allergens struct {
	Contains   []string `json:"contains"`
	MayContain []string `json:"mayContain"`
	Unknown    bool     `json:"unknown"`
}

// Result is an estimate for one configuration of one product.
type Result struct {
	EngineVersion string    `json:"engineVersion"`
	Currency      string    `json:"currency"`
	Lines         []Line    `json:"lines"`
	UnitCents     int64     `json:"unitCents"` // one product
	Quantity      int       `json:"quantity"`
	TotalCents    int64     `json:"totalCents"` // UnitCents times Quantity
	Partial       bool      `json:"partial"`    // some line has no value yet
	Complete      bool      `json:"complete"`
	Missing       []string  `json:"missing"`
	WeightG       int       `json:"weightG"`
	LeadDays      int       `json:"leadDays"`
	Points        int       `json:"points"`
	Allergens     Allergens `json:"allergens"`
	Terms         Terms     `json:"terms"`
}

// Terms is the price model the customer has to accept: a closed price, or an
// estimate with the range the weighing may move it to.
type Terms struct {
	Mode         string `json:"mode"` // "fixed_price" or "by_weight"
	ToleranceBps int    `json:"toleranceBps"`
	MinWeightG   int    `json:"minWeightG"`
	MaxWeightG   int    `json:"maxWeightG"`
	FloorCents   int64  `json:"floorCents"`
	CeilingCents int64  `json:"ceilingCents"`
}

// Compute prices a selection. Missing answers leave the result incomplete, so
// the price can follow the customer while the product is being built; answers
// that do not exist, are not offered or break a rule are errors. allergenOrder is
// the platform's list of allergens, which fixes the order they are reported in.
func Compute(t Type, sel Selection, allergenOrder []string) (Result, error) {
	r := Result{EngineVersion: EngineVersion, Currency: "BRL", Lines: []Line{}, Missing: []string{}, Quantity: sel.Quantity}
	s, err := open(t, sel)
	if err != nil {
		return r, err
	}
	r.Missing = s.missing()
	r.LeadDays = t.LeadDays

	// Weight of each tier comes from its size answer; a size that does not
	// repeat is the weight of the whole product, shared evenly.
	weights := make([]int, s.tiers)
	tierRule, _ := t.fee(s.tiers)
	haveSize, sizeRepeats := false, false
	// The size chosen says which column of the price tables applies.
	var whole *Option
	tierSize := make([]*Option, s.tiers)
	for _, attr := range s.order {
		if attr.Interaction != Size || !s.shown(attr, 0) {
			continue
		}
		for tier := range weights {
			ids := s.chosenIDs(attr, tier)
			if len(ids) == 0 {
				continue
			}
			haveSize = true
			o, _ := attr.option(ids[0])
			if attr.Repeat == RepeatTier {
				tierSize[tier] = &o
				sizeRepeats = true
				weights[tier] += o.WeightG
			} else if tier == 0 {
				whole = &o
				for i, w := range tierRule.split(o.WeightG, s.tiers) {
					weights[i] += w
				}
			}
		}
	}
	total := 0
	for _, w := range weights {
		total += w
	}
	r.WeightG = total
	if total > 0 && total < tierRule.MinG {
		return r, invalid("tiers", "para %d andares o mínimo é %s", s.tiers, kilos(tierRule.MinG))
	}

	needSize := false
	multiplier := int64(sel.Quantity)
	if t.Lot == nil {
		r.Points += t.Points
	}
	if t.Lot != nil {
		// Sold by the lot: the base is the price of Size units, paid in proportion.
		multiplier = 1
		lots := (sel.Quantity + t.Lot.Size - 1) / t.Lot.Size
		r.Points += t.Points * lots
		if t.BaseCents != nil {
			amount := divRound(*t.BaseCents*int64(sel.Quantity), int64(t.Lot.Size))
			r.Lines = append(r.Lines, Line{Code: "BASE", Label: t.Name + ": " + strconv.Itoa(sel.Quantity), Charge: Fixed, UnitCents: amount, AmountCents: &amount})
		}
	}
	if n := len(t.WeightBands); n > 0 && total > 0 {
		band := t.WeightBands[n-1]
		for _, b := range t.WeightBands {
			if total <= b.UpToG {
				band = b
				break
			}
		}
		r.LeadDays += band.LeadDays
		r.Points += band.Points
	}
	if t.PriceOnRequest {
		r.Lines = append(r.Lines, Line{Code: "ON_REQUEST", Label: "Valor combinado com a confeiteira", Charge: OnRequest})
		r.Partial = true
	}
	for _, f := range t.TierFees {
		if f.Tiers != s.tiers {
			continue
		}
		r.LeadDays += f.ExtraLeadDays
		r.Points += f.ExtraPoints
		switch {
		case f.Cents == nil:
			r.Lines = append(r.Lines, Line{Code: "ASSEMBLY", Label: "Montagem", Charge: OnRequest})
			r.Partial = true
		case *f.Cents > 0:
			fixed(&r, "ASSEMBLY", "Montagem", *f.Cents)
		}
	}
	if t.BaseCents != nil && *t.BaseCents > 0 && t.Lot == nil {
		fixed(&r, "BASE", t.Name, *t.BaseCents)
	}
	if t.BasePerKgCents != nil && *t.BasePerKgCents > 0 {
		switch {
		case sizeRepeats || (haveSize && len(tierRule.SplitBps) == s.tiers): // each tier is its own line, rounded on its own
			for tier, w := range weights {
				if w > 0 {
					perKg(&r, "BASE", t.Name+tierSuffix(tier, s.tiers), *t.BasePerKgCents, w)
				}
			}
		case haveSize:
			perKg(&r, "BASE", t.Name, *t.BasePerKgCents, total)
		default:
			needSize = true
		}
	}

	var used []Option
	for _, attr := range s.order {
		n := 1
		if attr.Repeat == RepeatTier {
			n = s.tiers
		}
		for tier := 0; tier < n; tier++ {
			a, ok := s.answer(attr.ID, tier)
			if !ok {
				continue
			}
			grams, prefix := total, ""
			if attr.Repeat == RepeatTier {
				grams = weights[tier]
				prefix = tierSuffix(tier, s.tiers)
			}
			// Where each option's lines start, to keep only the dearest when asked.
			first := len(r.Lines)
			var spans [][2]int
			for _, c := range a.Options {
				spans = append(spans, [2]int{len(r.Lines), 0})
				o, _ := attr.option(c.ID)
				used = append(used, o)
				r.LeadDays = max(r.LeadDays, o.LeadDays)
				r.Points += o.ExtraPoints
				if attr.Interaction == Split {
					continue // the lot pays for it
				}
				label := attr.Name + prefix + ": " + o.Name
				if o.Charge == BySize {
					parts, err := sizeParts(attr, tier, s.tiers, whole, tierSize, weights, total)
					if err != nil {
						return r, err
					}
					if len(parts) == 0 {
						needSize = true
					}
					for _, p := range parts {
						cell, ok := o.Prices[p.size.Column()]
						text := label + p.suffix
						switch {
						case ok && cell.Off:
							return r, invalid(attr.ID, "%s não é feito no tamanho %s", o.Name, p.size.Name)
						case ok && cell.OnRequest:
							r.Lines = append(r.Lines, Line{Code: code(attr.ID), Label: text, Charge: OnRequest})
							r.Partial = true
						case !ok || cell.Cents == nil:
							return r, invalid(attr.ID, "opção sem preço")
						case *cell.Cents == 0:
						case !p.size.ByWeight:
							fixed(&r, code(attr.ID), text, *cell.Cents)
						case p.grams > 0:
							perKg(&r, code(attr.ID), text, *cell.Cents, p.grams)
						default:
							needSize = true
						}
					}
					continue
				}
				if o.Charge == OnRequest {
					r.Lines = append(r.Lines, Line{Code: code(attr.ID), Label: label, Charge: OnRequest})
					r.Partial = true
					continue
				}
				if o.PriceCents == nil {
					return r, invalid(attr.ID, "opção sem preço")
				}
				price := *o.PriceCents
				switch o.Charge {
				case Fixed:
					if price > 0 {
						fixed(&r, code(attr.ID), label, price)
					}
				case PerKg:
					switch {
					case price == 0:
					case grams > 0:
						perKg(&r, code(attr.ID), label, price, grams)
					default:
						needSize = true
					}
				case PerUnit:
					if amount := price * int64(max(0, c.Quantity-o.Included)); amount > 0 {
						r.Lines = append(r.Lines, Line{Code: code(attr.ID), Label: label, Charge: PerUnit, UnitCents: price, Quantity: c.Quantity, AmountCents: &amount})
					}
				default:
					return r, invalid(attr.ID, "opção sem preço")
				}
			}
			if attr.PriceRule == Highest {
				for i := range spans {
					spans[i][1] = len(r.Lines)
					if i+1 < len(spans) {
						spans[i][1] = spans[i+1][0]
					}
				}
				r.Lines = append(r.Lines[:first:first], dearest(r.Lines, spans)...)
			}
		}
	}
	if needSize && !slices.ContainsFunc(r.Missing, func(m string) bool { return strings.EqualFold(m, "tamanho") }) {
		switch {
		case !hasAnswerFor(s, Size):
			r.Missing = append(r.Missing, "tamanho")
		case len(r.Missing) == 0:
			// Never leave a charge out in silence.
			return r, invalid("tamanho", "este tamanho não tem o peso que o preço por quilo pede")
		}
	}
	for _, l := range r.Lines {
		if l.AmountCents != nil {
			r.UnitCents += *l.AmountCents
		}
	}
	r.TotalCents = r.UnitCents * multiplier
	// What the agenda counts: the points the shop gave it, or else one a unit
	// (one a lot for what is sold by the lot).
	if r.Points == 0 {
		r.Points = 1
		if t.Lot != nil {
			r.Points = (sel.Quantity + t.Lot.Size - 1) / t.Lot.Size
		}
	}
	if t.Lot == nil {
		r.Points *= sel.Quantity // the agenda counts every product ordered
	}
	r.Terms = termsOf(t.Weighing, r)
	r.Complete = len(r.Missing) == 0
	r.Allergens = allergens(used, allergenOrder)
	return r, nil
}

// sizePart is one size a price table is read for.
type sizePart struct {
	size   *Option
	grams  int
	suffix string
}

// sizeParts says which sizes price an option of attr. An answer for one tier
// uses that tier's size; one for the whole product uses the product's size, or
// each tier's when every tier has its own. None yet means the size is missing.
func sizeParts(attr Attribute, tier, tiers int, whole *Option, tierSize []*Option, weights []int, total int) ([]sizePart, error) {
	if attr.Repeat == RepeatTier {
		switch {
		case tierSize[tier] != nil:
			return []sizePart{{tierSize[tier], weights[tier], ""}}, nil
		case whole == nil:
			return nil, nil
		case tiers > 1 && !whole.ByWeight:
			// A price for the whole product cannot be charged once per tier.
			return nil, invalid(attr.ID, "com mais de um andar, escolha o tamanho por quilo")
		}
		return []sizePart{{whole, weights[tier], ""}}, nil
	}
	if whole != nil {
		return []sizePart{{whole, total, ""}}, nil
	}
	out := []sizePart{}
	for i, size := range tierSize {
		if size != nil {
			out = append(out, sizePart{size, weights[i], tierSuffix(i, tiers)})
		}
	}
	return out, nil
}

// dearest keeps, of the options of one answer, only the lines of the one that
// costs most (the first of equals). Lines still to be worked out and per-unit
// ones are kept: they are not alternatives to each other.
func dearest(lines []Line, spans [][2]int) []Line {
	always := func(l Line) bool { return l.AmountCents == nil || l.Charge == PerUnit }
	best, most := -1, int64(0)
	for i, span := range spans {
		var sum int64
		for _, l := range lines[span[0]:span[1]] {
			if !always(l) {
				sum += *l.AmountCents
			}
		}
		if sum > most {
			best, most = i, sum
		}
	}
	out := []Line{}
	for i, span := range spans {
		for _, l := range lines[span[0]:span[1]] {
			if i == best || always(l) {
				out = append(out, l)
			}
		}
	}
	return out
}

func hasAnswerFor(s *state, interaction string) bool {
	return slices.ContainsFunc(s.t.Attributes, func(a Attribute) bool {
		return a.Interaction == interaction && len(s.chosenIDs(a, 0)) > 0
	})
}

func kilos(g int) string {
	return strings.Replace(strconv.FormatFloat(float64(g)/1000, 'f', -1, 64), ".", ",", 1) + " kg"
}

func code(id string) string { return strings.ToUpper(strings.ReplaceAll(id, "-", "_")) }

func tierSuffix(tier, tiers int) string {
	if tiers <= 1 {
		return ""
	}
	return " (andar " + strconv.Itoa(tier+1) + ")"
}

func fixed(r *Result, code, label string, cents int64) {
	r.Lines = append(r.Lines, Line{Code: code, Label: label, Charge: Fixed, UnitCents: cents, AmountCents: &cents})
}

func perKg(r *Result, code, label string, perKg int64, grams int) {
	amount := divRound(perKg*int64(grams), 1000)
	r.Lines = append(r.Lines, Line{Code: code, Label: label, Charge: PerKg, UnitCents: perKg, WeightG: grams, AmountCents: &amount})
}

// divRound rounds half up; both values are never negative.
func divRound(n, d int64) int64 { return (2*n + d) / (2 * d) }

func allergens(options []Option, order []string) Allergens {
	out := Allergens{Contains: []string{}, MayContain: []string{}}
	for _, a := range order {
		has := slices.ContainsFunc(options, func(o Option) bool { return slices.Contains(o.Contains, a) })
		may := slices.ContainsFunc(options, func(o Option) bool { return slices.Contains(o.MayContain, a) })
		if has {
			out.Contains = append(out.Contains, a)
		} else if may {
			out.MayContain = append(out.MayContain, a)
		}
	}
	out.Unknown = slices.ContainsFunc(options, func(o Option) bool { return o.Edible && !o.Reviewed })
	return out
}

// termsOf is the range the price may reach when the product is weighed. The
// per-kilogram lines follow the weight in proportion, each rounded on its own;
// everything else stays. Without weighing, or without a weight, the price is closed.
func termsOf(w *Weighing, r Result) Terms {
	t := Terms{Mode: "fixed_price", MinWeightG: r.WeightG, MaxWeightG: r.WeightG, FloorCents: r.TotalCents, CeilingCents: r.TotalCents}
	if w == nil || r.WeightG == 0 {
		return t
	}
	t.Mode, t.ToleranceBps = "by_weight", w.ToleranceBps
	g := int64(r.WeightG)
	t.MinWeightG = int((g*int64(10000-w.ToleranceBps) + 9999) / 10000) // rounded up
	t.MaxWeightG = int(g * int64(10000+w.ToleranceBps) / 10000)        // rounded down
	t.FloorCents = scaled(r, t.MinWeightG) * int64(r.Quantity)
	t.CeilingCents = scaled(r, t.MaxWeightG) * int64(r.Quantity)
	return t
}

func scaled(r Result, actualG int) int64 {
	var total int64
	for _, l := range r.Lines {
		switch {
		case l.AmountCents == nil:
		case l.Charge == PerKg:
			total += divRound(l.UnitCents*int64(l.WeightG)*int64(actualG), 1000*int64(r.WeightG))
		default:
			total += *l.AmountCents
		}
	}
	return total
}
