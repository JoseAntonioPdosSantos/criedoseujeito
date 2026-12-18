package product_test

import (
	"encoding/json"
	"strings"
	"testing"

	"criedoseujeito/api/internal/catalog"
	"criedoseujeito/api/internal/product"
)

// traditional is the price list a shop keeps on paper: each flavour has a value
// per size, sold by the unit (P, M, G, without weight) or by the kilo.
func traditional() product.Type {
	v := func(c int64) product.Price { return product.Price{Cents: cents(c)} }
	table := func(p, m, g, kg int64) map[string]product.Price {
		return map[string]product.Price{"p": v(p), "m": v(m), "g": v(g), product.ByKilo: v(kg)}
	}
	size := func(id string, pos, grams int, byWeight bool) product.Option {
		return product.Option{ID: id, Name: strings.ToUpper(id), Active: true, Position: pos, Charge: product.Fixed, PriceCents: cents(0), WeightG: grams, ByWeight: byWeight}
	}
	flavour := func(id, name string, prices map[string]product.Price) product.Option {
		return product.Option{ID: id, Name: name, Active: true, Charge: product.BySize, Prices: prices}
	}
	red := table(0, 8000, 11000, 5500)
	red["p"] = product.Price{Off: true}
	ganache := table(500, 800, 1200, 600)
	return product.Type{ID: "trad", Name: "Bolo Tradicional", Active: true,
		Groups: []product.Group{{ID: "g", Name: "Bolo"}},
		Attributes: []product.Attribute{
			{ID: "tam", GroupID: "g", Name: "Tamanho", Active: true, Position: 1, Interaction: product.Size, Required: true,
				Options: []product.Option{size("p", 1, 0, false), size("m", 2, 0, false), size("g", 3, 0, false),
					size("kg1", 4, 1000, true), size("kg2", 5, 2000, true)}},
			{ID: "sabor", GroupID: "g", Name: "Sabor", Active: true, Position: 2, Interaction: product.Single, Required: true,
				Options: []product.Option{flavour("cenoura", "Cenoura", table(3500, 6000, 8500, 4000)),
					flavour("choco", "Chocolate", table(4000, 7200, 10000, 4800)), flavour("red", "Red velvet", red)}},
			{ID: "cob", GroupID: "g", Name: "Cobertura", Active: true, Position: 3, Interaction: product.Single,
				Options: []product.Option{flavour("ganache", "Ganache", ganache),
					{ID: "chant", Name: "Chantilly", Active: true, Charge: product.Fixed, PriceCents: cents(800)}}},
		}}
}

func order(size, flavour, frosting string) product.Selection {
	sel := product.Selection{Quantity: 1}
	for attr, id := range map[string]string{"tam": size, "sabor": flavour, "cob": frosting} {
		if id != "" {
			sel.Answers = append(sel.Answers, product.Answer{Attr: attr, Options: []product.Chosen{{ID: id}}})
		}
	}
	return sel
}

func TestTheValueOfAFlavourFollowsTheSize(t *testing.T) {
	ty := traditional()
	if err := product.Check(ty, true, vocab); err != nil {
		t.Fatal(err)
	}
	for name, c := range map[string]struct {
		sel  product.Selection
		want int64
	}{
		"by the unit, small":            {order("p", "cenoura", ""), 3500},
		"by the unit, dearer flavour":   {order("g", "choco", ""), 10000},
		"frosting that grows with size": {order("m", "cenoura", "ganache"), 6000 + 800},
		"frosting with one value":       {order("g", "cenoura", "chant"), 8500 + 800},
		"by the kilo":                   {order("kg2", "choco", "ganache"), 2*4800 + 2*600},
		"by the kilo, flat frosting":    {order("kg1", "cenoura", "chant"), 4000 + 800},
	} {
		got := compute(t, ty, c.sel)
		if got.TotalCents != c.want || !got.Complete {
			t.Errorf("%s: %d %+v, want %d", name, got.TotalCents, got.Lines, c.want)
		}
	}
	if got := compute(t, ty, order("kg2", "choco", "")); got.Lines[0].Charge != product.PerKg || got.WeightG != 2000 {
		t.Errorf("by the kilo must be a per kilo line: %+v", got.Lines)
	}
	if _, err := product.Compute(ty, order("p", "red", ""), catalog.Allergens); err == nil || !strings.Contains(err.Error(), "não é feito no tamanho P") {
		t.Errorf("a size the flavour is not made in: %v", err)
	}
	if got := compute(t, ty, order("", "choco", "")); got.Complete || len(got.Missing) != 1 || got.TotalCents != 0 {
		t.Errorf("no size yet: %+v", got)
	}
	ty.Attributes[1].Options[0].Prices["m"] = product.Price{OnRequest: true}
	if got := compute(t, ty, order("m", "cenoura", "")); !got.Partial {
		t.Errorf("on request: %+v", got)
	}
}

