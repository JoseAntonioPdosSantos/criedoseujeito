package pricing

import (
	"errors"
	"testing"

	"meucake/api/internal/catalog"
)

func money(v int64) *int64 { return &v }

func bakery() *catalog.Document {
	d := catalog.Template()
	d.Products.Enabled = []string{catalog.FestiveCake, catalog.SimpleCake, catalog.SavoryPack, catalog.Item}
	d.Simple.Flavors = []catalog.Entry{
		{ID: "fuba", Name: "Fubá", Active: true, Edible: true, Reviewed: true, Contains: []string{"gluten", "ovos"}},
		{ID: "cenoura", Name: "Cenoura", Active: true, Edible: true},
	}
	d.Simple.Sizes = []catalog.Entry{{ID: "p", Name: "Pequeno", Active: true, PriceCents: money(2500), Slices: 8}}
	d.Simple.Toppings = []catalog.Entry{{ID: "choc", Name: "Chocolate", Active: true, PriceCents: money(500), Edible: true, Reviewed: true, Contains: []string{"leite"}}}
	d.Savory.PriceCents = money(12000)
	d.Savory.StepPerKind = 25
	d.Savory.Kinds = []catalog.Entry{
		{ID: "coxinha", Name: "Coxinha", Active: true, Edible: true, Reviewed: true, Contains: []string{"gluten"}},
		{ID: "empada", Name: "Empada", Active: true, Edible: true, Reviewed: true, Contains: []string{"gluten", "leite"}},
	}
	d.Shelf.Items = []catalog.Entry{{ID: "pao", Name: "Pão", Active: true, PriceCents: money(150), Min: 6, Step: 6, Max: 60}}
	d.Normalize()
	return &d
}

func TestSimpleCakeIsPricedBySizeAndTopping(t *testing.T) {
	q, err := ComputeExtra(bakery(), ExtraSelection{Kind: catalog.SimpleCake, FlavorID: "fuba", SizeID: "p", ToppingID: "choc", Quantity: 2})
	if err != nil {
		t.Fatal(err)
	}
	if q.Total != 2*(2500+500) || !q.Complete {
		t.Errorf("total %d complete %v", q.Total, q.Complete)
	}
	if got := q.Allergens.Contains; len(got) != 3 {
		t.Errorf("flavour and topping allergens join: %v", got)
	}
	plain, _ := ComputeExtra(bakery(), ExtraSelection{Kind: catalog.SimpleCake, FlavorID: "fuba", SizeID: "p", Quantity: 1})
	if plain.Total != 2500 {
		t.Errorf("no topping: %d", plain.Total)
	}
}

func TestUnreviewedFlavourMakesAllergensUnknown(t *testing.T) {
	q, _ := ComputeExtra(bakery(), ExtraSelection{Kind: catalog.SimpleCake, FlavorID: "cenoura", SizeID: "p", Quantity: 1})
	if !q.Allergens.Unknown {
		t.Error("an edible flavour never reviewed must read as unknown")
	}
}

func TestSimpleCakeWithoutChoicesIsIncomplete(t *testing.T) {
	q, err := ComputeExtra(bakery(), ExtraSelection{Kind: catalog.SimpleCake, Quantity: 1})
	if err != nil || q.Complete || len(q.Missing) != 2 {
		t.Fatalf("%+v %v", q, err)
	}
}

func TestSavoryPackNeedsTheWholePackDivided(t *testing.T) {
	d := bakery()
	half, err := ComputeExtra(d, ExtraSelection{Kind: catalog.SavoryPack, Packs: 1, Kinds: []Item{{"coxinha", 50}}})
	if err != nil || half.Complete {
		t.Fatalf("half a pack is not complete: %+v %v", half, err)
	}
	full, err := ComputeExtra(d, ExtraSelection{Kind: catalog.SavoryPack, Packs: 2, Kinds: []Item{{"coxinha", 100}, {"empada", 100}}})
	if err != nil || !full.Complete || full.Total != 24000 {
		t.Fatalf("two packs, one price each: %+v %v", full, err)
	}
	for name, kinds := range map[string][]Item{
		"over":        {{"coxinha", 125}},
		"off the lot": {{"coxinha", 30}},
		"unknown":     {{"pizza", 25}},
		"repeated":    {{"coxinha", 25}, {"coxinha", 25}},
	} {
		if _, err := ComputeExtra(d, ExtraSelection{Kind: catalog.SavoryPack, Packs: 1, Kinds: kinds}); err == nil {
			t.Errorf("%s should be refused", name)
		}
	}
}

func TestSavoryKindsPerPackAreLimited(t *testing.T) {
	d := bakery()
	d.Savory.MaxKinds = 1
	_, err := ComputeExtra(d, ExtraSelection{Kind: catalog.SavoryPack, Packs: 1, Kinds: []Item{{"coxinha", 50}, {"empada", 50}}})
	var bad *ChoiceError
	if !errors.As(err, &bad) {
		t.Fatalf("two kinds in a pack of one kind: %v", err)
	}
}

func TestShelfItemsFollowTheirLots(t *testing.T) {
	d := bakery()
	q, err := ComputeExtra(d, ExtraSelection{Kind: catalog.Item, Items: []Item{{"pao", 12}}})
	if err != nil || q.Total != 1800 {
		t.Fatalf("%+v %v", q, err)
	}
	for _, n := range []int{5, 7, 66} {
		if _, err := ComputeExtra(d, ExtraSelection{Kind: catalog.Item, Items: []Item{{"pao", n}}}); err == nil {
			t.Errorf("%d breads should be refused", n)
		}
	}
}

