package product_test

import (
	"encoding/json"
	"errors"
	"slices"
	"strings"
	"testing"

	"criedoseujeito/api/internal/catalog"
	"criedoseujeito/api/internal/product"
)

var vocab = product.Vocab{Looks: catalog.Looks, Allergens: catalog.Allergens}

func cents(v int64) *int64 { return &v }

func library(t *testing.T) map[string]product.Template {
	t.Helper()
	list, err := product.Templates()
	if err != nil {
		t.Fatal(err)
	}
	out := map[string]product.Template{}
	for _, tpl := range list {
		out[tpl.Key] = tpl
	}
	return out
}

// priced gives every option a price, so a model can be published in tests.
func priced(t product.Type) product.Type {
	t.BaseCents = cents(1000)
	for i := range t.Attributes {
		for j := range t.Attributes[i].Options {
			o := &t.Attributes[i].Options[j]
			switch o.Charge {
			case product.PerKg:
				o.PriceCents = cents(500)
			case product.PerUnit:
				o.PriceCents = cents(50)
			case product.Fixed:
				o.PriceCents = cents(100)
			case product.BySize:
				o.Prices = map[string]product.Price{}
				for _, c := range t.SizeColumns() {
					o.Prices[c] = product.Price{Cents: cents(100)}
				}
			}
		}
	}
	return t
}

// pick answers every required step with its first options, tier by tier.
func pick(t product.Type) product.Selection {
	sel := product.Selection{Quantity: t.QuantityRange().Min}
	if t.Tiers != nil {
		sel.Tiers = t.Tiers.Min
	}
	for _, a := range t.Ordered() {
		if !a.Required || a.Interaction == product.Text {
			continue
		}
		n := 1
		if a.Repeat == product.RepeatTier {
			n = sel.Tiers
		}
		for tier := 0; tier < n; tier++ {
			ans := product.Answer{Attr: a.ID, Tier: tier}
			for i := 0; i < max(1, a.Min); i++ {
				opts := a.ActiveOptions()
				ans.Options = append(ans.Options, product.Chosen{ID: opts[i%len(opts)].ID})
			}
			sel.Answers = append(sel.Answers, ans)
		}
	}
	return sel
}

func compute(t *testing.T, ty product.Type, sel product.Selection) product.Result {
	t.Helper()
	r, err := product.Compute(ty, sel, catalog.Allergens)
	if err != nil {
		t.Fatal(err)
	}
	return r
}

func attrIDs(t product.Type) []string {
	var out []string
	for _, a := range t.Attributes {
		out = append(out, a.ID)
	}
	return out
}

func TestTheLibraryHasTheSevenModels(t *testing.T) {
	list, err := product.Templates()
	if err != nil {
		t.Fatal(err)
	}
	var names []string
	for _, tpl := range list {
		names = append(names, tpl.Name)
		if tpl.Commercial == "" || tpl.Summary == "" || tpl.Version < 1 {
			t.Errorf("%s: description, commercial definition and version are part of a model", tpl.Name)
		}
		// A model is a starting point: valid, but not priced, so not for sale yet.
		if err := product.Check(tpl.Type, false, vocab); err != nil {
			t.Errorf("%s: %v", tpl.Name, err)
		}
		err := product.Check(tpl.Type, true, vocab)
		var ve *product.ValidationError
		if !errors.As(err, &ve) || !strings.Contains(strings.Join(ve.Problems, "|"), "falta o preço") {
			t.Errorf("%s published without prices: %v", tpl.Name, err)
		}
		if err := product.Check(priced(tpl.Type), true, vocab); err != nil {
			t.Errorf("%s priced: %v", tpl.Name, err)
		}
	}
	want := []string{"Bolo Confeitado", "Bolo Tradicional", "Bolo para Casamento", "Bolo Mini", "Bolo Caseiro", "Bolo no Pote", "Bolo Baby"}
	if !slices.Equal(names, want) {
		t.Errorf("models: %v", names)
	}
}

