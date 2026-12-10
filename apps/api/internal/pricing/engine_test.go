package pricing_test

import (
	"encoding/json"
	"errors"
	"os"
	"slices"
	"strings"
	"testing"

	"meucake/api/internal/catalog"
	"meucake/api/internal/pricing"
)

func fictitious(t *testing.T) catalog.Document {
	t.Helper()
	raw, err := os.ReadFile("../../../../docs/product/catalogo-ficticio.json")
	if err != nil {
		t.Fatal(err)
	}
	var d catalog.Document
	if err := json.Unmarshal(raw, &d); err != nil {
		t.Fatal(err)
	}
	d.Normalize()
	if err := d.Valid(); err != nil {
		t.Fatal(err)
	}
	return d
}

func cake(weightG, tiers int) pricing.Selection {
	s := pricing.Selection{WeightG: weightG, TierCount: tiers, Shape: "round", FrostingID: "chantilly", ColorID: "marfim", FinishID: "liso",
		Decorations: []pricing.Item{{ID: "morangos"}}}
	for range tiers {
		s.Tiers = append(s.Tiers, pricing.Tier{SpongeID: "baunilha", FillingIDs: []string{"brigadeiro"}})
	}
	return s
}

func compute(t *testing.T, d catalog.Document, s pricing.Selection) pricing.Result {
	t.Helper()
	r, err := pricing.Compute(&d, s)
	if err != nil {
		t.Fatal(err)
	}
	return r
}

// The same values the design prototype shows.
func TestFictitiousCatalogue(t *testing.T) {
	d := fictitious(t)
	for _, c := range []struct {
		weightG               int
		tiers                 int
		total, floor, ceiling int64
		weight, servings      int
		lead, points          int
	}{
		{1500, 1, 16250, 14975, 17525, 1500, 15, 3, 1},
		{3500, 2, 36250, 33275, 39225, 3500, 35, 5, 2},
		{6000, 3, 61500, 56400, 66600, 6000, 60, 7, 3},
	} {
		r := compute(t, d, cake(c.weightG, c.tiers))
		got := []int64{r.TotalCents, r.Terms.FloorCents, r.Terms.CeilingCents, int64(r.WeightG), int64(r.Servings), int64(r.LeadDays), int64(r.Points)}
		want := []int64{c.total, c.floor, c.ceiling, int64(c.weight), int64(c.servings), int64(c.lead), int64(c.points)}
		if !slices.Equal(got, want) {
			t.Errorf("%d g, %d tiers: %v, want %v", c.weightG, c.tiers, got, want)
		}
		if !r.Complete || r.Partial {
			t.Errorf("%d g: complete=%v partial=%v", c.weightG, r.Complete, r.Partial)
		}
	}
}

// docs/discovery/03 §9.
func TestWeightExample(t *testing.T) {
	d := fictitious(t)
	cents := func(v int64) *int64 { return &v }
	d.BasePerKgCents = cents(9000)
	d.Options[catalog.Filling] = []catalog.Option{{ID: "especial", Name: "Especial", Active: true, Charge: catalog.PerKg, PriceCents: cents(1200)}}
	d.Options[catalog.Decoration] = []catalog.Option{
		{ID: "extra", Name: "Extra", Active: true, Charge: catalog.Fixed, PriceCents: cents(800)},
		{ID: "doces", Name: "Doces", Active: true, Charge: catalog.PerUnit, PriceCents: cents(450), MaxQuantity: 50},
		{ID: "topper", Name: "Topper", Active: true, Charge: catalog.Fixed, PriceCents: cents(2500)},
	}
	d.Zones = []catalog.Zone{{ID: "a", Name: "A", Active: true, FeeCents: cents(1800)}}
	s := cake(2500, 1)
	s.Tiers[0].FillingIDs = []string{"especial"}
	s.Decorations = []pricing.Item{{ID: "extra"}, {ID: "doces", Quantity: 12}, {ID: "topper"}}
	s.Delivery, s.ZoneID = true, "a"

	r := compute(t, d, s)
	if r.TotalCents != 36000 || r.Terms.FloorCents != 33450 || r.Terms.CeilingCents != 38550 ||
		r.Terms.MinWeightG != 2250 || r.Terms.MaxWeightG != 2750 {
		t.Errorf("total %d, terms %+v", r.TotalCents, r.Terms)
	}
	if got := pricing.TotalAt(r, 2630); got != 37326 {
		t.Errorf("at 2630 g: %d, want 37326", got)
	}

	d.Policy.Mode = catalog.FixedPrice
	r = compute(t, d, s)
	if r.Terms.FloorCents != 36000 || r.Terms.CeilingCents != 36000 || pricing.TotalAt(r, 2900) != 36000 {
		t.Errorf("fixed price moved with weight: %+v", r.Terms)
	}

	for _, n := range []int{0, -1, 51} {
		s.Decorations[1].Quantity = n
		if _, err := pricing.Compute(&d, s); err == nil {
			t.Errorf("quantity %d accepted", n)
		}
	}
}

func TestRoundingPerLine(t *testing.T) {
	d := fictitious(t)
	price := int64(8990)
	d.BasePerKgCents = &price
	d.Sizing.StepG = 250
	s := cake(1250, 1)
	s.Decorations = nil
	if r := compute(t, d, s); r.TotalCents != 11238 { // 11237,5 rounds up
		t.Errorf("total = %d, want 11238", r.TotalCents)
	}
}

