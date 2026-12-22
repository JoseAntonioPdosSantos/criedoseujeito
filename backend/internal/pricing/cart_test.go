package pricing

import (
	"slices"
	"testing"

	"criedoseujeito/api/internal/catalog"
	"criedoseujeito/api/internal/product"
)

func money(v int64) *int64 { return &v }

// bakery is a shop that sold the fixed kinds before: loading the catalogue
// turns them into products of the engine (see catalog.adoptLegacy).
func bakery() *catalog.Document {
	d := catalog.NewDocument(catalog.Policy{Mode: catalog.ByWeight, ToleranceBps: 1000})
	d.Products.Enabled = []string{catalog.FestiveCake, catalog.SimpleCake, catalog.SavoryPack, catalog.Item}
	d.Simple.Flavors = []catalog.Entry{
		{ID: "fuba", Name: "Fubá", Active: true, Edible: true, Reviewed: true, Contains: []string{"gluten", "ovos"}},
		{ID: "cenoura", Name: "Cenoura", Active: true, Edible: true},
	}
	d.Simple.Sizes = []catalog.Entry{{ID: "p", Name: "Pequeno", Active: true, PriceCents: money(2500), Slices: 8}}
	d.Simple.Toppings = []catalog.Entry{{ID: "choc", Name: "Chocolate", Active: true, PriceCents: money(500), Edible: true, Reviewed: true, Contains: []string{"leite"}}}
	d.Simple.Points, d.Simple.LeadDays, d.Simple.MaxQuantity = 2, 1, 5
	d.Savory.PriceCents = money(12000)
	d.Savory.StepPerKind, d.Savory.MinPerKind, d.Savory.MaxKinds, d.Savory.MaxPacks, d.Savory.Points, d.Savory.LeadDays = 25, 25, 4, 5, 3, 2
	d.Savory.Kinds = []catalog.Entry{
		{ID: "coxinha", Name: "Coxinha", Active: true, Edible: true, Reviewed: true, Contains: []string{"gluten"}},
		{ID: "empada", Name: "Empada", Active: true, Edible: true, Reviewed: true, Contains: []string{"gluten", "leite"}},
	}
	d.Shelf.Items = []catalog.Entry{
		{ID: "pao", Name: "Pão", Active: true, PriceCents: money(150), Min: 6, Step: 6, Max: 60},
		{ID: "bolacha", Name: "Bolacha", Active: true, PriceCents: money(90), Edible: true, Reviewed: true, Contains: []string{"gluten"}, LeadDays: 3},
	}
	d.Shelf.Points = 1
	d.Normalize()
	return &d
}

// flexible is the same shop selling savouries from 50, in lots of 25.
func flexible() *catalog.Document {
	d := bakery()
	i := slices.IndexFunc(d.ProductTypes, func(t product.Type) bool { return t.ID == catalog.LegacySavory })
	d.ProductTypes[i].Quantity = product.Quantity{Min: 50, Max: 500, Step: 25}
	return d
}

func configuredLine(id string, qty int, answers ...product.Answer) ExtraSelection {
	return ExtraSelection{Kind: catalog.Configured, ProductID: id, Config: &product.Selection{Quantity: qty, Answers: answers}}
}
func one(attr string, ids ...string) product.Answer {
	a := product.Answer{Attr: attr}
	for _, id := range ids {
		a.Options = append(a.Options, product.Chosen{ID: id})
	}
	return a
}
func counts(attr string, parts ...any) product.Answer {
	a := product.Answer{Attr: attr}
	for i := 0; i < len(parts); i += 2 {
		a.Options = append(a.Options, product.Chosen{ID: parts[i].(string), Quantity: parts[i+1].(int)})
	}
	return a
}

func TestFixedKindsBecameProducts(t *testing.T) {
	d := bakery()
	if len(d.ProductTypes) != 3 || d.Products.Sells(catalog.SimpleCake) {
		t.Fatalf("products %d, enabled %v", len(d.ProductTypes), d.Products.Enabled)
	}
	for _, kind := range []string{catalog.SimpleCake, catalog.SavoryPack, catalog.Item, catalog.FestiveCake} {
		if _, err := ComputeExtra(d, ExtraSelection{Kind: kind}); err == nil {
			t.Errorf("%s is not an extra line any more", kind)
		}
	}
	if _, err := ComputeExtra(d, configuredLine("sumiu", 1)); err == nil {
		t.Error("unknown product")
	}
	d.ProductTypes[0].Active = false
	if _, err := ComputeExtra(d, configuredLine(catalog.LegacySimple, 1)); err == nil {
		t.Error("a product that is off is refused")
	}
}