func TestEachModelHasItsOwnShape(t *testing.T) {
	lib := library(t)
	has := func(key string, attrs ...string) bool {
		ids := attrIDs(lib[key].Type)
		for _, a := range attrs {
			if !slices.Contains(ids, a) {
				return false
			}
		}
		return true
	}
	// The simple home cake asks for neither filling nor decoration.
	if has("bolo-caseiro", "recheio") || has("bolo-caseiro", "decoracao") || has("bolo-caseiro", "cor") {
		t.Errorf("caseiro: %v", attrIDs(lib["bolo-caseiro"].Type))
	}
	if !has("bolo-no-pote", "base", "camadas", "recheios", "finalizacao", "recipiente", "capacidade") ||
		has("bolo-no-pote", "cobertura") {
		t.Errorf("no pote: %v", attrIDs(lib["bolo-no-pote"].Type))
	}
	if !has("bolo-casamento", "estrutura", "personalizacao") || lib["bolo-casamento"].Type.Tiers.Min < 2 {
		t.Errorf("casamento: %v", attrIDs(lib["bolo-casamento"].Type))
	}
	if !has("bolo-mini", "embalagem") || !has("bolo-baby", "finalidade", "tema") || !has("bolo-confeitado", "calda", "cobertura", "decoracao") {
		t.Error("mini, baby or confeitado lost a characteristic step")
	}
	if has("bolo-tradicional", "decoracao") || has("bolo-tradicional", "calda") {
		t.Error("tradicional is plain")
	}
	// Same attribute name, different content: models are not copies of one another.
	if slices.Equal(attrIDs(lib["bolo-mini"].Type), attrIDs(lib["bolo-baby"].Type)) {
		t.Error("two models with the same steps")
	}
}

func TestEveryModelPricesASampleOrder(t *testing.T) {
	for key, tpl := range library(t) {
		ty := priced(tpl.Clone())
		sel := pick(ty)
		r := compute(t, ty, sel)
		if !r.Complete || r.TotalCents <= 0 || r.Quantity != sel.Quantity {
			t.Errorf("%s: %+v", key, r)
		}
		snap, err := product.TakeSnapshot(ty, sel, catalog.Allergens)
		if err != nil || snap.Product != tpl.Type.Name || len(snap.Items) == 0 || snap.Result.TotalCents != r.TotalCents {
			t.Errorf("%s snapshot: %v %+v", key, err, snap)
		}
	}
}

// Rules 1 to 7 of the brief: the customer meets only what the shop set up.
func TestOnlyWhatTheShopConfiguredIsOffered(t *testing.T) {
	base := priced(library(t)["bolo-caseiro"].Clone())
	edit := func(f func(*product.Type)) product.Type {
		c := base
		raw, _ := json.Marshal(base)
		_ = json.Unmarshal(raw, &c)
		f(&c)
		return c
	}
	offered := func(ty product.Type) []string {
		o, ok := product.Offer(ty)
		if !ok {
			t.Fatal("not offered")
		}
		return attrIDs(o)
	}
	all := offered(base)
	if !slices.Equal(all, []string{"sabor", "complementos", "cobertura", "formato", "tamanho"}) {
		t.Fatalf("offered: %v", all)
	}
	// Frosting with every option off: the step is not offered.
	noFrosting := edit(func(c *product.Type) {
		for i := range c.Attributes {
			if c.Attributes[i].ID == "cobertura" {
				for j := range c.Attributes[i].Options {
					c.Attributes[i].Options[j].Active = false
				}
			}
		}
	})
	if slices.Contains(offered(noFrosting), "cobertura") {
		t.Error("a step without options was offered")
	}
	// An attribute turned off is not offered either, and answering it is refused.
	off := edit(func(c *product.Type) {
		for i := range c.Attributes {
			if c.Attributes[i].ID == "complementos" {
				c.Attributes[i].Active = false
			}
		}
	})
	if slices.Contains(offered(off), "complementos") {
		t.Error("an inactive attribute was offered")
	}
	sel := pick(off)
	sel.Answers = append(sel.Answers, product.Answer{Attr: "complementos", Options: []product.Chosen{{ID: "nozes"}}})
	if _, err := product.Compute(off, sel, catalog.Allergens); err == nil {
		t.Error("an answer to a hidden step was accepted")
	}
	// A group with nothing left to ask is dropped.
	o, _ := product.Offer(edit(func(c *product.Type) {
		for i := range c.Attributes {
			c.Attributes[i].Active = c.Attributes[i].ID == "sabor"
		}
	}))
	if len(o.Groups) != 1 || len(o.Attributes) != 1 {
		t.Errorf("empty groups stay: %+v", o.Groups)
	}
	// A type with nothing on is not offered; a required step with no option cannot be published.
	if _, ok := product.Offer(edit(func(c *product.Type) { c.Active = false })); ok {
		t.Error("an inactive type was offered")
	}
	if err := product.Check(edit(func(c *product.Type) {
		for i := range c.Attributes {
			if c.Attributes[i].ID == "sabor" {
				for j := range c.Attributes[i].Options {
					c.Attributes[i].Options[j].Active = false
				}
			}
		}
	}), true, vocab); err == nil {
		t.Error("a required step with no options was published")
	}
	// The home cake never shows the steps it does not use.
	for _, a := range []string{"recheio", "decoracao", "cor"} {
		if slices.Contains(all, a) {
			t.Errorf("%s is not part of the home cake", a)
		}
	}
}

