package product_test

import (
	"strings"
	"testing"

	"criedoseujeito/api/internal/product"
)

func preset(id, name string, sel product.Selection) product.Preset {
	return product.Preset{ID: id, Name: name, Active: true, Selection: sel}
}

func TestAPresetOnlyPointsAtTheProductsOwnOptions(t *testing.T) {
	ty := traditional()
	ty.Presets = []product.Preset{
		preset("encanto", "Encanto de chocolate", order("m", "choco", "ganache")),
		preset("vazio", "Do seu jeito", product.Selection{}), // partial: the customer answers everything
	}
	if err := product.Check(ty, true, vocab); err != nil {
		t.Fatal(err)
	}
	if got := ty.Review(); len(got) != 0 {
		t.Fatalf("valid presets flagged: %v", got)
	}
	offered := ty.OfferPresets()
	if len(offered) != 2 {
		t.Fatalf("offered %d", len(offered))
	}
	// The estimate is the product's own: the same as building the same thing from scratch.
	want, err := product.Compute(ty, order("m", "choco", "ganache"), nil)
	if err != nil || !want.Complete {
		t.Fatalf("from scratch: %+v %v", want, err)
	}
	var enc product.Preset
	for _, p := range offered {
		if p.ID == "encanto" {
			enc = p
		}
	}
	if enc.EstimateCents == nil || *enc.EstimateCents != want.UnitCents || !enc.Complete {
		t.Errorf("estimate %v, want %d", enc.EstimateCents, want.UnitCents)
	}
	// An unfinished preset has no estimate: the price is not known yet, and it is not made up.
	for _, p := range offered {
		if p.ID == "vazio" && (p.EstimateCents != nil || p.Complete) {
			t.Errorf("an unfinished preset got an estimate: %+v", p)
		}
	}
}

func TestPriceChangesOfTheProductReachEveryPreset(t *testing.T) {
	ty := traditional()
	ty.Presets = []product.Preset{preset("a", "A", order("m", "choco", "ganache"))}
	before := *ty.OfferPresets()[0].EstimateCents
	// The shop raises the chocolate prices on the product, not on the preset.
	for i := range ty.Attributes {
		if ty.Attributes[i].ID != "sabor" {
			continue
		}
		for j := range ty.Attributes[i].Options {
			if ty.Attributes[i].Options[j].ID == "choco" {
				c := ty.Attributes[i].Options[j].Prices["m"]
				v := *c.Cents + 1000
				c.Cents = &v
				ty.Attributes[i].Options[j].Prices["m"] = c
			}
		}
	}
	if after := *ty.OfferPresets()[0].EstimateCents; after != before+1000 {
		t.Errorf("estimate %d after a 10,00 raise on the product, was %d", after, before)
	}
}

func TestAPresetThatPointsAtSomethingGoneNeedsReviewAndIsHidden(t *testing.T) {
	for name, change := range map[string]func(*product.Type){
		"option turned off": func(ty *product.Type) { ty.Attributes[1].Options[1].Active = false }, // choco
		"option removed":    func(ty *product.Type) { ty.Attributes[1].Options = ty.Attributes[1].Options[:1] },
		"product off":       func(ty *product.Type) { ty.Active = false },
		"attribute off":     func(ty *product.Type) { ty.Attributes[2].Active = false },
	} {
		ty := traditional()
		ty.Presets = []product.Preset{preset("a", "A", order("m", "choco", "ganache")), preset("b", "B", order("g", "cenoura", ""))}
		change(&ty)
		review := ty.Review()
		if review["a"] == "" {
			t.Errorf("%s: the preset that points at it is not flagged", name)
		}
		for _, p := range ty.OfferPresets() {
			if p.ID == "a" {
				t.Errorf("%s: the customer would see a broken preset", name)
			}
		}
		// Saving and publishing the product is never refused because of a preset.
		if err := product.Check(ty, false, vocab); err != nil && strings.Contains(err.Error(), "modelo") {
			t.Errorf("%s: a stale preset blocked the product: %v", name, err)
		}
	}
	// The untouched one stays on offer.
	ty := traditional()
	ty.Presets = []product.Preset{preset("b", "B", order("g", "cenoura", ""))}
	ty.Attributes[1].Options[1].Active = false
	if len(ty.OfferPresets()) != 1 {
		t.Error("an unrelated change hid a good preset")
	}
}

func TestPresetsMustBeWellFormedAndInactiveOnesAreNotOffered(t *testing.T) {
	ty := traditional()
	long := strings.Repeat("x", 400)
	bad := []product.Preset{
		preset("Bad ID", "Nome", product.Selection{}), preset("ok", "  ", product.Selection{}),
		preset("a", "Igual", product.Selection{}), preset("b", "igual!", product.Selection{}),
		{ID: "c", Name: "Longo", Summary: long},
	}
	for _, p := range bad {
		ty.Presets = []product.Preset{p}
		if len(ty.Presets) == 1 && (p.ID == "a" || p.ID == "b") {
			continue
		}
		if err := product.Check(ty, false, vocab); err == nil {
			t.Errorf("accepted %+v", p)
		}
	}
	ty.Presets = []product.Preset{bad[2], bad[3]}
	if err := product.Check(ty, false, vocab); err == nil {
		t.Error("two presets with the same name were accepted")
	}
	off := preset("off", "Desligado", order("m", "choco", ""))
	off.Active = false
	ty.Presets = []product.Preset{off}
	if len(ty.OfferPresets()) != 0 {
		t.Error("an inactive preset was offered")
	}
}

func TestOrderOfPresetsFeaturedFirstThenPosition(t *testing.T) {
	ty := traditional()
	a, b, c := preset("a", "A", product.Selection{}), preset("b", "B", product.Selection{}), preset("c", "C", product.Selection{})
	a.Position, b.Position, c.Position, c.Featured = 2, 1, 3, true
	ty.Presets = []product.Preset{a, b, c}
	var ids []string
	for _, p := range ty.OfferPresets() {
		ids = append(ids, p.ID)
	}
	if strings.Join(ids, "") != "cba" {
		t.Errorf("order %v", ids)
	}
}

func TestChoosingAPresetNeverChangesIt(t *testing.T) {
	ty := traditional()
	ty.Presets = []product.Preset{preset("a", "A", order("m", "choco", "ganache"))}
	got := ty.OfferPresets()[0]
	got.Selection.Answers[0].Options[0].ID = "g" // what a customer's edit would do to a shared slice
	if ty.Presets[0].Selection.Answers[0].Options[0].ID == "g" {
		t.Error("the stored preset shares memory with what the customer edits")
	}
}

func TestAPresetNeedNotStateTheQuantityOrTheTiers(t *testing.T) {
	ty := traditional()
	ty.Tiers = &product.TierRange{Min: 2, Max: 3}
	ty.Quantity = product.Quantity{Min: 2, Max: 5, Step: 1}
	ty.Presets = []product.Preset{preset("a", "A", product.Selection{})}
	got := ty.OfferPresets()
	if len(got) != 1 || got[0].Selection.Quantity != 2 || got[0].Selection.Tiers != 2 {
		t.Fatalf("a preset of a tiered product was refused or lost its defaults: %+v", got)
	}
	if ty.Presets[0].Selection.Tiers != 0 || ty.Presets[0].Selection.Quantity != 0 {
		t.Error("the stored preset was changed by offering it")
	}
}
