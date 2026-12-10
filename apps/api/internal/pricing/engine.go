// Package pricing turns a catalogue and the customer's choices into lines and
// totals. It is pure: no database, no clock, no floating point. Money is in
// cents and weight in grams.
package pricing

import (
	"fmt"
	"slices"
	"strconv"
	"strings"

	"meucake/api/internal/catalog"
)

// EngineVersion changes whenever order of calculation or rounding changes.
const EngineVersion = "1"

// CrossContact is shown with the allergens and cannot be removed by the shop.
const CrossContact = "Alergênicos declarados pela confeitaria. Pode haver contato cruzado no preparo: em caso de alergia, fale com a confeiteira antes de pedir."

// Selection is what the customer chose. It carries ids only: no price, weight
// or shop comes from the browser.
type Selection struct {
	WeightG     int    `json:"weightG"`   // finished cake, in steps the shop sets
	TierCount   int    `json:"tierCount"` // how many tiers
	Shape       string `json:"shape"`
	Tiers       []Tier `json:"tiers"` // bottom first
	FrostingID  string `json:"frostingId"`
	ColorID     string `json:"colorId"`
	FinishID    string `json:"finishId"`
	Decorations []Item `json:"decorations"`
	Delivery    bool   `json:"delivery"`
	ZoneID      string `json:"zoneId"` // empty with Delivery: area not listed
}

// Tier is the flavour of one tier.
type Tier struct {
	SpongeID   string   `json:"spongeId"`
	FillingIDs []string `json:"fillingIds"`
}

// Item is a decoration; Quantity matters only for those charged per unit.
type Item struct {
	ID       string `json:"id"`
	Quantity int    `json:"quantity"`
}

// Line is one entry of the price. AmountCents is absent when the confectioner
// still has to set it.
type Line struct {
	Code        string `json:"code"`
	Label       string `json:"label"`
	Type        string `json:"type"`
	UnitCents   int64  `json:"unitCents"`
	WeightG     int    `json:"weightG,omitempty"`
	Quantity    int    `json:"quantity,omitempty"`
	AmountCents *int64 `json:"amountCents"`
}

// Allergens of a tier or of the whole cake. Unknown means something edible was
// not reviewed, so the lists are incomplete.
type Allergens struct {
	Contains   []string `json:"contains"`
	MayContain []string `json:"mayContain"`
	Unknown    bool     `json:"unknown"`
}

// Terms is the price model the customer has to accept.
type Terms struct {
	Mode         string `json:"mode"`
	ToleranceBps int    `json:"toleranceBps"`
	MinWeightG   int    `json:"minWeightG"`
	MaxWeightG   int    `json:"maxWeightG"`
	FloorCents   int64  `json:"floorCents"`
	CeilingCents int64  `json:"ceilingCents"`
	Text         string `json:"text"`
}

// Result is an estimate.
type Result struct {
	EngineVersion  string      `json:"engineVersion"`
	Currency       string      `json:"currency"`
	Lines          []Line      `json:"lines"`
	SubtotalCents  int64       `json:"subtotalCents"`
	DeliveryCents  int64       `json:"deliveryCents"`
	TotalCents     int64       `json:"totalCents"`
	Partial        bool        `json:"partial"` // some line has no value yet
	Complete       bool        `json:"complete"`
	Missing        []string    `json:"missing"`
	WeightG        int         `json:"weightG"`
	Servings       int         `json:"servings"`
	LeadDays       int         `json:"leadDays"`
	Points         int         `json:"points"`
	Terms          Terms       `json:"terms"`
	Allergens      Allergens   `json:"allergens"`
	TierAllergens  []Allergens `json:"tierAllergens"`
	AllergenNotice string      `json:"allergenNotice"`
}

// ChoiceError is a choice the catalogue does not allow.
type ChoiceError struct{ Field, Message string }

func (e *ChoiceError) Error() string { return e.Field + ": " + e.Message }

func invalid(field, message string) error { return &ChoiceError{field, message} }

type builder struct {
	d      *catalog.Document
	r      *Result
	points int
}

