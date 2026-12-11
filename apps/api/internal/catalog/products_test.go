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
		"unknown": {FestiveCake, "pizza"},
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

func TestPendingMentionsOnlyProductsInUse(t *testing.T) {
	d := Template()
	for _, c := range Pending(nil, &d) {
		if c.Group == SimpleCake || c.Group == SavoryPack || c.Group == Item {
			t.Errorf("a product the shop does not sell is not a change: %+v", c)
		}
	}
	d.Products.Enabled = []string{FestiveCake, SavoryPack}
	d.Savory.Kinds = []Entry{{ID: "coxinha", Name: "Coxinha", Active: true}}
	found := false
	for _, c := range Pending(nil, &d) {
		found = found || c.Group == SavoryPack
	}
	if !found {
		t.Error("turning a product on is a change")
	}
}

func TestShelfAndPacksMustBeCompleteToPublish(t *testing.T) {
	d := Template()
	d.Products.Enabled = []string{FestiveCake, SavoryPack}
	d.BasePerKgCents = new(int64)
	for _, g := range Groups {
		for i := range d.Options[g.Key] {
			p := int64(0)
			d.Options[g.Key][i].PriceCents, d.Options[g.Key][i].Reviewed = &p, true
		}
	}
	err := d.Publishable()
	if err == nil || !strings.Contains(err.Error(), "salgados") && !strings.Contains(err.Error(), "Cento") {
		t.Fatalf("a pack with no price or kind cannot be sold: %v", err)
	}
	price := int64(12000)
	d.Savory.PriceCents = &price
	d.Savory.Kinds = []Entry{{ID: "coxinha", Name: "Coxinha", Active: true, Edible: true}}
	if err := d.Publishable(); err == nil || !strings.Contains(err.Error(), "revise os alergênicos") {
		t.Fatalf("an unreviewed savoury cannot be sold: %v", err)
	}
	d.Savory.Kinds[0].Reviewed = true
	if err := d.Publishable(); err != nil {
		t.Fatalf("complete: %v", err)
	}
	d.Products.Enabled = []string{SavoryPack} // no festive cake: its prices are not asked
	d.BasePerKgCents = nil
	if err := d.Publishable(); err != nil {
		t.Fatalf("a shop without cakes does not need cake prices: %v", err)
	}
}

func TestASavouryIsFiledUnderAKnownCategory(t *testing.T) {
	d := Template()
	d.Products.Enabled = []string{FestiveCake, SavoryPack}
	d.Savory.Kinds = []Entry{{ID: "coxinha", Name: "Coxinha", Active: true, Category: "Fritos", Edible: true, Reviewed: true}}
	if err := d.Valid(); err != nil {
		t.Fatalf("a known category: %v", err)
	}
	d.Savory.Kinds[0].Category = ""
	if err := d.Valid(); err != nil {
		t.Fatalf("no category is allowed (shown under Outros): %v", err)
	}
	d.Savory.Kinds[0].Category = "Congelados"
	if err := d.Valid(); err == nil || !strings.Contains(err.Error(), "categoria") {
		t.Fatalf("an unknown category must be refused, got %v", err)
	}
}

func TestTheMinimumTotalOfSavouriesFitsTheLots(t *testing.T) {
	for name, tc := range map[string]struct {
		total int
		ok    bool
	}{"half pack": {50, true}, "none": {0, true}, "off the lot": {30, false}, "over the most": {600, false}, "below a kind's least": {10, false}} {
		s := SavoryPacks{PackSize: 100, MaxPacks: 5, MaxKinds: 4, StepPerKind: 25, MinPerKind: 25, MinTotal: tc.total, LeadDays: 1}
		var p problems
		s.check(&p)
		if (len(p) == 0) != tc.ok {
			t.Errorf("%s: %v", name, p)
		}
	}
}
