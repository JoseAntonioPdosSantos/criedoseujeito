package catalog

import (
	"encoding/json"
	"strings"
	"testing"

	"criedoseujeito/api/internal/product"
)

// A catalogue saved before products existed sold the festive cake, which is now
// a product like the others, on.
func TestAnOldCatalogueSellsItsCake(t *testing.T) {
	var d Document
	raw := `{"policy":{"mode":"by_weight","toleranceBps":1000},"basePerKgCents":9000,"shapes":["round"],"maxFillings":1,
	  "options":{"sponge":[{"id":"a","name":"Baunilha","active":true,"charge":"per_kg","priceCents":0,"look":"vanilla"}]}}`
	if err := json.Unmarshal([]byte(raw), &d); err != nil {
		t.Fatal(err)
	}
	d.Normalize()
	if len(d.ProductTypes) != 1 || d.ProductTypes[0].ID != LegacyCake || !d.ProductTypes[0].Active || len(d.Products.Enabled) != 0 {
		t.Fatalf("enabled %v, products %+v", d.Products.Enabled, d.ProductTypes)
	}
}

// A new shop starts with no product of its own, and cannot publish until it sells one.
func TestANewShopSellsNothingYet(t *testing.T) {
	d := NewDocument(Policy{Mode: ByWeight, ToleranceBps: 1000})
	if len(d.ProductTypes) != 0 {
		t.Fatalf("products: %+v", d.ProductTypes)
	}
	if err := d.Valid(); err != nil {
		t.Fatalf("a draft: %v", err)
	}
	if err := d.Publishable(); err == nil || !strings.Contains(err.Error(), "ao menos um produto") {
		t.Errorf("publishing nothing: %v", err)
	}
}

// A catalogue saved with the fixed kinds becomes products of the engine, once and without losing anything.
func TestFixedKindsBecomeProducts(t *testing.T) {
	var d Document
	raw := `{"products":{"enabled":["festive_cake","simple_cake","savory_pack","item"]},
	  "simpleCakes":{"flavors":[{"id":"fuba","name":"Fubá","active":true,"edible":true,"allergensReviewed":true,"contains":["gluten"]}],
	    "sizes":[{"id":"p","name":"Pequeno","active":true,"priceCents":2500,"slices":8}],"toppings":[],"maxQuantity":5,"points":2},
	  "savory":{"kinds":[{"id":"coxinha","name":"Coxinha","active":true,"category":"Fritos"}],"packSize":100,"priceCents":12000,"maxPacks":3,"maxKinds":4,"stepPerKind":25},
	  "shelf":{"items":[{"id":"pao","name":"Pão","active":true,"priceCents":150,"min":6,"step":6,"max":60}]}}`
	if err := json.Unmarshal([]byte(raw), &d); err != nil {
		t.Fatal(err)
	}
	d.Normalize()
	if len(d.ProductTypes) != 3 || d.ProductTypes[0].ID != LegacySimple || !d.ProductTypes[0].Active {
		t.Fatalf("products: %+v", d.ProductTypes)
	}
	if len(d.Products.Enabled) != 0 {
		t.Errorf("no fixed kind stays: %q", d.Products.Enabled)
	}
	if len(d.Simple.Flavors)+len(d.Savory.Kinds)+len(d.Shelf.Items) != 0 {
		t.Error("the old blocks must be emptied: one source of truth")
	}
	savory := d.ProductTypes[1]
	if savory.Lot == nil || savory.Lot.Size != 100 || *savory.BaseCents != 12000 || savory.Attributes[0].Options[0].Category != "Fritos" {
		t.Errorf("savoury: %+v", savory)
	}
	again, _ := json.Marshal(d)
	var back Document
	_ = json.Unmarshal(again, &back)
	back.Normalize()
	if len(back.ProductTypes) != 3 {
		t.Errorf("normalizing twice must not add products: %d", len(back.ProductTypes))
	}
}

// A shop that sold only savouries goes on selling only them: the festive cake does not come back.
func TestAShopWithoutTheFestiveCakeStaysWithout(t *testing.T) {
	var d Document
	raw := `{"products":{"enabled":["savory_pack"]},"savory":{"kinds":[{"id":"coxinha","name":"Coxinha","active":true}],"packSize":100,"priceCents":9000,"maxPacks":2,"maxKinds":3,"stepPerKind":25}}`
	if err := json.Unmarshal([]byte(raw), &d); err != nil {
		t.Fatal(err)
	}
	d.Normalize()
	if d.Products.Sells(FestiveCake) || len(d.ProductTypes) != 1 || !d.ProductTypes[0].Active {
		t.Fatalf("enabled %v, products %+v", d.Products.Enabled, d.ProductTypes)
	}
}

// A product that is on must be priced before it can be published.
func TestAConvertedProductMustBeCompleteToPublish(t *testing.T) {
	d := NewDocument(Policy{Mode: ByWeight, ToleranceBps: 1000})
	d.ProductTypes = d.LegacyProducts()
	d.ProductTypes[1].Active = true
	d.ProductTypes[1].Attributes[0].Options = []product.Option{{ID: "coxinha", Name: "Coxinha", Active: true, Charge: product.Fixed, Contains: []string{}, MayContain: []string{}}}
	if err := d.Publishable(); err == nil {
		t.Error("a savoury pack without a price was publishable")
	}
}