// Compute prices a selection. Missing choices leave the result incomplete, so
// the price can follow the customer while the cake is being built; choices
// that do not exist or are not offered are errors.
func Compute(d *catalog.Document, s Selection) (Result, error) {
	r := Result{
		EngineVersion: EngineVersion, Currency: "BRL", Lines: []Line{}, Missing: []string{},
		AllergenNotice: strings.TrimSpace(CrossContact + " " + d.AllergenNote),
	}
	rule, ok := d.Sizing.Rule(s.TierCount)
	if !ok {
		return r, invalid("tierCount", "escolha uma quantidade de andares disponível")
	}
	if !d.Sizing.Allowed(s.WeightG, s.TierCount) {
		return r, invalid("weightG", "escolha um peso disponível para essa quantidade de andares")
	}
	if !slices.Contains(d.Shapes, s.Shape) {
		return r, invalid("shape", "escolha um formato disponível")
	}
	if len(s.Tiers) > s.TierCount {
		return r, invalid("tiers", "há mais andares que o escolhido")
	}
	weights := rule.Split(s.WeightG)
	r.WeightG = s.WeightG
	if d.Portion.SliceG > 0 {
		r.Servings = s.WeightG / d.Portion.SliceG
	}
	band := d.Sizing.Band(s.WeightG)
	r.LeadDays = band.LeadDays + rule.ExtraLeadDays
	b := &builder{d: d, r: &r, points: band.Points + rule.ExtraPoints}

	// Base: the price per kilogram of each tier.
	if d.BasePerKgCents == nil {
		return r, invalid("weightG", "a confeitaria ainda não definiu o preço por quilo")
	}
	for t, g := range weights {
		b.perKg("BASE", tierLabel("Bolo", t, len(weights)), *d.BasePerKgCents, g)
	}
	if rule.AssemblyCents > 0 {
		b.fixed("ASSEMBLY", "Montagem", rule.AssemblyCents)
	}

	var first *Tier
	for t, weight := range weights {
		var tier Tier
		if t < len(s.Tiers) {
			tier = s.Tiers[t]
		}
		var used []catalog.Option
		n := len(weights)
		if tier.SpongeID == "" {
			b.missing(tierLabel("massa", t, n))
		} else {
			o, err := b.option(catalog.Sponge, tier.SpongeID, tierLabel("Massa", t, n), weight, 1)
			if err != nil {
				return r, err
			}
			used = append(used, o)
		}
		if len(tier.FillingIDs) == 0 {
			b.missing(tierLabel("recheio", t, n))
		}
		if len(tier.FillingIDs) > d.MaxFillings || repeated(tier.FillingIDs) {
			return r, invalid("tiers", "recheios demais ou repetidos")
		}
		for _, id := range tier.FillingIDs {
			// Two fillings: each surcharge applies to the whole tier.
			o, err := b.option(catalog.Filling, id, tierLabel("Recheio", t, n), weight, 1)
			if err != nil {
				return r, err
			}
			used = append(used, o)
		}
		if d.SingleFlavor && t < len(s.Tiers) {
			if first == nil {
				first = &tier
			} else if tier.SpongeID != first.SpongeID || !sameSet(tier.FillingIDs, first.FillingIDs) {
				return r, invalid("tiers", "esta confeitaria usa o mesmo sabor em todos os andares")
			}
		}
		r.TierAllergens = append(r.TierAllergens, allergens(used))
	}

	var whole []catalog.Option
	for _, c := range []struct{ group, id, field, missing string }{
		{catalog.Frosting, s.FrostingID, "frostingId", "cobertura"},
		{catalog.Color, s.ColorID, "colorId", ""},
		{catalog.Finish, s.FinishID, "finishId", "acabamento"},
	} {
		if c.id == "" {
			if c.missing != "" {
				b.missing(c.missing)
			}
			continue
		}
		o, err := b.option(c.group, c.id, "", r.WeightG, 1)
		if err != nil {
			return r, err
		}
		whole = append(whole, o)
	}
	ids := make([]string, len(s.Decorations))
	for n, item := range s.Decorations {
		ids[n] = item.ID
	}
	if len(ids) > d.MaxDecorations || repeated(ids) {
		return r, invalid("decorations", "decorações demais ou repetidas")
	}
	for _, item := range s.Decorations {
		o, err := b.option(catalog.Decoration, item.ID, "", r.WeightG, item.Quantity)
		if err != nil {
			return r, err
		}
		whole = append(whole, o)
	}
	for _, l := range r.Lines {
		if l.AmountCents != nil {
			r.SubtotalCents += *l.AmountCents
		}
	}

	if s.Delivery {
		if err := b.delivery(s.ZoneID); err != nil {
			return r, err
		}
	}
	r.TotalCents = r.SubtotalCents + r.DeliveryCents
	r.Points = b.points
	r.Complete = len(r.Missing) == 0

	parts := slices.Clone(r.TierAllergens)
	r.Allergens = merge(append(parts, allergens(whole))...)
	r.Terms = terms(d.Policy, r)
	return r, nil
}

