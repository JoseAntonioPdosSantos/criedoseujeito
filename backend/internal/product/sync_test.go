package product_test

import (
	"encoding/json"
	"slices"
	"strings"
	"testing"

	"criedoseujeito/api/internal/product"
)

func copyOf(t product.Type) product.Type {
	var c product.Type
	raw, _ := json.Marshal(t)
	_ = json.Unmarshal(raw, &c)
	return c
}

func attrOf(t *product.Type, id string) *product.Attribute {
	for i := range t.Attributes {
		if t.Attributes[i].ID == id {
			return &t.Attributes[i]
		}
	}
	return nil
}

func ids(cs []product.Change) []string {
	var out []string
	for _, c := range cs {
		out = append(out, c.ID)
	}
	slices.Sort(out)
	return out
}

func TestALibraryUpdateIsOfferedNeverImposed(t *testing.T) {
	base := library(t)["bolo-caseiro"].Clone()
	latest := copyOf(base)
	// The library adds an option, changes one, retires one, adds a step and a rule.
	attrOf(&latest, "sabor").Options = append(attrOf(&latest, "sabor").Options,
		product.Option{ID: "banana", Name: "Banana", Active: true, Charge: product.Fixed, Edible: true})
	attrOf(&latest, "sabor").Options[0].Name = "Fubá cremoso"
	attrOf(&latest, "complementos").Options = attrOf(&latest, "complementos").Options[1:]
	latest.Attributes = append(latest.Attributes, product.Attribute{ID: "calda", GroupID: "bolo", Name: "Calda", Active: true, Interaction: product.Single,
		Options: []product.Option{{ID: "mel", Name: "Mel", Active: true, Charge: product.Fixed, Edible: true}}})
	latest.Summary = "Novo resumo"

	// The shop has priced and edited its copy.
	ours := priced(copyOf(base))
	attrOf(&ours, "sabor").Options[1].Name = "Minha cenoura" // not touched by the update
	attrOf(&ours, "sabor").Options[0].Name = "Fubá da casa"  // touched: conflict

	changes := product.Diff(base, latest, ours)
	want := []string{"attr+calda", "opt+sabor/banana", "opt-complementos/" + base.Attributes[1].Options[0].ID, "opt~sabor/fuba", "type"}
	slices.Sort(want)
	if !slices.Equal(ids(changes), want) {
		t.Fatalf("changes: %v, want %v", ids(changes), want)
	}
	for _, c := range changes {
		if c.Conflict != (c.ID == "opt~sabor/fuba") || c.Label == "" {
			t.Errorf("conflict flag: %+v", c)
		}
	}

	// Nothing happens until the shop picks; applying only what was picked.
	before, _ := json.Marshal(ours)
	if got := product.Apply(&ours, latest, []string{"opt+sabor/banana", "attr+calda"}); len(got) != 2 {
		t.Fatalf("applied %v", got)
	}
	after, _ := json.Marshal(ours)
	if string(before) == string(after) || attrOf(&ours, "sabor").Options[0].Name != "Fubá da casa" || attrOf(&ours, "sabor").Options[1].Name != "Minha cenoura" {
		t.Error("an update touched what it should not")
	}
	banana := attrOf(&ours, "sabor").Options[len(attrOf(&ours, "sabor").Options)-1]
	if banana.ID != "banana" || banana.PriceCents != nil {
		t.Errorf("a new option arrives without a price: %+v", banana)
	}
	// The shop's own prices stay.
	if p := attrOf(&ours, "sabor").Options[0].PriceCents; p == nil || *p != 100 {
		t.Errorf("a price was lost: %v", p)
	}
	// Replacing a conflicting change is allowed only when asked.
	product.Apply(&ours, latest, []string{"opt~sabor/fuba", "type"})
	if attrOf(&ours, "sabor").Options[0].Name != "Fubá cremoso" || ours.Summary != "Novo resumo" || ours.Name != base.Name {
		t.Error("chosen changes were not applied")
	}
	// Retired options are switched off, not erased.
	product.Apply(&ours, latest, []string{"opt-complementos/" + base.Attributes[1].Options[0].ID})
	if o := attrOf(&ours, "complementos").Options[0]; o.Active || len(attrOf(&ours, "complementos").Options) != len(base.Attributes[1].Options) {
		t.Errorf("retired option: %+v", o)
	}
	// Applying twice, or something that no longer fits, does nothing.
	if got := product.Apply(&ours, latest, []string{"opt+sabor/banana", "attr+calda", "attr+nao-existe", "lixo", ""}); len(got) != 0 {
		t.Errorf("applied again: %v", got)
	}
	// The result is still a valid configuration.
	if err := product.Check(ours, false, vocab); err != nil {
		t.Errorf("after the update: %v", err)
	}
}

func TestACopyChangedByTheShopShowsOnlyWhatStillApplies(t *testing.T) {
	base := library(t)["bolo-no-pote"].Clone()
	latest := copyOf(base)
	attrOf(&latest, "camadas").Options[0].Name = "Camada branca"
	attrOf(&latest, "finalizacao").Required = true
	// The shop deleted the finishing step altogether: nothing to offer for it.
	ours := copyOf(base)
	ours.Attributes = slices.DeleteFunc(ours.Attributes, func(a product.Attribute) bool { return a.ID == "finalizacao" })
	changes := product.Diff(base, latest, ours)
	if !slices.Equal(ids(changes), []string{"opt~camadas/" + latest.Attributes[1].Options[0].ID}) {
		t.Errorf("changes: %v", ids(changes))
	}
	// Changing how an option is charged drops the old price; new allergens ask for a new review.
	latest = copyOf(base)
	o := &attrOf(&latest, "base").Options[0]
	o.Charge, o.Contains = product.PerKg, []string{"ovos"}
	ours = priced(copyOf(base))
	attrOf(&ours, "base").Options[0].Reviewed = true
	product.Apply(&ours, latest, []string{"opt~base/" + o.ID})
	got := attrOf(&ours, "base").Options[0]
	if got.PriceCents != nil || got.Reviewed || !slices.Equal(got.Contains, []string{"ovos"}) {
		t.Errorf("charge and allergen change: %+v", got)
	}
}

func TestRulesTravelWithTheUpdate(t *testing.T) {
	base := library(t)["bolo-casamento"].Clone()
	latest := copyOf(base)
	latest.Rules = nil
	latest.Rules = append(latest.Rules, product.Rule{Kind: product.Excludes, If: product.Ref{Attr: "cor", Option: "verde"},
		Then: []product.Ref{{Attr: "decoracao", Option: "folhas-de-ouro"}}, Note: "Verde não combina com ouro."})
	ours := copyOf(base)
	changes := product.Diff(base, latest, ours)
	if len(changes) != 2 || !strings.HasPrefix(changes[0].ID, "rule") {
		t.Fatalf("changes: %+v", changes)
	}
	product.Apply(&ours, latest, ids(changes))
	if len(ours.Rules) != 1 || ours.Rules[0].Kind != product.Excludes {
		t.Errorf("rules: %+v", ours.Rules)
	}
	if err := product.Check(ours, false, vocab); err != nil {
		t.Error(err)
	}
}
