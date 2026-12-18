package catalog_test

import (
	"encoding/json"
	"slices"
	"strings"
	"testing"

	"criedoseujeito/api/internal/catalog"
	"criedoseujeito/api/internal/product"
)

func modelsOfTheLibrary(t *testing.T) []catalog.Model {
	t.Helper()
	list, err := product.Templates()
	if err != nil {
		t.Fatal(err)
	}
	var out []catalog.Model
	for _, tpl := range list {
		out = append(out, catalog.Model{Key: tpl.Key, Name: tpl.Name, Summary: tpl.Summary, Version: tpl.Version, Type: tpl.Type})
	}
	return out
}

func TestCopiedModelsStartOffAndNeverBlockPublishing(t *testing.T) {
	d := catalog.NewDocument(catalog.Policy{Mode: catalog.ByWeight, ToleranceBps: 1000})
	base := d
	for _, m := range modelsOfTheLibrary(t) {
		if !d.AddModel(m) {
			t.Fatalf("%s not added", m.Key)
		}
	}
	if len(d.ProductTypes) != 7 || d.AddModel(modelsOfTheLibrary(t)[0]) {
		t.Fatalf("copies: %d (and a second copy of one must be refused)", len(d.ProductTypes))
	}
	latest := map[string]int{}
	for _, m := range modelsOfTheLibrary(t) {
		latest[m.Key] = m.Version
	}
	for _, p := range d.ProductTypes {
		if p.Active || p.Origin == nil || p.Origin.Version != latest[p.ID] {
			t.Errorf("%s: a copy starts off and remembers its origin: %+v", p.ID, p.Origin)
		}
	}
	if err := d.Valid(); err != nil {
		t.Fatalf("a draft with copies: %v", err)
	}
	// Publishing asks nothing of a product that is off.
	pubBefore, pubAfter := base.Publishable() != nil, d.Publishable() != nil
	if pubBefore != pubAfter {
		t.Errorf("copies changed whether the shop can publish: %v then %v (%v)", pubBefore, pubAfter, d.Publishable())
	}
	// Turned on, a copy starts every option at R$ 0,00 (nothing is left unpriced), but it is still
	// not sold until the shop has said what is in each food.
	d.ProductTypes[0].Active = true
	err := d.Publishable()
	if err == nil || !strings.Contains(err.Error(), "revise os alergênicos") || strings.Contains(err.Error(), "falta o preço") {
		t.Errorf("a copy that is on starts priced at zero and waits for the allergen review: %v", err)
	}
	// The document keeps them across a save and a load.
	raw, _ := json.Marshal(d)
	var back catalog.Document
	if err := json.Unmarshal(raw, &back); err != nil || len(back.ProductTypes) != 7 || back.ProductTypes[0].Origin == nil {
		t.Errorf("round trip: %v", err)
	}
	// Customers are shown only what is on, and without the shop's prices.
	offered := d.Offered()
	if len(offered.ProductTypes) != 1 || offered.ProductTypes[0].BaseCents != nil {
		t.Errorf("the public catalogue carries the products that are on, without prices: %+v", offered.ProductTypes)
	}
	for _, a := range offered.ProductTypes[0].Attributes {
		for _, o := range a.Options {
			if o.PriceCents != nil {
				t.Fatalf("price of %q reached the public catalogue", o.Name)
			}
		}
	}
	// Entries tell what the shop has.
	models := modelsOfTheLibrary(t)
	models[1].Version++ // bolo-tradicional
	entries := d.Entries(models)
	states := map[string]string{}
	for _, e := range entries {
		states[e.Key] = e.State
	}
	if states["bolo-tradicional"] != catalog.ModelUpdate || states["bolo-caseiro"] != catalog.ModelCurrent {
		t.Errorf("states: %v", states)
	}
	d.ProductTypes = slices.DeleteFunc(d.ProductTypes, func(p product.Type) bool { return p.ID == "bolo-baby" })
	for _, e := range d.Entries(models) {
		if e.Key == "bolo-baby" && e.State != catalog.ModelNew {
			t.Errorf("a model the shop removed: %+v", e)
		}
	}
}

func TestOnSaleListsTheProductsSwitchedOnAndWhatStillMissesSomething(t *testing.T) {
	d := catalog.NewDocument(catalog.Policy{Mode: catalog.ByWeight, ToleranceBps: 1000})
	for _, m := range modelsOfTheLibrary(t) {
		d.AddModel(m)
	}
	if list := d.OnSale(); len(list) != 0 {
		t.Errorf("nothing is on sale: %+v", list)
	}
	d.ProductTypes[2].Active, d.ProductTypes[1].Active = true, true
	list := d.OnSale()
	if len(list) != 2 || list[0].ID != d.ProductTypes[1].ID || list[1].ID != d.ProductTypes[2].ID || !list[0].Pending {
		t.Errorf("on sale: %+v", list)
	}
}

// The database cannot hold a NUL, and a heading spelled two ways would split the
// shop window in two: the first is refused, the second is made one.
func TestTextTheDatabaseCannotHoldAndHeadingsSpelledTwoWays(t *testing.T) {
	d := catalog.NewDocument(catalog.Policy{Mode: catalog.ByWeight, ToleranceBps: 1000})
	for _, m := range modelsOfTheLibrary(t)[:3] {
		d.AddModel(m)
	}
	d.ProductTypes[0].Category, d.ProductTypes[1].Category, d.ProductTypes[2].Category = "Bolos e tortas", "  BOLOS   e TORTAS ", "Docinhos"
	if err := d.Valid(); err != nil {
		t.Fatal(err)
	}
	if got := []string{d.ProductTypes[0].Category, d.ProductTypes[1].Category, d.ProductTypes[2].Category}; got[0] != "Bolos e tortas" || got[1] != "Bolos e tortas" || got[2] != "Docinhos" {
		t.Errorf("headings after saving: %q", got)
	}
	d.AllergenNote = "contém\u0000nozes"
	if err := d.Valid(); err == nil {
		t.Error("a NUL in the text was accepted")
	}
	d.AllergenNote = ""
	d.ProductTypes[0].Summary = "linha 1\nlinha 2"
	if err := d.Valid(); err != nil {
		t.Errorf("a description may have line breaks: %v", err)
	}
}

// Two products with the same name are one product twice, whatever the case,
// the accents or the spaces: the draft is refused, active or not.
func TestTheSameProductTwiceIsRefusedInTheDraft(t *testing.T) {
	d := catalog.NewDocument(catalog.Policy{Mode: catalog.ByWeight, ToleranceBps: 1000})
	for _, m := range modelsOfTheLibrary(t)[:2] {
		d.AddModel(m)
	}
	if err := d.Valid(); err != nil {
		t.Fatalf("two different products: %v", err)
	}
	for _, name := range []string{d.ProductTypes[0].Name, strings.ToUpper(d.ProductTypes[0].Name), "  " + strings.ToLower(d.ProductTypes[0].Name) + " ", strings.ReplaceAll(d.ProductTypes[0].Name, "o", "ó")} {
		twin := d
		twin.ProductTypes = slices.Clone(d.ProductTypes)
		second := twin.ProductTypes[1]
		second.Name = name
		twin.ProductTypes[1] = second
		err := twin.Valid()
		if err == nil || !strings.Contains(err.Error(), "produto repetido") {
			t.Errorf("%q: the repeated product was accepted (%v)", name, err)
		}
	}
}