func TestRequiredAndOptionalSteps(t *testing.T) {
	ty := priced(library(t)["bolo-caseiro"].Clone())
	r := compute(t, ty, product.Selection{Quantity: 1})
	if r.Complete || !slices.Equal(r.Missing, []string{"Sabor", "Formato", "Tamanho"}) {
		t.Fatalf("nothing chosen: %+v", r.Missing)
	}
	// Optional ones never block.
	r = compute(t, ty, pick(ty))
	if !r.Complete || len(r.Missing) != 0 {
		t.Fatalf("only required answered: %+v", r.Missing)
	}
	// An optional step with a minimum asks for it once started.
	ty.Attributes[1].Min = 2 // complementos
	sel := pick(ty)
	sel.Answers = append(sel.Answers, product.Answer{Attr: "complementos", Options: []product.Chosen{{ID: "nozes"}}})
	if r := compute(t, ty, sel); r.Complete || !slices.Equal(r.Missing, []string{"Complementos"}) {
		t.Errorf("started below the minimum: %+v", r.Missing)
	}
}

func TestDependenciesAndRules(t *testing.T) {
	lib := library(t)
	cake := priced(lib["bolo-confeitado"].Clone())
	sel := pick(cake)
	text := product.Answer{Attr: "texto-do-topo", Text: "Parabéns, Ana"}
	// The text step exists only after the personalised topper is chosen.
	bad := sel
	bad.Answers = append(slices.Clone(sel.Answers), text)
	if _, err := product.Compute(cake, bad, catalog.Allergens); err == nil {
		t.Error("topper text without the topper")
	}
	offer, _ := product.Offer(cake)
	if i := slices.IndexFunc(offer.Attributes, func(a product.Attribute) bool { return a.ID == "texto-do-topo" }); i < 0 || len(offer.Attributes[i].VisibleWhen) != 1 {
		t.Error("the app must receive the condition")
	}
	good := sel
	good.Answers = append(slices.Clone(sel.Answers),
		product.Answer{Attr: "decoracao", Options: []product.Chosen{{ID: "topo-personalizado"}}}, text)
	if r := compute(t, cake, good); !r.Complete {
		t.Errorf("with the topper: %+v", r.Missing)
	}
	// A required text step that appears becomes required.
	for i := range cake.Attributes {
		if cake.Attributes[i].ID == "texto-do-topo" {
			cake.Attributes[i].Required = true
		}
	}
	deco := product.Answer{Attr: "decoracao", Options: []product.Chosen{{ID: "topo-personalizado"}}}
	if r := compute(t, cake, product.Selection{Quantity: 1, Tiers: 1, Answers: []product.Answer{deco}}); !slices.Contains(r.Missing, "Texto do topo") {
		t.Errorf("required text: %v", r.Missing)
	}

	// Requires: decorative columns need the structure with columns.
	wedding := priced(lib["bolo-casamento"].Clone())
	ws := pick(wedding)
	cols := product.Answer{Attr: "decoracao", Options: []product.Chosen{{ID: "colunas-decorativas"}}}
	ws.Answers = append(ws.Answers, cols)
	var ce *product.ChoiceError
	if _, err := product.Compute(wedding, ws, catalog.Allergens); !errors.As(err, &ce) || !strings.Contains(ce.Message, "estrutura com colunas") {
		t.Errorf("columns without the structure: %v", err)
	}
	for i, a := range ws.Answers {
		if a.Attr == "estrutura" {
			ws.Answers[i].Options = []product.Chosen{{ID: "colunas"}}
		}
	}
	if _, err := product.Compute(wedding, ws, catalog.Allergens); err != nil {
		t.Errorf("columns with the structure: %v", err)
	}

	// Excludes.
	wedding.Rules = append(wedding.Rules, product.Rule{Kind: product.Excludes,
		If: product.Ref{Attr: "decoracao", Option: "folhas-de-ouro"}, Then: []product.Ref{{Attr: "cor", Option: "verde"}}})
	ex := ws
	ex.Answers = append(slices.Clone(ws.Answers),
		product.Answer{Attr: "cor", Options: []product.Chosen{{ID: "verde"}}})
	for i, a := range ex.Answers {
		if a.Attr == "decoracao" {
			ex.Answers[i].Options = []product.Chosen{{ID: "colunas-decorativas"}, {ID: "folhas-de-ouro"}}
		}
	}
	if _, err := product.Compute(wedding, ex, catalog.Allergens); err == nil {
		t.Error("an excluded combination was accepted")
	}
}