func (b *builder) missing(what string) { b.r.Missing = append(b.r.Missing, what) }

func (b *builder) fixed(code, label string, cents int64) {
	b.r.Lines = append(b.r.Lines, Line{Code: code, Label: label, Type: catalog.Fixed, UnitCents: cents, AmountCents: &cents})
}

func (b *builder) perKg(code, label string, perKg int64, grams int) {
	amount := divRound(perKg*int64(grams), 1000)
	b.r.Lines = append(b.r.Lines, Line{Code: code, Label: label, Type: catalog.PerKg, UnitCents: perKg, WeightG: grams, AmountCents: &amount})
}

// option adds the line of a chosen option; free ones add no line.
func (b *builder) option(group, id, prefix string, grams, quantity int) (catalog.Option, error) {
	var o catalog.Option
	i := slices.IndexFunc(b.d.Options[group], func(x catalog.Option) bool { return x.ID == id && x.Active })
	if i < 0 {
		return o, invalid(group, "opção indisponível")
	}
	o = b.d.Options[group][i]
	b.r.LeadDays = max(b.r.LeadDays, o.LeadDays)
	b.points += o.ExtraPoints
	label := o.Name
	if prefix != "" {
		label = prefix + ": " + o.Name
	}
	code := strings.ToUpper(group)
	if o.Charge == catalog.OnRequest {
		b.r.Lines = append(b.r.Lines, Line{Code: code, Label: label, Type: o.Charge})
		b.r.Partial = true
		return o, nil
	}
	if o.PriceCents == nil {
		return o, invalid(group, "opção sem preço")
	}
	switch price := *o.PriceCents; o.Charge {
	case catalog.PerKg:
		if price > 0 {
			b.perKg(code, label, price, grams)
		}
	case catalog.Fixed:
		if price > 0 {
			b.fixed(code, label, price)
		}
	case catalog.PerUnit:
		if quantity < 1 || quantity > o.MaxQuantity {
			return o, invalid(group, fmt.Sprintf("quantidade de 1 a %d", o.MaxQuantity))
		}
		if amount := price * int64(max(0, quantity-o.Included)); amount > 0 {
			b.r.Lines = append(b.r.Lines, Line{Code: code, Label: label, Type: o.Charge, UnitCents: price, Quantity: quantity, AmountCents: &amount})
		}
	default:
		return o, invalid(group, "opção sem preço")
	}
	return o, nil
}

func (b *builder) delivery(zoneID string) error {
	line := Line{Code: "DELIVERY", Label: "Entrega: região a combinar", Type: catalog.OnRequest}
	if zoneID != "" {
		i := slices.IndexFunc(b.d.Zones, func(z catalog.Zone) bool { return z.ID == zoneID && z.Active })
		if i < 0 {
			return invalid("zoneId", "região indisponível")
		}
		z := b.d.Zones[i]
		line.Label = "Entrega: " + z.Name
		if z.FeeCents != nil {
			fee := *z.FeeCents
			line.Type, line.UnitCents, line.AmountCents = "delivery", fee, &fee
			b.r.DeliveryCents = fee
		}
	}
	b.r.Partial = b.r.Partial || line.AmountCents == nil
	b.r.Lines = append(b.r.Lines, line)
	return nil
}