// Prices, lead time, agenda points and allergens as the fixed kinds always produced them.
func TestConvertedProductsKeepTheirPrices(t *testing.T) {
	for _, c := range []struct {
		name         string
		doc          *catalog.Document
		line         ExtraSelection
		total        int64
		complete     bool
		lead, points int
		contains     []string
	}{
		{"simple cake, topping, three", bakery(), configuredLine(catalog.LegacySimple, 3, one("sabor", "fuba"), one("tamanho", "p"), one("cobertura", "choc")), 9000, true, 1, 6, []string{"gluten", "leite", "ovos"}},
		{"simple cake without topping", bakery(), configuredLine(catalog.LegacySimple, 1, one("sabor", "fuba"), one("tamanho", "p")), 2500, true, 1, 2, []string{"gluten", "ovos"}},
		{"simple cake without a size", bakery(), configuredLine(catalog.LegacySimple, 2, one("sabor", "fuba")), 0, false, 1, 4, []string{"gluten", "ovos"}},
		{"whole pack divided", bakery(), configuredLine(catalog.LegacySavory, 100, counts("salgados", "coxinha", 50, "empada", 50)), 12000, true, 2, 3, []string{"gluten", "leite"}},
		{"two whole packs", bakery(), configuredLine(catalog.LegacySavory, 200, counts("salgados", "coxinha", 100, "empada", 100)), 24000, true, 2, 6, []string{"gluten", "leite"}},
		{"whole pack half divided", bakery(), configuredLine(catalog.LegacySavory, 100, counts("salgados", "coxinha", 50)), 12000, false, 2, 3, []string{"gluten"}},
		{"flexible 50", flexible(), configuredLine(catalog.LegacySavory, 50, counts("salgados", "coxinha", 25, "empada", 25)), 6000, true, 2, 3, []string{"gluten", "leite"}},
		{"flexible 75", flexible(), configuredLine(catalog.LegacySavory, 75, counts("salgados", "coxinha", 75)), 9000, true, 2, 3, []string{"gluten"}},
		{"flexible 125", flexible(), configuredLine(catalog.LegacySavory, 125, counts("salgados", "coxinha", 100, "empada", 25)), 15000, true, 2, 6, []string{"gluten", "leite"}},
		{"shelf items", bakery(), configuredLine(catalog.LegacyShelf, 1, counts("itens", "pao", 12, "bolacha", 3)), 12*150 + 3*90, true, 3, 1, []string{"gluten"}},
		{"shelf without items", bakery(), configuredLine(catalog.LegacyShelf, 1), 0, false, 0, 1, []string{}},
	} {
		q, err := ComputeExtra(c.doc, c.line)
		if err != nil {
			t.Fatalf("%s: %v", c.name, err)
		}
		if q.Total != c.total || q.Complete != c.complete || q.LeadDays != c.lead || q.Points != c.points || !slices.Equal(q.Allergens.Contains, c.contains) {
			t.Errorf("%s: total %d complete %v lead %d points %d contains %v", c.name, q.Total, q.Complete, q.LeadDays, q.Points, q.Allergens.Contains)
		}
	}
	// A flavour the shop never checked leaves the allergens unknown.
	q, _ := ComputeExtra(bakery(), configuredLine(catalog.LegacySimple, 1, one("sabor", "cenoura"), one("tamanho", "p")))
	if !q.Allergens.Unknown {
		t.Error("an unreviewed flavour makes the allergens unknown")
	}
}

func TestConvertedProductsRefuseWhatTheFixedKindsRefused(t *testing.T) {
	for name, c := range map[string]struct {
		doc  *catalog.Document
		line ExtraSelection
	}{
		"savoury over the total":    {flexible(), configuredLine(catalog.LegacySavory, 50, counts("salgados", "coxinha", 50, "empada", 25))},
		"savoury below the least":   {flexible(), configuredLine(catalog.LegacySavory, 50, counts("salgados", "coxinha", 10))},
		"savoury off the lot":       {flexible(), configuredLine(catalog.LegacySavory, 50, counts("salgados", "coxinha", 30))},
		"too many savoury kinds":    {flexible(), configuredLine(catalog.LegacySavory, 50, counts("salgados", "coxinha", 25, "empada", 25, "x", 25))},
		"unknown savoury":           {flexible(), configuredLine(catalog.LegacySavory, 50, counts("salgados", "sumiu", 50))},
		"total off the step":        {flexible(), configuredLine(catalog.LegacySavory, 60)},
		"total below the least":     {flexible(), configuredLine(catalog.LegacySavory, 25)},
		"half a whole pack":         {bakery(), configuredLine(catalog.LegacySavory, 50)},
		"rolls off the step":        {bakery(), configuredLine(catalog.LegacyShelf, 1, counts("itens", "pao", 7))},
		"rolls below the least":     {bakery(), configuredLine(catalog.LegacyShelf, 1, counts("itens", "pao", 3))},
		"rolls past the limit":      {bakery(), configuredLine(catalog.LegacyShelf, 1, counts("itens", "pao", 66))},
		"more cakes than allowed":   {bakery(), configuredLine(catalog.LegacySimple, 6, one("sabor", "fuba"), one("tamanho", "p"))},
		"unknown cake flavour":      {bakery(), configuredLine(catalog.LegacySimple, 1, one("sabor", "sumiu"))},
		"savoury count without lot": {bakery(), configuredLine(catalog.LegacySavory, 100, product.Answer{Attr: "salgados", Options: []product.Chosen{{ID: "coxinha"}}})},
	} {
		if _, err := ComputeExtra(c.doc, c.line); err == nil {
			t.Errorf("%s was accepted", name)
		}
	}
}