func TestTiersAreIndependent(t *testing.T) {
	ty := priced(library(t)["bolo-casamento"].Clone())
	ty.BaseCents = nil
	ty.BasePerKgCents = cents(1000)
	sel := pick(ty)
	for i, a := range sel.Answers {
		if a.Attr == "tamanho" && a.Tier == 1 {
			sel.Answers[i].Options = []product.Chosen{{ID: "3-kg"}}
		}
		if a.Attr == "massa" && a.Tier == 1 {
			sel.Answers[i].Options = []product.Chosen{{ID: "chocolate"}}
		}
	}
	r := compute(t, ty, sel)
	if r.WeightG != 1500+3000 {
		t.Errorf("weight %d", r.WeightG)
	}
	want := map[string]int64{"Bolo para Casamento (andar 1)": 1500, "Bolo para Casamento (andar 2)": 3000} // R$ 10/kg
	for _, l := range r.Lines {
		if w, ok := want[l.Label]; ok {
			if *l.AmountCents != w {
				t.Errorf("%s: %d", l.Label, *l.AmountCents)
			}
			delete(want, l.Label)
		}
	}
	if len(want) != 0 {
		t.Errorf("base lines missing: %v", want)
	}
	// A per-kg surcharge of a tier follows that tier's weight.
	var m1, m2 int64
	for _, l := range r.Lines {
		switch l.Label {
		case "Massa (andar 1): Branca":
			m1 = *l.AmountCents
		case "Massa (andar 2): Chocolate":
			m2 = *l.AmountCents
		}
	}
	if m1 != 750 || m2 != 1500 {
		t.Errorf("sponge per tier: %d %d", m1, m2)
	}
	// What is missing names the tier.
	sel.Answers = slices.DeleteFunc(sel.Answers, func(a product.Answer) bool { return a.Attr == "massa" && a.Tier == 1 })
	if r := compute(t, ty, sel); !slices.Contains(r.Missing, "Massa (andar 2)") {
		t.Errorf("missing: %v", r.Missing)
	}
	for name, s := range map[string]product.Selection{
		"one tier":      {Quantity: 1, Tiers: 1},
		"seven tiers":   {Quantity: 1, Tiers: 7},
		"tier 5 of 2":   {Quantity: 1, Tiers: 2, Answers: []product.Answer{{Attr: "massa", Tier: 4, Options: []product.Chosen{{ID: "branca"}}}}},
		"tier on whole": {Quantity: 1, Tiers: 2, Answers: []product.Answer{{Attr: "cobertura", Tier: 1, Options: []product.Chosen{{ID: "chantininho"}}}}},
	} {
		if _, err := product.Compute(ty, s, catalog.Allergens); err == nil {
			t.Errorf("%s accepted", name)
		}
	}
}

func TestThePriceComesFromTheConfiguration(t *testing.T) {
	opt := func(id, charge string, price int64) product.Option {
		return product.Option{ID: id, Name: id, Active: true, Charge: charge, PriceCents: cents(price), Edible: true}
	}
	ty := product.Type{ID: "x", Name: "Produto", Active: true, BaseCents: cents(5000),
		Quantity: product.Quantity{Min: 1, Max: 10, Step: 1},
		Groups:   []product.Group{{ID: "g", Name: "G"}},
		Attributes: []product.Attribute{
			{ID: "tam", GroupID: "g", Name: "Tamanho", Active: true, Interaction: product.Size, Required: true, Options: []product.Option{
				{ID: "p", Name: "P", Active: true, Charge: product.Fixed, PriceCents: cents(0), WeightG: 1000},
				{ID: "g", Name: "G", Active: true, Charge: product.Fixed, PriceCents: cents(2000), WeightG: 2000}}},
			{ID: "rec", GroupID: "g", Name: "Recheio", Active: true, Position: 1, Interaction: product.Single, Options: []product.Option{opt("a", product.PerKg, 333)}},
			{ID: "dec", GroupID: "g", Name: "Decoração", Active: true, Position: 2, Interaction: product.Multi, Options: []product.Option{
				{ID: "vela", Name: "Vela", Active: true, Charge: product.PerUnit, PriceCents: cents(150), Included: 1, MaxQuantity: 5},
				{ID: "topo", Name: "Topo", Active: true, Charge: product.OnRequest}}},
		}}
	sel := product.Selection{Quantity: 2, Answers: []product.Answer{
		{Attr: "tam", Options: []product.Chosen{{ID: "g"}}},
		{Attr: "rec", Options: []product.Chosen{{ID: "a"}}},
		{Attr: "dec", Options: []product.Chosen{{ID: "vela", Quantity: 3}}},
	}}
	r := compute(t, ty, sel)
	// 5000 + 2000 (size) + 333*2 kg = 666 + 2 paid candles * 150 = 300, times 2.
	if r.UnitCents != 7966 || r.TotalCents != 15932 || !r.Complete || r.Partial {
		t.Errorf("price: %+v", r)
	}
	// Half a cent rounds up: 333 per kg on 1.5 kg is 499.5.
	ty.Attributes[0].Options = append(ty.Attributes[0].Options, product.Option{ID: "m", Name: "M", Active: true, Charge: product.Fixed, PriceCents: cents(0), WeightG: 1500})
	half := product.Selection{Quantity: 1, Answers: []product.Answer{{Attr: "tam", Options: []product.Chosen{{ID: "m"}}}, {Attr: "rec", Options: []product.Chosen{{ID: "a"}}}}}
	if r := compute(t, ty, half); r.UnitCents != 5000+500 {
		t.Errorf("rounding: %d", r.UnitCents)
	}
	sel.Answers[2].Options = append(sel.Answers[2].Options, product.Chosen{ID: "topo"})
	if r := compute(t, ty, sel); !r.Partial || r.UnitCents != 7966 {
		t.Errorf("on request: %+v", r)
	}
	// Per-kg without a size cannot be priced: the size is asked for.
	r = compute(t, ty, product.Selection{Quantity: 1, Answers: []product.Answer{{Attr: "rec", Options: []product.Chosen{{ID: "a"}}}}})
	if r.Complete || !slices.Contains(r.Missing, "Tamanho") {
		t.Errorf("per-kg without size: %+v", r.Missing)
	}
	// An option never priced is refused, not read as free.
	ty.Attributes[1].Options[0].PriceCents = nil
	if _, err := product.Compute(ty, sel, catalog.Allergens); err == nil {
		t.Error("an option without a price was accepted")
	}
}

