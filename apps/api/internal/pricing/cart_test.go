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