func TestAPriceTableMustBeFilledToBeSold(t *testing.T) {
	for name, spoil := range map[string]func(*product.Type){
		"a size without value":   func(c *product.Type) { delete(c.Attributes[1].Options[0].Prices, "m") },
		"the kilo without value": func(c *product.Type) { delete(c.Attributes[1].Options[0].Prices, product.ByKilo) },
		"not made in any size": func(c *product.Type) {
			off := product.Price{Off: true}
			c.Attributes[1].Options[0].Prices = map[string]product.Price{"p": off, "m": off, "g": off, product.ByKilo: off}
		},
		"negative value":                  func(c *product.Type) { c.Attributes[1].Options[0].Prices["p"] = product.Price{Cents: cents(-1)} },
		"by the kilo without weight":      func(c *product.Type) { c.Attributes[0].Options[3].WeightG = 0 },
		"per kilo and unit without grams": func(c *product.Type) { c.Attributes[2].Options[1].Charge = product.PerKg },
		"table on a size":                 func(c *product.Type) { c.Attributes[0].Options[0].Charge = product.BySize },
		"table without sizes":             func(c *product.Type) { c.Attributes = c.Attributes[1:] },
		"dearest on a single choice":      func(c *product.Type) { c.Attributes[1].PriceRule = product.Highest },
	} {
		ty := traditional()
		spoil(&ty)
		if err := product.Check(ty, true, vocab); err == nil {
			t.Errorf("%s: no problem found", name)
		}
	}
}

func TestOnlyTheDearestFillingCanBeCharged(t *testing.T) {
	ty := traditional()
	ty.Attributes = append(ty.Attributes, product.Attribute{ID: "rec", GroupID: "g", Name: "Recheio", Active: true, Position: 4, Interaction: product.Multi, Max: 3,
		Options: []product.Option{
			{ID: "a", Name: "Brigadeiro", Active: true, Charge: product.Fixed, PriceCents: cents(500)},
			{ID: "b", Name: "Nutella", Active: true, Charge: product.BySize, Prices: map[string]product.Price{
				"p": {Cents: cents(700)}, "m": {Cents: cents(900)}, "g": {Cents: cents(1100)}, product.ByKilo: {Cents: cents(900)}}},
			{ID: "c", Name: "Vela", Active: true, Charge: product.PerUnit, PriceCents: cents(100), MaxQuantity: 5},
		}})
	sel := order("m", "cenoura", "")
	sel.Answers = append(sel.Answers, product.Answer{Attr: "rec", Options: []product.Chosen{{ID: "a"}, {ID: "b"}, {ID: "c", Quantity: 2}}})
	if got := compute(t, ty, sel); got.TotalCents != 6000+500+900+200 {
		t.Errorf("added up: %d %+v", got.TotalCents, got.Lines)
	}
	ty.Attributes[3].PriceRule = product.Highest
	got := compute(t, ty, sel)
	if got.TotalCents != 6000+900+200 || len(got.Lines) != 3 {
		t.Errorf("dearest only: %d %+v", got.TotalCents, got.Lines)
	}
}

func TestEachTierUsesItsOwnColumn(t *testing.T) {
	ty := traditional()
	ty.Tiers = &product.TierRange{Min: 1, Max: 2}
	ty.Attributes[0].Repeat, ty.Attributes[1].Repeat = product.RepeatTier, product.RepeatTier
	if err := product.Check(ty, true, vocab); err != nil {
		t.Fatal(err)
	}
	sel := product.Selection{Quantity: 1, Tiers: 2, Answers: []product.Answer{
		{Attr: "tam", Tier: 0, Options: []product.Chosen{{ID: "g"}}}, {Attr: "tam", Tier: 1, Options: []product.Chosen{{ID: "p"}}},
		{Attr: "sabor", Tier: 0, Options: []product.Chosen{{ID: "cenoura"}}}, {Attr: "sabor", Tier: 1, Options: []product.Chosen{{ID: "choco"}}},
		{Attr: "cob", Options: []product.Chosen{{ID: "ganache"}}},
	}}
	if got := compute(t, ty, sel); got.TotalCents != 8500+4000+1200+500 {
		t.Errorf("tiers: %d %+v", got.TotalCents, got.Lines)
	}
	// One size for the whole cake cannot price a flavour chosen per tier.
	ty.Attributes[0].Repeat = ""
	if err := product.Check(ty, true, vocab); err == nil {
		t.Error("per tier flavour with a whole-cake unit size must not publish")
	}
}

func TestCustomersNeverReceiveThePriceTable(t *testing.T) {
	ty := traditional()
	ty.Attributes[1].Options[0].Prices["m"] = product.Price{Cents: cents(123457)}
	doc := catalog.NewDocument(catalog.Policy{Mode: catalog.ByWeight, ToleranceBps: 1000})
	doc.ProductTypes = []product.Type{ty}
	offered := doc.Offered()
	raw, err := json.Marshal(offered)
	if err != nil {
		t.Fatal(err)
	}
	if strings.Contains(string(raw), "123457") || strings.Contains(string(raw), `"cents":6`) {
		t.Errorf("a price reached the customer: %s", raw)
	}
	if !strings.Contains(string(raw), `"off":true`) {
		t.Errorf("what is not made must be known: %s", raw)
	}
	if doc.ProductTypes[0].Attributes[1].Options[0].Prices["m"].Cents == nil {
		t.Error("offering must not touch the shop's table")
	}
}

func TestUpdateThatErasesPricesIsNotPreselected(t *testing.T) {
	v := int64(3500)
	option := func(charge string, price *int64) product.Type {
		return product.Type{Attributes: []product.Attribute{{ID: "sabor", Name: "Sabor", Interaction: product.Single,
			Options: []product.Option{{ID: "coco", Name: "Coco", Charge: charge, PriceCents: price}}}}}
	}
	base, latest := option(product.Fixed, nil), option(product.BySize, nil)
	for name, c := range map[string]struct {
		ours     product.Type
		conflict bool
	}{"never priced": {option(product.Fixed, nil), false}, "priced": {option(product.Fixed, &v), true}} {
		got := product.Diff(base, latest, c.ours)
		if len(got) != 1 || got[0].Conflict != c.conflict {
			t.Errorf("%s: %+v", name, got)
		}
	}
}