func TestRefusedChoices(t *testing.T) {
	ty := priced(library(t)["bolo-caseiro"].Clone())
	ok := pick(ty)
	with := func(a product.Answer) product.Selection {
		s := ok
		s.Answers = append(slices.Clone(ok.Answers), a)
		return s
	}
	for name, s := range map[string]product.Selection{
		"unknown step":    with(product.Answer{Attr: "nao-existe"}),
		"unknown option":  with(product.Answer{Attr: "cobertura", Options: []product.Chosen{{ID: "x"}}}),
		"two on single":   with(product.Answer{Attr: "cobertura", Options: []product.Chosen{{ID: "chocolate"}, {ID: "goiabada"}}}),
		"repeated":        with(product.Answer{Attr: "complementos", Options: []product.Chosen{{ID: "nozes"}, {ID: "nozes"}}}),
		"text on options": with(product.Answer{Attr: "cobertura", Text: "oi"}),
		"option quantity": with(product.Answer{Attr: "complementos", Options: []product.Chosen{{ID: "nozes", Quantity: 3}}}),
		"zero quantity":   {Quantity: 0, Answers: ok.Answers},
		"too many":        {Quantity: 21, Answers: ok.Answers},
		"answered twice":  {Quantity: 1, Answers: append(slices.Clone(ok.Answers), ok.Answers[0])},
	} {
		if _, err := product.Compute(ty, s, catalog.Allergens); err == nil {
			t.Errorf("%s accepted", name)
		}
	}
	// An option the shop turned off after the page was loaded is refused.
	for i := range ty.Attributes[0].Options {
		if ty.Attributes[0].Options[i].ID == ok.Answers[0].Options[0].ID {
			ty.Attributes[0].Options[i].Active = false
		}
	}
	if _, err := product.Compute(ty, ok, catalog.Allergens); err == nil {
		t.Error("an option that is off was accepted")
	}
	// An off product is refused.
	ty.Active = false
	if _, err := product.Compute(ty, ok, catalog.Allergens); err == nil {
		t.Error("an inactive product was priced")
	}
}

