package catalog

import (
	"encoding/json"
	"strings"
	"testing"

	"meucake/api/internal/product"
)

func TestAnOldCatalogueSellsTheFestiveCake(t *testing.T) {
	var d Document
	if err := json.Unmarshal([]byte(`{"policy":{"mode":"by_weight","toleranceBps":1000}}`), &d); err != nil {
		t.Fatal(err)
	}
	d.Normalize()
	if got := strings.Join(d.Products.Enabled, ","); got != FestiveCake {
		t.Fatalf("default products: %q", got)
	}
	if !d.Products.Sells(FestiveCake) || d.Products.Sells(SavoryPack) {
		t.Errorf("Sells: %+v", d.Products)
	}
}

func TestProductsReachCustomersAndShowAsAChange(t *testing.T) {
	d := Template()
	if got := d.Offered().Products.Enabled; len(got) != 1 || got[0] != FestiveCake {
		t.Errorf("customers should see the products: %v", got)
	}
	live, next := Template(), Template()
	next.Products.Enabled = []string{}
	if got := Pending(&live, &next); len(got) != 1 || got[0].Group != "rules" {
		t.Errorf("a products change is a pending change: %+v", got)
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
	if got := strings.Join(d.Products.Enabled, ","); got != FestiveCake {
		t.Errorf("only the festive cake stays a fixed kind: %q", got)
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
	d := Template()
	d.ProductTypes = d.LegacyProducts()
	d.ProductTypes[1].Active = true
	d.ProductTypes[1].Attributes[0].Options = []product.Option{{ID: "coxinha", Name: "Coxinha", Active: true, Charge: product.Fixed, Contains: []string{}, MayContain: []string{}}}
	if err := d.Publishable(); err == nil {
		t.Error("a savoury pack without a price was publishable")
	}
}