func TestTierFlavoursAndAllergens(t *testing.T) {
	d := fictitious(t)
	set := func(group, id string, contains, may []string) {
		for i := range d.Options[group] {
			if o := &d.Options[group][i]; o.ID == id {
				o.Contains, o.MayContain, o.Reviewed = contains, may, true
			}
		}
	}
	set(catalog.Sponge, "baunilha", []string{"gluten", "ovos"}, []string{"soja"})
	set(catalog.Sponge, "red-velvet", []string{"gluten", "soja"}, nil)
	s := cake(3500, 2)
	s.Tiers[1] = pricing.Tier{SpongeID: "red-velvet", FillingIDs: []string{"brigadeiro", "morango"}}
	r := compute(t, d, s)
	// 36250 plus 1200/kg (sponge) and 1000/kg (filling) on the 1,4 kg tier.
	if r.TotalCents != 36250+1680+1400 {
		t.Errorf("total = %d", r.TotalCents)
	}
	if !slices.Equal(r.TierAllergens[0].MayContain, []string{"soja"}) || !slices.Equal(r.Allergens.Contains, []string{"gluten", "ovos", "soja"}) ||
		len(r.Allergens.MayContain) != 0 {
		t.Errorf("allergens: whole %+v, tiers %+v", r.Allergens, r.TierAllergens)
	}
	// Brigadeiro was never reviewed: the lists must be flagged as incomplete.
	if !r.Allergens.Unknown {
		t.Error("unreviewed edible items reported as known")
	}

	d.SingleFlavor = true
	if _, err := pricing.Compute(&d, s); err == nil {
		t.Error("different flavours accepted in a single-flavour shop")
	}
}

func TestPartialAndPending(t *testing.T) {
	d := fictitious(t)
	r := compute(t, d, pricing.Selection{WeightG: 3500, TierCount: 2, Shape: "square"})
	if r.Complete || len(r.Missing) != 6 || r.TotalCents != 29750+3000 {
		t.Errorf("empty cake: total %d, missing %v", r.TotalCents, r.Missing)
	}
	for _, zone := range []string{"outras", ""} {
		s := cake(1500, 1)
		s.Delivery, s.ZoneID = true, zone
		r := compute(t, d, s)
		if !r.Partial || r.DeliveryCents != 0 || !strings.Contains(r.Terms.Text, "ainda vai calcular") {
			t.Errorf("zone %q: %+v", zone, r)
		}
	}
}

func TestRefusedChoices(t *testing.T) {
	d := fictitious(t)
	d.Options[catalog.Sponge][1].Active = false
	d.Sizing.Tiers[2].Active = false
	for name, change := range map[string]func(*pricing.Selection){
		"unknown tiers":    func(s *pricing.Selection) { s.TierCount = 5 },
		"inactive tiers":   func(s *pricing.Selection) { s.TierCount, s.WeightG = 3, 6000 },
		"too light":        func(s *pricing.Selection) { s.TierCount = 2 },
		"off the step":     func(s *pricing.Selection) { s.WeightG = 1250 },
		"over the maximum": func(s *pricing.Selection) { s.WeightG = 6500 },
		"no weight":        func(s *pricing.Selection) { s.WeightG = 0 },
		"unknown shape":    func(s *pricing.Selection) { s.Shape = "heart" },
		"extra tier":       func(s *pricing.Selection) { s.Tiers = append(s.Tiers, s.Tiers[0]) },
		"inactive sponge":  func(s *pricing.Selection) { s.Tiers[0].SpongeID = "chocolate" },
		"three fillings":   func(s *pricing.Selection) { s.Tiers[0].FillingIDs = []string{"brigadeiro", "ninho", "morango"} },
		"repeated filling": func(s *pricing.Selection) { s.Tiers[0].FillingIDs = []string{"ninho", "ninho"} },
		"wrong group":      func(s *pricing.Selection) { s.FinishID = "morangos" },
		"repeated deco":    func(s *pricing.Selection) { s.Decorations = []pricing.Item{{ID: "vela"}, {ID: "vela"}} },
		"unknown zone":     func(s *pricing.Selection) { s.Delivery, s.ZoneID = true, "lua" },
	} {
		s := cake(1500, 1)
		change(&s)
		var choice *pricing.ChoiceError
		if _, err := pricing.Compute(&d, s); !errors.As(err, &choice) {
			t.Errorf("%s: %v", name, err)
		}
	}

	// A missing price is never zero.
	d.Options[catalog.Sponge][0].PriceCents = nil
	if _, err := pricing.Compute(&d, cake(1500, 1)); err == nil {
		t.Error("unpriced option was sold")
	}
}

func TestPublicationRules(t *testing.T) {
	d := fictitious(t)
	var v *catalog.ValidationError
	if err := d.Publishable(); !errors.As(err, &v) {
		t.Fatalf("unreviewed allergens published: %v", err)
	}
	for _, g := range catalog.Groups {
		for i := range d.Options[g.Key] {
			d.Options[g.Key][i].Reviewed = true
		}
	}
	if err := d.Publishable(); err != nil {
		t.Fatal(err)
	}
	d.Options[catalog.Finish][0].PriceCents = nil
	if d.Publishable() == nil {
		t.Error("published without a price")
	}
	template := catalog.Template()
	if err := template.Valid(); err != nil {
		t.Fatalf("template: %v", err)
	}
	if template.Publishable() == nil {
		t.Error("the template, with no prices, can be published")
	}
	offered := fictitious(t)
	out, _ := json.Marshal(offered.Offered())
	for _, secret := range []string{`"priceCents":8`, `"priceCents":1`, `"feeCents":1`, `"basePerKgCents":8`} {
		if strings.Contains(string(out), secret) {
			t.Errorf("the customer's catalogue carries prices: %s", secret)
		}
	}
}