// The same name twice is the same thing twice, whatever the case, the accents,
// the spaces or the punctuation: the shop is told, and nothing is saved.
func TestRepeatedNamesAreRefused(t *testing.T) {
	good := priced(library(t)["bolo-confeitado"].Clone())
	clone := func(f func(*product.Type)) product.Type {
		var c product.Type
		raw, _ := json.Marshal(good)
		_ = json.Unmarshal(raw, &c)
		f(&c)
		return c
	}
	opts := func(c *product.Type) *product.Attribute {
		for i := range c.Attributes {
			if len(c.Attributes[i].Options) > 1 {
				return &c.Attributes[i]
			}
		}
		t.Fatal("no attribute with options")
		return nil
	}
	for name, f := range map[string]func(*product.Type){
		"option, upper case": func(c *product.Type) {
			a := opts(c)
			o := a.Options[0]
			o.ID, o.Name = o.ID+"-2", strings.ToUpper(o.Name)
			a.Options = append(a.Options, o)
		},
		"option, accents and spaces": func(c *product.Type) {
			a := opts(c)
			o := a.Options[0]
			o.ID, o.Name = o.ID+"-2", "  "+strings.ReplaceAll(o.Name, " ", "   ")+"! "
			a.Options = append(a.Options, o)
		},
		"attribute": func(c *product.Type) {
			a := c.Attributes[0]
			a.ID, a.Name = a.ID+"-2", strings.ToLower(a.Name)
			c.Attributes = append(c.Attributes, a)
		},
		"group": func(c *product.Type) {
			g := c.Groups[0]
			g.ID, g.Name = g.ID+"-2", strings.ToUpper(g.Name)
			c.Groups = append(c.Groups, g)
		},
	} {
		for _, publish := range []bool{false, true} {
			if err := product.Check(clone(f), publish, vocab); err == nil || !strings.Contains(err.Error(), "repetid") {
				t.Errorf("%s (publish %v): %v", name, publish, err)
			}
		}
	}
	// A name has to be something a person can read: letters or numbers, no control characters.
	for name, f := range map[string]func(*product.Type){
		"product, only punctuation": func(c *product.Type) { c.Name = "!!!" },
		"product, line break":       func(c *product.Type) { c.Name = "Bolo\nde fubá" },
		"product, NUL":              func(c *product.Type) { c.Name = "Bolo\x00X" },
		"option, only punctuation":  func(c *product.Type) { opts(c).Options[0].Name = "--" },
		"option, tab":               func(c *product.Type) { opts(c).Options[0].Name = "Red\tvelvet" },
		"attribute, NUL":            func(c *product.Type) { c.Attributes[0].Name = "Tamanho\x00" },
		"group, only punctuation":   func(c *product.Type) { c.Groups[0].Name = "?" },
	} {
		if err := product.Check(clone(f), false, vocab); err == nil {
			t.Errorf("%s: accepted", name)
		}
	}
	if product.NameKey("Bolo de Óreo!") != product.NameKey("  bolo   DE oreo") || product.NameKey("Bolo A") == product.NameKey("Bolo B") {
		t.Error("NameKey folds case, accents, spaces and punctuation, and nothing else")
	}
	if err := product.Check(good, true, vocab); err != nil {
		t.Fatalf("the library model must still pass: %v", err)
	}
}

// A product whose price the shop works out with each customer is a product: it
// can be published without a price, and says so in the estimate.
func TestAPriceAgreedWithTheCustomer(t *testing.T) {
	ty := product.Type{ID: "x", Name: "Bolo sob medida", Active: true, PriceOnRequest: true,
		Quantity: product.Quantity{Min: 1, Max: 5, Step: 1},
		Groups:   []product.Group{{ID: "g", Name: "G"}},
		Attributes: []product.Attribute{{ID: "rec", GroupID: "g", Name: "Recheio", Active: true, Interaction: product.Single,
			Options: []product.Option{{ID: "a", Name: "Doce de leite", Active: true, Charge: product.OnRequest, Edible: true, Reviewed: true}}}}}
	if err := product.Check(ty, true, vocab); err != nil {
		t.Fatalf("no price, agreed later: %v", err)
	}
	r := compute(t, ty, product.Selection{Quantity: 1, Answers: []product.Answer{{Attr: "rec", Options: []product.Chosen{{ID: "a"}}}}})
	if !r.Partial || r.TotalCents != 0 || !slices.ContainsFunc(r.Lines, func(l product.Line) bool { return l.Code == "ON_REQUEST" && l.Charge == product.OnRequest }) {
		t.Errorf("the estimate must say the value is agreed later: %+v", r)
	}
	// Without the flag the same product still needs a price source.
	ty.PriceOnRequest = false
	if err := product.Check(ty, true, vocab); err == nil {
		t.Error("a product with no price and no flag was publishable")
	}
	// A fixed price and "agreed later" contradict each other.
	ty.PriceOnRequest, ty.BaseCents = true, cents(5000)
	if err := product.Check(ty, false, vocab); err == nil {
		t.Error("a base price together with a price agreed later was accepted")
	}
}

