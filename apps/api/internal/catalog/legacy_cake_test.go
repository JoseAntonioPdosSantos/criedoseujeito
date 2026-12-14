package catalog_test

import (
	"encoding/json"
	"os"
	"slices"
	"strconv"
	"testing"

	"criedoseujeito/api/internal/catalog"
	"criedoseujeito/api/internal/product"
)

// The converted cake must sell exactly what the fixed one sold, at every weight
// and number of tiers. testdata holds the numbers the old engine gave before it
// was removed, for the same choices.
func TestTheConvertedCakeKeepsPriceAndRules(t *testing.T) {
	old := fictitious(t)
	cake := old.LegacyCakeProduct()
	cake.Active = true
	if err := product.Check(cake, true, product.Vocab{Looks: catalog.Looks, Allergens: catalog.Allergens}); err != nil {
		t.Fatal(err)
	}
	var golden map[string]*struct {
		Total, Floor, Ceiling int64
		Lead, Points          int
		Partial, Unknown      bool
		Contains              []string
	}
	raw, err := os.ReadFile("testdata/bolo_antigo.json")
	if err != nil {
		t.Fatal(err)
	}
	if err := json.Unmarshal(raw, &golden); err != nil || len(golden) == 0 {
		t.Fatal(err)
	}
	ids := func(group string) []string {
		var out []string
		for _, o := range old.Options[group] {
			if o.Active {
				out = append(out, o.ID)
			}
		}
		return out
	}
	n := 0
	for tiers := 1; tiers <= 3; tiers++ {
		for weight := old.Sizing.MinG; weight <= old.Sizing.MaxG; weight += old.Sizing.StepG {
			n++
			pick := func(group string) string { l := ids(group); return l[n%len(l)] }
			sponge, filling := pick(catalog.Sponge), pick(catalog.Filling)
			next := product.Selection{Quantity: 1, Tiers: tiers, Answers: []product.Answer{
				{Attr: "tamanho", Options: []product.Chosen{{ID: "g" + strconv.Itoa(weight)}}},
				{Attr: "formato", Options: []product.Chosen{{ID: old.Shapes[n%len(old.Shapes)]}}},
				{Attr: "cobertura", Options: []product.Chosen{{ID: pick(catalog.Frosting)}}},
				{Attr: "cor", Options: []product.Chosen{{ID: pick(catalog.Color)}}},
				{Attr: "acabamento", Options: []product.Chosen{{ID: pick(catalog.Finish)}}},
			}}
			deco := product.Chosen{ID: pick(catalog.Decoration)}
			for _, o := range old.Options[catalog.Decoration] {
				if o.ID == deco.ID && o.Charge == catalog.PerUnit {
					deco.Quantity = 1
				}
			}
			next.Answers = append(next.Answers, product.Answer{Attr: "decoracao", Options: []product.Chosen{deco}})
			flavours := 1
			if !old.SingleFlavor && cake.Tiers != nil {
				flavours = tiers
			}
			for tier := range flavours {
				next.Answers = append(next.Answers, product.Answer{Attr: "massa", Tier: tier, Options: []product.Chosen{{ID: sponge}}},
					product.Answer{Attr: "recheio", Tier: tier, Options: []product.Chosen{{ID: filling}}})
			}
			want := golden[strconv.Itoa(weight)+"x"+strconv.Itoa(tiers)]
			got, err := product.Compute(cake, next, catalog.Allergens)
			if (want == nil) != (err != nil) {
				t.Fatalf("%d g, %d tiers: old sold %v, new %v", weight, tiers, want != nil, err)
			}
			if want == nil {
				continue
			}
			if got.TotalCents != want.Total || got.LeadDays != want.Lead || got.Points != want.Points || got.Partial != want.Partial || !got.Complete ||
				got.Terms.FloorCents != want.Floor || got.Terms.CeilingCents != want.Ceiling ||
				!slices.Equal(got.Allergens.Contains, want.Contains) || got.Allergens.Unknown != want.Unknown {
				t.Fatalf("%d g, %d tiers:\nold %+v\nnew %+v", weight, tiers, *want, got)
			}
		}
	}
}

// fictitious is a catalogue as saved before the cake became a product: read
// without Normalize, which would convert it.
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
	return d
}

// A shop that had the fixed cake and also copied the library's model ends with one.
func TestAShopNeverKeepsTwoCakes(t *testing.T) {
	models, err := product.Templates()
	if err != nil {
		t.Fatal(err)
	}
	for _, priced := range []bool{false, true} {
		d := fictitious(t)
		copy := models[0].Clone()
		if priced {
			v := int64(12000)
			copy.BasePerKgCents = &v
		}
		d.ProductTypes = []product.Type{copy}
		d.Normalize()
		d.Normalize() // once converted, nothing moves again
		var cakes []product.Type
		for _, p := range d.ProductTypes {
			if p.ID == catalog.LegacyCake {
				cakes = append(cakes, p)
			}
		}
		if len(cakes) != 1 || !cakes[0].Active || d.Products.Sells(catalog.FestiveCake) || len(d.Options[catalog.Sponge]) != 0 {
			t.Fatalf("priced %v: %d cakes, %+v", priced, len(cakes), d.Products)
		}
		if kept := cakes[0].Origin != nil; kept != priced {
			t.Fatalf("priced %v: kept the copy = %v", priced, kept)
		}
	}
}