func TestCartSumsLinesAndDelivery(t *testing.T) {
	d := bakery()
	fee := int64(800)
	d.Zones = []catalog.Zone{{ID: "centro", Name: "Centro", Active: true, FeeCents: &fee}}
	r, err := ComputeCart(d, Cart{
		Selection: Selection{Delivery: true, ZoneID: "centro"},
		Extras: []ExtraSelection{
			configuredLine(catalog.LegacySavory, 100, counts("salgados", "coxinha", 100)),
			configuredLine(catalog.LegacyShelf, 1, counts("itens", "pao", 6)),
		},
	})
	if err != nil {
		t.Fatal(err)
	}
	if r.TotalCents != 12000+900+800 || !r.Complete {
		t.Errorf("sum: %+v", r)
	}
	if r.Points != 3+1 || r.LeadDays != 0 && r.LeadDays < 1 {
		t.Errorf("points %d lead %d", r.Points, r.LeadDays)
	}
	if empty, _ := ComputeCart(d, Cart{}); empty.Complete {
		t.Error("an empty cart is not complete")
	}
}

// A product sold by weight shows the range the weighing may move the order to.
func TestWeighedProductHasARangeInTheCart(t *testing.T) {
	d := bakery()
	d.ProductTypes = []product.Type{{ID: "peso", Name: "Torta", Active: true, BasePerKgCents: money(10000), Weighing: &product.Weighing{ToleranceBps: 1000},
		Quantity: product.Quantity{Min: 1, Max: 2, Step: 1}, Groups: []product.Group{{ID: "g", Name: "G"}},
		Attributes: []product.Attribute{{ID: "tam", GroupID: "g", Name: "Tamanho", Active: true, Interaction: product.Size, Required: true,
			Options: []product.Option{{ID: "dois", Name: "2 kg", Active: true, Charge: product.Fixed, PriceCents: money(0), WeightG: 2000}}}}}}
	cart := Cart{Extras: []ExtraSelection{{Kind: catalog.Configured, ProductID: "peso",
		Config: &product.Selection{Quantity: 1, Answers: []product.Answer{{Attr: "tam", Options: []product.Chosen{{ID: "dois"}}}}}}}}
	r, err := ComputeCart(d, cart)
	if err != nil {
		t.Fatal(err)
	}
	if r.TotalCents != 20000 || r.FloorCents != 18000 || r.CeilingCents != 22000 {
		t.Errorf("total %d, range %d to %d", r.TotalCents, r.FloorCents, r.CeilingCents)
	}
}

// Delivery is part of the order, so a product the shop built can be delivered like any other.
func TestConfiguredProductIsDelivered(t *testing.T) {
	d := bakery()
	d.Zones = []catalog.Zone{{ID: "centro", Name: "Centro", Active: true, FeeCents: money(1200)}}
	d.ProductTypes = []product.Type{{ID: "t", Name: "Torta", Active: true, BaseCents: money(3000), Quantity: product.Quantity{Min: 1, Max: 2, Step: 1}}}
	cart := Cart{Selection: Selection{Delivery: true, ZoneID: "centro"},
		Extras: []ExtraSelection{{Kind: catalog.Configured, ProductID: "t", Config: &product.Selection{Quantity: 1}}}}
	r, err := ComputeCart(d, cart)
	if err != nil {
		t.Fatal(err)
	}
	if r.DeliveryCents != 1200 || r.TotalCents != 3000+1200 {
		t.Errorf("delivery %d total %d", r.DeliveryCents, r.TotalCents)
	}
}

// A page opened before the cake became a product is told to reload.
func TestAnOldCakeSelectionIsRefused(t *testing.T) {
	if _, err := ComputeCart(bakery(), Cart{Selection: Selection{WeightG: 1500, TierCount: 1}}); err == nil {
		t.Error("the old cake selection was accepted")
	}
}