func TestCheckCatchesBrokenConfigurations(t *testing.T) {
	good := priced(library(t)["bolo-confeitado"].Clone())
	clone := func(f func(*product.Type)) product.Type {
		var c product.Type
		raw, _ := json.Marshal(good)
		_ = json.Unmarshal(raw, &c)
		f(&c)
		return c
	}
	for name, f := range map[string]func(*product.Type){
		"duplicate attribute": func(c *product.Type) { c.Attributes = append(c.Attributes, c.Attributes[0]) },
		"unknown group":       func(c *product.Type) { c.Attributes[0].GroupID = "nada" },
		"unknown kind":        func(c *product.Type) { c.Attributes[0].Interaction = "voz" },
		"min over max":        func(c *product.Type) { c.Attributes[3].Min, c.Attributes[3].Max = 3, 1 },
		"condition forward": func(c *product.Type) {
			c.Attributes[0].VisibleWhen = []product.Condition{{Attr: "texto-do-topo", In: []string{"x"}}}
		},
		"condition unknown": func(c *product.Type) {
			c.Attributes[9].VisibleWhen = []product.Condition{{Attr: "fantasma", In: []string{"x"}}}
		},
		"condition option": func(c *product.Type) { c.Attributes[9].VisibleWhen[0].In = []string{"fantasma"} },
		"rule dangling": func(c *product.Type) {
			c.Rules = []product.Rule{{Kind: "requires", If: product.Ref{Attr: "x", Option: "y"}, Then: []product.Ref{{Attr: "x", Option: "z"}}}}
		},
		"size without weight": func(c *product.Type) { c.Attributes[1].Options[0].WeightG = 0 },
		"unknown look":        func(c *product.Type) { c.Attributes[2].Options[0].Look = "neon" },
		"unknown allergen":    func(c *product.Type) { c.Attributes[2].Options[0].Contains = []string{"poeira"} },
		"price out of range":  func(c *product.Type) { c.Attributes[2].Options[0].PriceCents = cents(-1) },
		"tiers repeat w/o":    func(c *product.Type) { c.Tiers = nil },
		"no price source": func(c *product.Type) {
			c.BaseCents = nil
			for i := range c.Attributes {
				for j := range c.Attributes[i].Options {
					c.Attributes[i].Options[j].PriceCents = cents(0)
				}
			}
		},
		"per kg without size": func(c *product.Type) {
			c.Attributes = slices.DeleteFunc(c.Attributes, func(a product.Attribute) bool { return a.Interaction == product.Size })
		},
	} {
		if err := product.Check(clone(f), true, vocab); err == nil {
			t.Errorf("%s: no problem found", name)
		}
	}
	if err := product.Check(good, true, vocab); err != nil {
		t.Fatal(err)
	}
}

func TestACopyIsIndependent(t *testing.T) {
	tpl := library(t)["bolo-confeitado"]
	a, b := tpl.Clone(), tpl.Clone()
	if a.Origin == nil || a.Origin.TemplateKey != "bolo-confeitado" || a.Origin.Version != 1 {
		t.Fatalf("origin: %+v", a.Origin)
	}
	a.Name = "Meu bolo"
	a.Attributes[2].Options[0].Name = "Alterada"
	a.Attributes[2].Options[0].Active = false
	a.Attributes = a.Attributes[:2]
	a.Rules = append(a.Rules, product.Rule{Kind: "requires"})
	if b.Name == "Meu bolo" || b.Attributes[2].Options[0].Name == "Alterada" || len(b.Attributes) != len(tpl.Type.Attributes) ||
		tpl.Type.Attributes[2].Options[0].Name == "Alterada" || tpl.Type.Name == "Meu bolo" {
		t.Error("a change reached the library or another copy")
	}
}

func TestTheSnapshotKeepsWhatWasOrdered(t *testing.T) {
	ty := priced(library(t)["bolo-caseiro"].Clone())
	sel := pick(ty)
	snap, err := product.TakeSnapshot(ty, sel, catalog.Allergens)
	if err != nil {
		t.Fatal(err)
	}
	raw, _ := json.Marshal(snap)
	// The shop renames and reprices afterwards; the order does not move.
	ty.Name = "Outro nome"
	ty.Attributes[0].Options[0].Name = "Outro sabor"
	ty.Attributes[0].Options[0].PriceCents = cents(99999)
	var back product.Snapshot
	if err := json.Unmarshal(raw, &back); err != nil {
		t.Fatal(err)
	}
	if back.Product != "Bolo Caseiro" || back.Origin == nil || back.Items[0].Attr != "Sabor" || back.Items[0].Options[0] != "Fubá" ||
		back.Result.TotalCents != compute(t, priced(library(t)["bolo-caseiro"].Clone()), sel).TotalCents {
		t.Errorf("snapshot: %s", raw)
	}
}

