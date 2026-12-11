package catalog

import (
	"encoding/json"
	"strings"
	"testing"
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

func TestProductsAreCheckedAndOrdered(t *testing.T) {
	for name, enabled := range map[string][]string{
		"unknown":        {FestiveCake, "pizza"},
		"not built yet":  {FestiveCake, SavoryPack},
		"only not built": {SimpleCake},
	} {
		d := Template()
		d.Products.Enabled = enabled
		if err := d.Valid(); err == nil {
			t.Errorf("%s: expected a problem", name)
		}
	}
	d := Template()
	d.Products.Enabled = []string{FestiveCake, FestiveCake}
	if err := d.Valid(); err != nil {
		t.Fatalf("repeats are dropped, not refused: %v", err)
	}
	if len(d.Products.Enabled) != 1 {
		t.Errorf("repeats kept: %v", d.Products.Enabled)
	}
}

func TestProductsReachCustomersAndShowAsAChange(t *testing.T) {
	d := Template()
	if got := d.Offered().Products.Enabled; len(got) != 1 || got[0] != FestiveCake {
		t.Errorf("customers should see the products: %v", got)
	}
	live, next := Template(), Template()
	next.Products.Enabled = []string{FestiveCake, Item}
	if got := Pending(&live, &next); len(got) != 1 || got[0].Group != "rules" {
		t.Errorf("a products change is a pending change: %+v", got)
	}
}