// TotalAt is the total if the cake weighs actualG: the per-kilogram lines
// follow the weight in proportion, each rounded on its own; the rest stays.
func TotalAt(r Result, actualG int) int64 {
	if r.Terms.Mode == catalog.FixedPrice {
		return r.TotalCents
	}
	return scaled(r, actualG)
}

func scaled(r Result, actualG int) int64 {
	var total int64
	for _, l := range r.Lines {
		switch {
		case l.AmountCents == nil:
		case l.Type == catalog.PerKg:
			total += divRound(l.UnitCents*int64(l.WeightG)*int64(actualG), 1000*int64(r.WeightG))
		default:
			total += *l.AmountCents
		}
	}
	return total
}

func terms(p catalog.Policy, r Result) Terms {
	t := Terms{Mode: p.Mode, MinWeightG: r.WeightG, MaxWeightG: r.WeightG, FloorCents: r.TotalCents, CeilingCents: r.TotalCents}
	if p.Mode == catalog.FixedPrice {
		t.Text = "Preço fechado: o valor não muda com a pesagem."
	} else {
		t.ToleranceBps = p.ToleranceBps
		w := int64(r.WeightG)
		t.MinWeightG = int((w*int64(10000-p.ToleranceBps) + 9999) / 10000) // rounded up
		t.MaxWeightG = int(w * int64(10000+p.ToleranceBps) / 10000)        // rounded down
		r.Terms = t
		t.FloorCents, t.CeilingCents = scaled(r, t.MinWeightG), scaled(r, t.MaxWeightG)
		t.Text = fmt.Sprintf("Estimativa de %s. O valor final segue o peso do bolo pronto e fica entre %s e %s. Acima disso, só com a sua aprovação.",
			BRL(r.TotalCents), BRL(t.FloorCents), BRL(t.CeilingCents))
	}
	if r.Partial {
		t.Text += " Há itens que a confeiteira ainda vai calcular e que não estão neste valor."
	}
	return t
}

// BRL formats cents as "R$ 1.234,56".
func BRL(cents int64) string {
	whole := strconv.FormatInt(cents/100, 10)
	for i := len(whole) - 3; i > 0; i -= 3 {
		whole = whole[:i] + "." + whole[i:]
	}
	return fmt.Sprintf("R$ %s,%02d", whole, cents%100)
}

// divRound rounds half up; both values are never negative.
func divRound(n, d int64) int64 { return (2*n + d) / (2 * d) }

func tierLabel(what string, tier, tiers int) string {
	if tiers == 1 {
		return what
	}
	return fmt.Sprintf("%s (andar %d)", what, tier+1)
}

func allergens(options []catalog.Option) Allergens {
	var parts []Allergens
	for _, o := range options {
		parts = append(parts, Allergens{Contains: o.Contains, MayContain: o.MayContain, Unknown: o.Edible && !o.Reviewed})
	}
	return merge(parts...)
}

// merge unites declarations; what is surely contained is not repeated under
// "may contain".
func merge(parts ...Allergens) Allergens {
	out := Allergens{Contains: []string{}, MayContain: []string{}}
	for _, a := range catalog.Allergens {
		has := slices.ContainsFunc(parts, func(p Allergens) bool { return slices.Contains(p.Contains, a) })
		may := slices.ContainsFunc(parts, func(p Allergens) bool { return slices.Contains(p.MayContain, a) })
		if has {
			out.Contains = append(out.Contains, a)
		} else if may {
			out.MayContain = append(out.MayContain, a)
		}
	}
	out.Unknown = slices.ContainsFunc(parts, func(p Allergens) bool { return p.Unknown })
	return out
}

func repeated(ids []string) bool {
	s := slices.Sorted(slices.Values(ids))
	return len(slices.Compact(s)) != len(ids)
}

func sameSet(a, b []string) bool {
	return slices.Equal(slices.Sorted(slices.Values(a)), slices.Sorted(slices.Values(b)))
}