func TestAProductTheShopDoesNotSellIsRefused(t *testing.T) {
	d := bakery()
	d.Products.Enabled = []string{catalog.FestiveCake}
	if _, err := ComputeExtra(d, ExtraSelection{Kind: catalog.Item, Items: []Item{{"pao", 6}}}); err == nil {
		t.Error("shelf is off")
	}
	if _, err := ComputeExtra(d, ExtraSelection{Kind: catalog.FestiveCake}); err == nil {
		t.Error("the festive cake is not an extra")
	}
}

func TestCartSumsLinesAndDelivery(t *testing.T) {
	d := bakery()
	fee := int64(800)
	d.Zones = []catalog.Zone{{ID: "centro", Name: "Centro", Active: true, FeeCents: &fee}}
	r, err := ComputeCart(d, Cart{
		Selection: Selection{Delivery: true, ZoneID: "centro"},
		Extras: []ExtraSelection{
			{Kind: catalog.SavoryPack, Packs: 1, Kinds: []Item{{"coxinha", 100}}},
			{Kind: catalog.Item, Items: []Item{{"pao", 6}}},
		},
	})
	if err != nil {
		t.Fatal(err)
	}
	if r.Cake != nil || r.TotalCents != 12000+900+800 || !r.Complete {
		t.Errorf("no cake: %+v", r)
	}
	if r.Points != d.Savory.Points+d.Shelf.Points || r.LeadDays < 1 {
		t.Errorf("points %d lead %d", r.Points, r.LeadDays)
	}
	if _, err := ComputeCart(d, Cart{}); err != nil {
		t.Fatal(err)
	}
	if empty, _ := ComputeCart(d, Cart{}); empty.Complete {
		t.Error("an empty cart is not complete")
	}
}

func TestSavoryCanBeSoldByTheLotFromAMinimumTotal(t *testing.T) {
	d := bakery()
	d.Savory.MinTotal = 50 // pack of 100 at R$ 120,00, lots of 25
	half, err := ComputeExtra(d, ExtraSelection{Kind: catalog.SavoryPack, Units: 50, Kinds: []Item{{"coxinha", 50}}})
	if err != nil || !half.Complete || half.Total != 6000 {
		t.Fatalf("50 savouries are half the price: %+v %v", half, err)
	}
	three, err := ComputeExtra(d, ExtraSelection{Kind: catalog.SavoryPack, Units: 75, Kinds: []Item{{"coxinha", 50}, {"empada", 25}}})
	if err != nil || !three.Complete || three.Total != 9000 {
		t.Fatalf("75 savouries: %+v %v", three, err)
	}
	more, err := ComputeExtra(d, ExtraSelection{Kind: catalog.SavoryPack, Units: 125, Kinds: []Item{{"coxinha", 100}, {"empada", 25}}})
	if err != nil || more.Total != 15000 {
		t.Fatalf("125 savouries: %+v %v", more, err)
	}
	for name, units := range map[string]int{"below the minimum": 25, "off the lot": 60, "over the most": 600} {
		if _, err := ComputeExtra(d, ExtraSelection{Kind: catalog.SavoryPack, Units: units, Kinds: []Item{{"coxinha", 25}}}); err == nil {
			t.Errorf("%s should be refused", name)
		}
	}
	if short, _ := ComputeExtra(d, ExtraSelection{Kind: catalog.SavoryPack, Units: 75, Kinds: []Item{{"coxinha", 50}}}); short.Complete {
		t.Error("the 75 must all be divided")
	}
	// An older cart that still names packs keeps working.
	old, err := ComputeExtra(d, ExtraSelection{Kind: catalog.SavoryPack, Packs: 1, Kinds: []Item{{"coxinha", 100}}})
	if err != nil || old.Total != 12000 {
		t.Fatalf("a pack: %+v %v", old, err)
	}
}

func TestSavoryWithoutAMinimumTotalSellsWholePacksOnly(t *testing.T) {
	d := bakery()
	if _, err := ComputeExtra(d, ExtraSelection{Kind: catalog.SavoryPack, Units: 50, Kinds: []Item{{"coxinha", 50}}}); err == nil {
		t.Fatal("half a pack is not sold unless the bakery says so")
	}
	if q, err := ComputeExtra(d, ExtraSelection{Kind: catalog.SavoryPack, Units: 200, Kinds: []Item{{"coxinha", 100}, {"empada", 100}}}); err != nil || q.Total != 24000 {
		t.Fatalf("units that make whole packs: %+v %v", q, err)
	}
}

func TestSavoryKindsFollowTheTotalAndTheLeastOfEach(t *testing.T) {
	d := bakery()
	d.Savory.MinTotal = 50
	d.Savory.MaxKinds = 4
	// 50 savouries with at least 25 of each: two kinds, never three.
	if _, err := ComputeExtra(d, ExtraSelection{Kind: catalog.SavoryPack, Units: 50, Kinds: []Item{{"coxinha", 25}, {"empada", 25}}}); err != nil {
		t.Fatalf("two kinds of 25 in 50: %v", err)
	}
	if _, err := ComputeExtra(d, ExtraSelection{Kind: catalog.SavoryPack, Units: 50, Kinds: []Item{{"coxinha", 25}, {"empada", 25}, {"risole", 25}}}); err == nil {
		t.Fatal("three kinds do not fit 50 at 25 each")
	}
	// A lower least lets more kinds in, but the shop's limit still counts in proportion.
	d.Savory.StepPerKind, d.Savory.MinPerKind = 5, 5
	if got := d.Savory.KindsAllowed(50); got != 2 {
		t.Fatalf("4 per 100 is 2 for 50, got %d", got)
	}
	if got, want := d.Savory.KindsAllowed(125), 5; got != want {
		t.Fatalf("125 savouries: %d kinds, want %d", got, want)
	}
}
