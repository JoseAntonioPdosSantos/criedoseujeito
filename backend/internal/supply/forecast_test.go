package supply

import (
	"testing"

	"criedoseujeito/api/internal/costing"
)

func line(ref, id, qty, unit, corr string) costing.Line {
	return costing.Line{Ref: ref, RefID: id, Qty: qty, Unit: unit, Correction: corr}
}

// A sheet is taken apart into supplies, recipes included, and what cannot be known is said to be unknown.
func TestSheetsAreTakenApartIntoSupplies(t *testing.T) {
	manual := int64(100)
	dough := costing.Sheet{ID: "dough", Kind: costing.Recipe, OutputQty: "2", OutputUnit: "kg", Lines: []costing.Line{
		line(costing.RefIngredient, "flour", "1", "kg", "100"),
		line(costing.RefIngredient, "milk", "500", "ml", "110"),
	}}
	s := &sheets{byID: map[string]costing.Sheet{"dough": dough, "bought": {ID: "bought", ManualCostCents: &manual, OutputQty: "1", OutputUnit: "un"}}, memo: map[string]quantities{}}
	q, err := s.of(costing.Sheet{ID: "cake", Lines: []costing.Line{
		line(costing.RefSheet, "dough", "500", "g", "100"),
		line(costing.RefIngredient, "flour", "100", "g", "100"),
	}}, 0)
	if err != nil || q.state != costing.Complete {
		t.Fatalf("%v %v", q.state, err)
	}
	// A quarter of the dough: 250 g of flour and 137.5 ml of milk, in millionths; and 100 g of flour on top.
	if q.of["flour"] != 350_000_000 || q.of["milk"] != 137_500_000 {
		t.Errorf("%v", q.of)
	}
	q, err = s.of(costing.Sheet{ID: "topped", Lines: []costing.Line{
		line(costing.RefSheet, "bought", "1", "un", "100"), line(costing.RefIngredient, "sugar", "10", "g", "100"),
	}}, 0)
	if err != nil || q.state != costing.Partial || q.of["sugar"] != 10_000_000 {
		t.Errorf("manual cost inside: %v %v %v", q.state, q.of, err)
	}
	if q, _ := s.of(costing.Sheet{ID: "fixed", ManualCostCents: &manual}, 0); q.state != costing.Unavailable {
		t.Errorf("manual cost: %v", q.state)
	}
}

func TestPacksRespectTheMinimumAndUnknownFreightLeavesNoTotal(t *testing.T) {
	freight := int64(1500)
	terms := Terms{PackMilli: 5_000_000, PriceCents: 3000, MinPacks: 2, FreightCents: &freight}
	if got := terms.Cost(1_000_000); got.Packs != 2 || *got.TotalCents != 7500 {
		t.Errorf("%+v", got)
	}
	if got := terms.Cost(11_000_000); got.Packs != 3 || got.GoodsCents != 9000 {
		t.Errorf("%+v", got)
	}
	terms.FreightCents = nil
	if got := terms.Cost(1); got.TotalCents != nil {
		t.Errorf("%+v", got)
	}
	if got := Amount(1_500_000, costing.Mass); got != "1,5 kg" {
		t.Error(got)
	}
	if got := Amount(250_000, costing.Volume); got != "250 ml" {
		t.Error(got)
	}
}
