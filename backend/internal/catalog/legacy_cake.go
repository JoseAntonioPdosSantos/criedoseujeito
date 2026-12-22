package catalog

import (
	"slices"
	"strconv"
	"strings"

	"criedoseujeito/api/internal/product"
)

// LegacyCake is the id of the product the festive cake of the fixed kinds became.
// It is the id of the library's model too, so a shop never has the two.
const LegacyCake = "bolo-confeitado"

const cakeSummary = "Bolo de festa: tamanho, sabores, cobertura e decoração, com prévia em 3D."

// hasCake says whether the fixed festive cake was ever filled in.
func (d *Document) hasCake() bool { return len(d.Options[Sponge]) > 0 || d.BasePerKgCents != nil }

// priced says whether a shop put any value on a product.
func priced(t product.Type) bool {
	set := func(v *int64) bool { return v != nil && *v > 0 }
	if set(t.BaseCents) || set(t.BasePerKgCents) {
		return true
	}
	return slices.ContainsFunc(t.Attributes, func(a product.Attribute) bool {
		return slices.ContainsFunc(a.Options, func(o product.Option) bool {
			for _, cell := range o.Prices {
				if set(cell.Cents) {
					return true
				}
			}
			return set(o.PriceCents)
		})
	})
}

// adoptCake moves the fixed festive cake into a product of the engine, once. A
// shop that had also copied the library's model keeps only one of the two: its
// copy when it put prices on it, else the cake it was already selling.
func (d *Document) adoptCake() {
	sold := d.Products.Sells(FestiveCake)
	if d.hasCake() {
		t := d.LegacyCakeProduct()
		i := slices.IndexFunc(d.ProductTypes, func(x product.Type) bool { return x.ID == t.ID })
		switch {
		case i < 0:
			t.Position = len(d.ProductTypes)
			d.ProductTypes = append(d.ProductTypes, t)
		case !priced(d.ProductTypes[i]):
			t.Position = d.ProductTypes[i].Position
			d.ProductTypes[i] = t
		case sold:
			d.ProductTypes[i].Active = true
		}
	}
	d.Products.Enabled = slices.DeleteFunc(d.Products.Enabled, func(k string) bool { return k == FestiveCake })
	d.BasePerKgCents, d.Shapes, d.SingleFlavor, d.MaxFillings, d.MaxDecorations = nil, nil, false, 0, 0
	d.Sizing, d.Options = Sizing{}, nil
}

func cakeOptions(list []Option) []product.Option {
	out := make([]product.Option, len(list))
	for i, o := range list {
		p := product.Option{ID: o.ID, Name: o.Name, Active: o.Active, Position: i, Look: o.Look, Charge: o.Charge, PriceCents: o.PriceCents,
			Category: o.Category, LeadDays: o.LeadDays, ExtraPoints: o.ExtraPoints, Edible: o.Edible, Reviewed: o.Reviewed,
			Contains: append([]string{}, o.Contains...), MayContain: append([]string{}, o.MayContain...)}
		if o.Charge == PerUnit {
			p.Included, p.MaxQuantity = o.Included, o.MaxQuantity
		}
		out[i] = p
	}
	return out
}

func weightName(g int) string {
	return strings.Replace(strconv.FormatFloat(float64(g)/1000, 'f', -1, 64), ".", ",", 1) + " kg"
}

