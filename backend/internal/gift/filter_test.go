package gift

import (
	"slices"
	"testing"

	"criedoseujeito/api/internal/catalog"
	"criedoseujeito/api/internal/product"
)

func opt(id string, reviewed bool, contains, may []string) product.Option {
	return product.Option{ID: id, Name: id, Active: true, Edible: true, Reviewed: reviewed, Contains: contains, MayContain: may, Look: id}
}

func step(id string, required bool, options ...product.Option) product.Attribute {
	return product.Attribute{ID: id, Name: id, Active: true, Required: required, Interaction: product.Single, Options: options}
}

func menu(t product.Type) catalog.Document {
	t.ID, t.Active = "p", true
	return catalog.Document{ProductTypes: []product.Type{t}}
}

// left lists what is still offered, as "attribute/option".
func left(d catalog.Document) []string {
	out := []string{}
	offered, ok := product.Offer(d.ProductTypes[0])
	if !ok {
		return out
	}
	for _, a := range offered.Attributes {
		for _, o := range a.Options {
			out = append(out, a.ID+"/"+o.ID)
		}
	}
	return out
}

func cake() product.Type {
	return product.Type{Attributes: []product.Attribute{
		step("dough", true, opt("clean", true, []string{"gluten"}, nil), opt("has", true, []string{"amendoim"}, nil),
			opt("may", true, nil, []string{"amendoim"}), opt("unknown", false, nil, nil), opt("strange", true, []string{"novo-codigo"}, nil)),
		step("extra", false, opt("plain", true, nil, nil), opt("nuts", true, []string{"amendoim"}, nil)),
	}}
}

var peanut = Restriction{Allergens: []string{"amendoim"}}

func TestOnlyWhatIsReviewedAndDeclaresNothingOfItStays(t *testing.T) {
	d := menu(cake())
	if got := left(Filter(d, peanut)); !slices.Equal(got, []string{"dough/clean", "extra/plain"}) {
		t.Errorf("offered: %v", got)
	}
	if got := left(d); len(got) != 7 {
		t.Errorf("the catalogue given was changed: %v", got)
	}
	if got := left(Filter(d, Restriction{})); len(got) != 7 {
		t.Errorf("with nothing declared nothing is judged: %v", got)
	}
	// Declaring more never offers more.
	more := left(Filter(d, Restriction{Allergens: []string{"amendoim", "gluten"}}))
	if len(more) != 0 {
		t.Errorf("the required step has nothing left, so nothing is offered: %v", more)
	}
}

func TestUnknownIsNeverCompatible(t *testing.T) {
	for name, c := range map[string]struct {
		d catalog.Document
		r Restriction
	}{
		"an allergy outside the list": {menu(cake()), Restriction{Other: true}},
		"a note nobody can read": {func() catalog.Document {
			d := menu(cake())
			d.AllergenNote = "tudo é feito na mesma bancada"
			return d
		}(), peanut},
		"a product with no ingredient to choose": {menu(product.Type{Attributes: []product.Attribute{step("extra", false, opt("plain", true, nil, nil))}}), peanut},
		"a product with no option at all":        {menu(product.Type{}), peanut},
		"a required step left empty":             {menu(product.Type{Attributes: []product.Attribute{step("a", true, opt("ok", true, nil, nil)), step("b", true, opt("x", false, nil, nil))}}), peanut},
		"only sizes": {menu(product.Type{Attributes: []product.Attribute{{ID: "s", Active: true, Required: true, Interaction: product.Size,
			Options: []product.Option{{ID: "kg", Active: true}}}}}), peanut},
	} {
		if got := Filter(c.d, c.r).ProductTypes[0]; got.Active {
			t.Errorf("%s: still offered", name)
		}
	}
}

func TestNotEdibleIsStillJudgedByWhatItDeclares(t *testing.T) {
	shape, candle := opt("round", false, nil, nil), opt("candle", false, nil, []string{"amendoim"})
	shape.Edible, candle.Edible = false, false
	d := menu(product.Type{Attributes: []product.Attribute{step("dough", true, opt("clean", true, nil, nil)), step("shape", true, shape, candle)}})
	if got := left(Filter(d, peanut)); !slices.Equal(got, []string{"dough/clean", "shape/round"}) {
		t.Errorf("offered: %v", got)
	}
	// With nothing edible to choose, the composition is not known.
	if Filter(menu(product.Type{Attributes: []product.Attribute{step("shape", true, shape)}}), peanut).ProductTypes[0].Active {
		t.Error("offered without a single ingredient")
	}
}

func TestRulesAreNotLeftHanging(t *testing.T) {
	two := product.Type{Attributes: []product.Attribute{
		step("a", true, opt("a1", true, nil, nil), opt("a2", true, nil, nil)),
		step("b", true, opt("b1", true, nil, nil), opt("b2", true, []string{"amendoim"}, nil)),
		step("c", false, opt("c1", true, []string{"amendoim"}, nil)),
	}}
	// a2 needs something that is taken out; a1 cannot go with the only filling left.
	two.Rules = []product.Rule{{Kind: product.Requires, If: product.Ref{Attr: "a", Option: "a2"}, Then: []product.Ref{{Attr: "c", Option: "c1"}}}}
	if got := left(Filter(menu(two), peanut)); !slices.Equal(got, []string{"a/a1", "b/b1"}) {
		t.Errorf("requires: %v", got)
	}
	two.Rules = append(two.Rules, product.Rule{Kind: product.Excludes, If: product.Ref{Attr: "a", Option: "a1"}, Then: []product.Ref{{Attr: "b", Option: "b1"}}})
	if got := Filter(menu(two), peanut).ProductTypes[0]; got.Active {
		t.Errorf("no combination is left, so the product is not offered: %v", left(Filter(menu(two), peanut)))
	}
}

func TestPreferenceOnlyOrders(t *testing.T) {
	d := menu(cake())
	got := left(Prefer(Filter(d, peanut), []string{"has", "plain"}, []string{"clean"}))
	if !slices.Equal(got, []string{"dough/clean", "extra/plain"}) {
		t.Errorf("a liked option came back: %v", got)
	}
	got = left(Prefer(d, []string{"may"}, []string{"clean"}))
	if got[0] != "dough/may" || got[4] != "dough/clean" || len(got) != 7 {
		t.Errorf("order: %v", got)
	}
}

// E-V2-10: cross contact declared as possible, a code nobody knows and a note nobody can read all take the option out.
func TestWhatCannotBeToldApartIsNeverOffered(t *testing.T) {
	r := Restriction{Allergens: []string{"amendoim"}}
	for name, o := range map[string]product.Option{
		"cross contact":   opt("x", true, nil, []string{"amendoim"}),
		"unknown code":    opt("x", true, []string{"codigo-novo"}, nil),
		"never reviewed":  opt("x", false, nil, nil),
		"declared inside": opt("x", true, []string{"amendoim"}, nil),
	} {
		if clean(o, r) {
			t.Errorf("%s was offered", name)
		}
	}
	if !clean(opt("x", true, []string{"soja"}, nil), r) {
		t.Error("another allergen took it out")
	}
}