func TestAllergensAreDeclaredNotAssumed(t *testing.T) {
	ty := priced(library(t)["bolo-caseiro"].Clone())
	r := compute(t, ty, pick(ty))
	if !r.Allergens.Unknown {
		t.Error("edible options not reviewed must read as unknown, not as free of allergens")
	}
	for i := range ty.Attributes {
		for j := range ty.Attributes[i].Options {
			o := &ty.Attributes[i].Options[j]
			o.Reviewed = true
			if o.ID == "fuba" {
				o.Contains, o.MayContain = []string{"ovos"}, []string{"leite", "ovos"}
			}
		}
	}
	r = compute(t, ty, pick(ty))
	if r.Allergens.Unknown || !slices.Equal(r.Allergens.Contains, []string{"ovos"}) || !slices.Equal(r.Allergens.MayContain, []string{"leite"}) {
		t.Errorf("allergens: %+v", r.Allergens)
	}
}

func TestTierFeesAndWeightBandsAreChecked(t *testing.T) {
	base := func() product.Type {
		return product.Type{ID: "bolo", Name: "Bolo", Active: true, BaseCents: cents(1000), Tiers: &product.TierRange{Min: 1, Max: 3}}
	}
	bad := map[string]func(*product.Type){
		"fee for no tier":     func(x *product.Type) { x.TierFees = []product.TierFee{{Tiers: 0, Cents: cents(100)}} },
		"split not adding up": func(x *product.Type) { x.TierFees = []product.TierFee{{Tiers: 2, SplitBps: []int{6000, 3000}}} },
		"fee out of range":    func(x *product.Type) { x.TierFees = []product.TierFee{{Tiers: 4, Cents: cents(100)}} },
		"fee repeated": func(x *product.Type) {
			x.TierFees = []product.TierFee{{Tiers: 2, Cents: cents(1)}, {Tiers: 2, Cents: cents(2)}}
		},
		"negative fee":         func(x *product.Type) { x.TierFees = []product.TierFee{{Tiers: 2, Cents: cents(-1)}} },
		"bands out of order":   func(x *product.Type) { x.WeightBands = []product.WeightBand{{UpToG: 2000}, {UpToG: 1000}} },
		"tolerance above half": func(x *product.Type) { x.Weighing = &product.Weighing{ToleranceBps: 6000} },
	}
	for name, change := range bad {
		x := base()
		change(&x)
		if err := product.Check(x, false, vocab); err == nil {
			t.Errorf("%s was accepted", name)
		}
	}
	x := base()
	x.TierFees = []product.TierFee{{Tiers: 2, Cents: cents(3000), ExtraLeadDays: 1}}
	x.WeightBands = []product.WeightBand{{UpToG: 2000, LeadDays: 2}, {UpToG: 5000, LeadDays: 3}}
	x.Weighing = &product.Weighing{ToleranceBps: 1000}
	if err := product.Check(x, false, vocab); err != nil {
		t.Errorf("a valid configuration was refused: %v", err)
	}
}

// A size chosen once for the whole product is shared between the tiers as the
// shop says; a number of tiers may ask a least weight or be off the shelf.
func TestTierRulesShapeASingleSize(t *testing.T) {
	ty := product.Type{ID: "bolo", Name: "Bolo", Active: true, BasePerKgCents: cents(10000), Tiers: &product.TierRange{Min: 1, Max: 3},
		TierFees: []product.TierFee{{Tiers: 2, Cents: cents(0), MinG: 2500, SplitBps: []int{6000, 4000}}, {Tiers: 3, Off: true}},
		Groups:   []product.Group{{ID: "g", Name: "G"}},
		Attributes: []product.Attribute{{ID: "tam", GroupID: "g", Name: "Tamanho", Active: true, Interaction: product.Size, Required: true,
			Options: []product.Option{{ID: "a", Name: "2 kg", Active: true, Charge: product.Fixed, PriceCents: cents(0), WeightG: 2000},
				{ID: "b", Name: "3 kg", Active: true, Charge: product.Fixed, PriceCents: cents(0), WeightG: 3000}}}}}
	sel := func(size string, tiers int) product.Selection {
		return product.Selection{Quantity: 1, Tiers: tiers, Answers: []product.Answer{{Attr: "tam", Options: []product.Chosen{{ID: size}}}}}
	}
	got := compute(t, ty, sel("b", 2))
	if got.TotalCents != 30000 || len(got.Lines) != 2 || got.Lines[0].WeightG != 1800 || got.Lines[1].WeightG != 1200 {
		t.Errorf("split: %+v", got.Lines)
	}
	for name, s := range map[string]product.Selection{"under the least weight": sel("a", 2), "tiers off the shelf": sel("b", 3)} {
		if _, err := product.Compute(ty, s, nil); err == nil {
			t.Errorf("%s was accepted", name)
		}
	}
}