// LegacyCakeProduct is the festive cake written as a product of the engine. The
// conversion keeps price, lead time, agenda points, allergens, the weighing range
// and the rules of each number of tiers; the parity test holds it to that.
func (d *Document) LegacyCakeProduct() product.Type {
	s := d.Sizing
	if s.StepG == 0 && len(s.Tiers) == 0 {
		s = DefaultSizing() // catalogues saved before weights were free
	}
	t := product.Type{
		ID: LegacyCake, Name: "Bolo Confeitado", Summary: cakeSummary, Active: d.Products.Sells(FestiveCake),
		BasePerKgCents: d.BasePerKgCents, Quantity: product.Quantity{Min: 1, Max: 1, Step: 1}, Rules: []product.Rule{},
		Groups: []product.Group{{ID: "tamanho", Name: "Tamanho e formato", Position: 0}, {ID: "sabores", Name: "Sabores", Position: 1},
			{ID: "acabamento", Name: "Acabamento", Position: 2}, {ID: "detalhes", Name: "Detalhes", Position: 3}},
	}
	for _, b := range s.Bands {
		t.WeightBands = append(t.WeightBands, product.WeightBand{UpToG: b.UpToG, LeadDays: b.LeadDays, Points: b.Points})
	}
	if d.Policy.Mode == ByWeight {
		t.Weighing = &product.Weighing{ToleranceBps: d.Policy.ToleranceBps}
	}
	// Tiers: the numbers on sale, each with its least weight, shares and fee.
	lo, hi := 0, 0
	for n := 1; n <= maxTiers; n++ {
		if _, ok := s.Rule(n); ok {
			if lo == 0 {
				lo = n
			}
			hi = n
		}
	}
	if hi > 1 {
		t.Tiers = &product.TierRange{Min: lo, Max: hi}
		for n := lo; n <= hi; n++ {
			r, ok := s.Rule(n)
			if !ok {
				t.TierFees = append(t.TierFees, product.TierFee{Tiers: n, Off: true})
				continue
			}
			fee := r.AssemblyCents
			t.TierFees = append(t.TierFees, product.TierFee{Tiers: n, Cents: &fee, ExtraLeadDays: r.ExtraLeadDays,
				ExtraPoints: r.ExtraPoints, MinG: r.MinG, SplitBps: slices.Clone(r.SplitBps)})
		}
	}

	add := func(a product.Attribute) {
		a.Position = len(t.Attributes)
		if a.Options == nil {
			a.Options = []product.Option{}
		}
		t.Attributes = append(t.Attributes, a)
	}
	// Every weight the shop sold, in its steps; a very fine step is widened to fit.
	var sizes []product.Option
	if s.StepG > 0 {
		step := s.StepG * max(1, ((s.MaxG-s.MinG)/s.StepG+maxOptions)/maxOptions)
		for g := s.MinG; g <= s.MaxG; g += step {
			zero := int64(0)
			sizes = append(sizes, product.Option{ID: "g" + strconv.Itoa(g), Name: weightName(g), Active: true, Position: len(sizes),
				Charge: product.Fixed, PriceCents: &zero, WeightG: g, Contains: []string{}, MayContain: []string{}})
		}
	}
	add(product.Attribute{ID: "tamanho", GroupID: "tamanho", Name: "Tamanho", Active: true, Interaction: product.Size, Required: true, Options: sizes})

	var shapes []product.Option
	for _, shape := range d.Shapes {
		zero := int64(0)
		shapes = append(shapes, product.Option{ID: shape, Name: map[string]string{"round": "Redondo", "square": "Quadrado"}[shape], Active: true,
			Position: len(shapes), Look: shape, Charge: product.Fixed, PriceCents: &zero, Contains: []string{}, MayContain: []string{}})
	}
	// Formats the shop registered beyond the drawn ones stay, switched off.
	for _, o := range cakeOptions(d.Options[Shape]) {
		if !slices.ContainsFunc(shapes, func(x product.Option) bool { return x.ID == o.ID }) {
			o.Active, o.Position = false, len(shapes)
			shapes = append(shapes, o)
		}
	}
	add(product.Attribute{ID: "formato", GroupID: "tamanho", Name: "Formato", Active: true, Interaction: product.Single, Required: true,
		Visual: Shape, Options: shapes})

	perTier := ""
	if t.Tiers != nil && !d.SingleFlavor {
		perTier = product.RepeatTier
	}
	add(product.Attribute{ID: "massa", GroupID: "sabores", Name: "Massa", Active: true, Interaction: product.Single, Required: true,
		Repeat: perTier, Visual: Sponge, Options: cakeOptions(d.Options[Sponge])})
	filling := product.Attribute{ID: "recheio", GroupID: "sabores", Name: "Recheio", Active: true, Interaction: product.Single, Required: true,
		Repeat: perTier, Visual: Filling, Options: cakeOptions(d.Options[Filling])}
	if d.MaxFillings > 1 {
		filling.Interaction, filling.Min, filling.Max = product.Multi, 1, d.MaxFillings
	}
	add(filling)
	add(product.Attribute{ID: "cobertura", GroupID: "acabamento", Name: "Cobertura", Active: true, Interaction: product.Single, Required: true,
		Visual: Frosting, Options: cakeOptions(d.Options[Frosting])})
	add(product.Attribute{ID: "cor", GroupID: "acabamento", Name: "Cor", Active: true, Interaction: product.Single,
		Visual: Color, Options: cakeOptions(d.Options[Color])})
	add(product.Attribute{ID: "acabamento", GroupID: "acabamento", Name: "Acabamento", Active: true, Interaction: product.Single, Required: true,
		Visual: Finish, Options: cakeOptions(d.Options[Finish])})
	add(product.Attribute{ID: "decoracao", GroupID: "detalhes", Name: "Decoração", Active: d.MaxDecorations > 0, Interaction: product.Multi,
		Max: d.MaxDecorations, Visual: Decoration, Options: cakeOptions(d.Options[Decoration])})
	// Groups customers could not pick yet are kept, switched off.
	for _, g := range []struct{ key, id, name string }{{Syrup, "calda", "Calda"}, {Accessory, "acessorio", "Acessório"},
		{Structure, "estrutura", "Estrutura"}, {Layers, "camadas", "Camadas"}, {Size, "medida", "Tamanho em cm"}} {
		if len(d.Options[g.key]) > 0 {
			add(product.Attribute{ID: g.id, GroupID: "detalhes", Name: g.name, Interaction: product.Multi, Options: cakeOptions(d.Options[g.key])})
		}
	}
	return t
}
