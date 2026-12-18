package catalog

import (
	"testing"

	"criedoseujeito/api/internal/product"
)

func onRequest(id string) product.Attribute {
	return product.Attribute{ID: "tamanho", GroupID: "g", Name: "Tamanho", Active: true, Interaction: product.Single, Required: true,
		Options: []product.Option{{ID: id, Name: "Combinar", Active: true, Charge: product.OnRequest, Contains: []string{}, MayContain: []string{}}}}
}

func imported(id, name string, position int) product.Type {
	zero := int64(0)
	return product.Type{ID: id, Name: name, Summary: name + ".", Active: true, Position: position, Category: "Bolos e tortas",
		BaseCents: &zero, Groups: []product.Group{{ID: "g", Name: "Pedido"}}, Attributes: []product.Attribute{onRequest("combinar")}}
}

func TestFoldingIndependentCakesIntoPresetsOfOneProduct(t *testing.T) {
	price := int64(4000)
	priced := imported("priced", "Com preço", 3)
	priced.BaseCents = &price
	off := imported("off", "Desligado", 4)
	off.Active = false
	other := imported("outro", "De outra categoria", 5)
	other.Category = "Salgados"
	feat := imported("destaque", "Em destaque", 2)
	feat.Featured = true
	d := Document{ProductTypes: []product.Type{
		{ID: "bolo", Name: "Bolo personalizado", Active: true, BaseCents: &price, Category: "Bolos e tortas",
			Groups:     []product.Group{{ID: "g", Name: "Bolo"}},
			Attributes: []product.Attribute{{ID: "massa", GroupID: "g", Name: "Massa", Active: true, Interaction: product.Single, Options: []product.Option{{ID: "baunilha", Name: "Baunilha", Active: true, Charge: product.Fixed, PriceCents: &price, Contains: []string{}, MayContain: []string{}}}}}},
		imported("a", "Bolo A", 1), feat, priced, off, other,
	}}
	before := d.ProductTypes[1]

	items, err := d.FoldIntoPresets("bolo", "Bolos e tortas")
	if err != nil {
		t.Fatal(err)
	}
	got := map[string]FoldItem{}
	for _, it := range items {
		got[it.ID] = it
	}
	for id, folded := range map[string]bool{"a": true, "destaque": true, "priced": false, "off": false} {
		if got[id].Folded != folded {
			t.Errorf("%s: folded=%v (%s), want %v", id, got[id].Folded, got[id].Why, folded)
		}
	}
	if _, listed := got["outro"]; listed {
		t.Error("a product of another category was looked at")
	}
	target := d.ProductTypes[0]
	if len(target.Presets) != 2 {
		t.Fatalf("presets %d", len(target.Presets))
	}
	// Order, highlight, name kept; no invented description and no invented answers.
	a, _ := target.Preset("a")
	f, _ := target.Preset("destaque")
	if a.Name != "Bolo A" || a.Summary != "" || !a.Active || len(a.Selection.Answers) != 0 || !f.Featured || a.Position >= f.Position {
		t.Errorf("presets: %+v %+v", a, f)
	}
	// Folded products are turned off, not deleted: orders and references stay valid.
	if len(d.ProductTypes) != 6 || d.ProductTypes[1].Active || d.ProductTypes[2].Featured {
		t.Errorf("old products: %+v", d.ProductTypes[1])
	}
	if !d.ProductTypes[3].Active { // the one that was not folded is untouched
		t.Error("a product that could not be folded was changed")
	}
	if before.Name != d.ProductTypes[1].Name || len(before.Attributes) != len(d.ProductTypes[1].Attributes) {
		t.Error("the old product lost data")
	}
	// The product still checks, and the new presets are offered to the customer (unfinished, no estimate).
	if err := product.Check(target, true, product.Vocab{}); err != nil {
		t.Fatal(err)
	}
	if n := len(target.OfferPresets()); n != 2 {
		t.Errorf("offered %d", n)
	}
	// Running it again folds nothing more.
	again, _ := d.FoldIntoPresets("bolo", "Bolos e tortas")
	for _, it := range again {
		if it.Folded {
			t.Errorf("folded twice: %+v", it)
		}
	}
	if _, err := d.FoldIntoPresets("nao-existe", "x"); err == nil {
		t.Error("an unknown target was accepted")
	}
}
