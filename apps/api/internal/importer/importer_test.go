package importer_test

import (
	"slices"
	"strings"
	"testing"

	"criedoseujeito/api/internal/catalog"
	"criedoseujeito/api/internal/importer"
	"criedoseujeito/api/internal/product"
)

func base() catalog.Document {
	return catalog.NewDocument(catalog.Policy{Mode: catalog.ByWeight, ToleranceBps: 1000})
}

func ctx(t *testing.T) importer.Context {
	t.Helper()
	tpl, err := importer.Templates()
	if err != nil {
		t.Fatal(err)
	}
	return importer.Context{Doc: base(), Made: map[string]importer.Made{}, Photos: map[string]importer.PhotoInfo{},
		Staged: map[string]string{"p1": "d1", "p2": "d2"}, Templates: tpl, MaxProducts: 100, MaxPhotos: 100}
}

func plain(ref, name string) importer.ProductIn { return importer.ProductIn{Ref: ref, Name: name} }

func TestSlug(t *testing.T) {
	for in, want := range map[string]string{
		"Bolo de Cenoura com Chocolate": "bolo-de-cenoura-com-chocolate", "  Pão de Mel!! ": "pao-de-mel", "Açaí & Coco": "acai-coco",
		"---": "", "": "", strings.Repeat("a", 60): strings.Repeat("a", 40), "Torta de Limão Siciliano e Mousse de Maracujá": "torta-de-limao-siciliano-e-mousse-de-mar",
	} {
		if got := importer.Slug(in); got != want {
			t.Errorf("Slug(%q) = %q, want %q", in, got, want)
		}
	}
}

func TestACustomProductBecomesAValidDraftProductWithoutAPrice(t *testing.T) {
	c := ctx(t)
	in := importer.ProductIn{Ref: "red-velvet", Name: "Bolo Red Velvet", Description: "Massa vermelha com cream cheese.", Category: "Bolos e tortas",
		Options: map[string][]importer.OptionIn{
			"recheio": {{Name: "Cream cheese", Contains: []string{"leite"}}, {Name: "Doce de leite"}},
			"massa":   {{Name: "Red velvet", Contains: []string{"gluten", "ovos", "leite"}, MayContain: []string{"castanhas"}}},
			"tamanho": {{Name: "A combinar"}},
		}, MultiSelect: []string{"Recheio"}, Required: []string{"massa"}}
	r := importer.Plan(c, []importer.ProductIn{in})
	o := r.Outcomes[0]
	if o.Action != importer.Create || len(o.Reasons) != 0 {
		t.Fatalf("outcome = %+v", o)
	}
	ty := r.Doc.ProductTypes[0]
	if ty.ID != "red-velvet" || !ty.PriceOnRequest || ty.BaseCents != nil || !ty.Active || ty.Origin != nil {
		t.Errorf("product = %+v", ty)
	}
	var order []string
	for _, a := range ty.Attributes {
		order = append(order, a.ID)
	}
	if !slices.Equal(order, []string{"tamanho", "massa", "recheio"}) { // the usual order of a cake, not alphabetical
		t.Errorf("attribute order = %v", order)
	}
	for _, a := range ty.Attributes {
		for _, op := range a.Options {
			if op.Reviewed || op.ReviewedAt != "" || op.ReviewedBy != "" {
				t.Errorf("%s/%s came reviewed", a.ID, op.ID) // only the confectioner confirms allergens
			}
			if op.Charge != product.OnRequest || op.PriceCents != nil {
				t.Errorf("%s/%s has a price: %+v", a.ID, op.ID, op)
			}
			if a.ID == "tamanho" && op.Edible {
				t.Errorf("a size is not food")
			}
		}
	}
	massa := ty.Attributes[1]
	if !massa.Required || massa.Interaction != product.Single || !slices.Equal(massa.Options[0].Contains, []string{"gluten", "ovos", "leite"}) || !massa.Options[0].Edible {
		t.Errorf("massa = %+v", massa)
	}
	if rec := ty.Attributes[2]; rec.Interaction != product.Multi || rec.Required {
		t.Errorf("recheio = %+v", rec)
	}
	if err := (&r.Doc).Valid(); err != nil {
		t.Errorf("the result is not a valid catalogue: %v", err)
	}
}

func TestAModelProductKeepsItsStructureAndGetsTheAgentsOptions(t *testing.T) {
	c := ctx(t)
	price := int64(12000)
	in := importer.ProductIn{Name: "Bolo de festa", Model: "bolo-confeitado", PriceCents: &price,
		Options: map[string][]importer.OptionIn{"massa": {{Name: "Branca"}, {Name: "Cenoura com chocolate", Contains: []string{"ovos"}}}, "Recheio": {{Name: "Ninho com morango"}}}}
	r := importer.Plan(c, []importer.ProductIn{in})
	o := r.Outcomes[0]
	if o.Action != importer.Create || o.ProductID != "bolo-de-festa" {
		t.Fatalf("outcome = %+v", o)
	}
	ty := r.Doc.ProductTypes[0]
	if ty.Origin == nil || ty.Origin.TemplateKey != "bolo-confeitado" || ty.PriceOnRequest || ty.BaseCents == nil || *ty.BaseCents != price {
		t.Errorf("product = %+v", ty)
	}
	find := func(attr, opt string) *product.Option {
		for i, a := range ty.Attributes {
			if a.ID == attr {
				for j, op := range a.Options {
					if op.ID == opt {
						return &ty.Attributes[i].Options[j]
					}
				}
			}
		}
		return nil
	}
	if op := find("massa", "branca"); op == nil || !op.Active {
		t.Errorf("an option the model had is not active: %+v", op) // not duplicated either
	}
	if op := find("massa", "cenoura-com-chocolate"); op == nil || op.Charge != product.OnRequest || op.PriceCents != nil || op.Reviewed || !slices.Equal(op.Contains, []string{"ovos"}) {
		t.Errorf("new option = %+v", op)
	}
	if find("recheio", "ninho-com-morango") == nil {
		t.Error("the filling was not added")
	}
	n := 0
	for _, op := range ty.Attributes[2].Options {
		if op.ID == "branca" {
			n++
		}
	}
	if n > 1 {
		t.Error("an existing option was duplicated")
	}
	if err := (&r.Doc).Valid(); err != nil {
		t.Errorf("not a valid catalogue: %v", err)
	}
}

func TestWhatCannotBecomeAProductIsRefusedWithTheReason(t *testing.T) {
	c := ctx(t)
	for name, tc := range map[string]struct {
		in   importer.ProductIn
		want string
	}{
		"no name":           {importer.ProductIn{}, "ref"},
		"unknown model":     {importer.ProductIn{Name: "X", Model: "inexistente"}, "modelo: desconhecido"},
		"unknown attr":      {importer.ProductIn{Name: "X", Model: "bolo-confeitado", Options: map[string][]importer.OptionIn{"sabor": {{Name: "A"}}}}, "o modelo não tem este atributo"},
		"size attribute":    {importer.ProductIn{Name: "X", Model: "bolo-confeitado", Options: map[string][]importer.OptionIn{"tamanho": {{Name: "G"}}}}, "ajuste este no painel"},
		"invented allergen": {importer.ProductIn{Name: "X", Options: map[string][]importer.OptionIn{"massa": {{Name: "A", Contains: []string{"glitter"}}}}}, "não está na lista"},
		"long summary":      {importer.ProductIn{Name: "X", Description: strings.Repeat("a", 201)}, "descricao"},
		"negative price":    {func() importer.ProductIn { p := int64(-1); return importer.ProductIn{Name: "X", PriceCents: &p} }(), "precoCentavos"},
		"bad drawing":       {importer.ProductIn{Name: "X", Drawing: "dragon"}, "desenho"},
		"unknown photo":     {importer.ProductIn{Name: "X", Photos: []string{"nope"}}, "fotos"},
		"empty option":      {importer.ProductIn{Name: "X", Options: map[string][]importer.OptionIn{"massa": {{Name: "  "}}}}, "sem nome"},
	} {
		r := importer.Plan(c, []importer.ProductIn{tc.in})
		o := r.Outcomes[0]
		if o.Action != importer.Refuse || !strings.Contains(strings.Join(o.Reasons, "|"), tc.want) {
			t.Errorf("%s: %+v, want a reason with %q", name, o, tc.want)
		}
		if len(r.Doc.ProductTypes) != 0 {
			t.Errorf("%s: a refused product reached the catalogue", name)
		}
	}
}

func TestAReimportNeverOverwritesWhatTheShopDid(t *testing.T) {
	c := ctx(t)
	in := importer.ProductIn{Ref: "a", Name: "Bolo A", Photos: []string{"p1"}, Options: map[string][]importer.OptionIn{"massa": {{Name: "Baunilha"}}}}
	first := importer.Plan(c, []importer.ProductIn{in, plain("b", "Bolo B")})
	if first.Outcomes[0].Action != importer.Create || first.Outcomes[0].PhotoAction != importer.PhotoAttach || first.Outcomes[1].Action != importer.Create {
		t.Fatalf("first = %+v", first.Outcomes)
	}
	// What the import recorded, and the catalogue as the shop has it.
	made := map[string]importer.Made{}
	for _, o := range first.Outcomes {
		made[o.Ref] = importer.Made{ProductID: o.ProductID, ContentHash: o.Hash, PhotoHash: o.PhotoDigest}
	}
	next := func(doc catalog.Document) importer.Context {
		c2 := ctx(t)
		c2.Doc, c2.Made = doc, made
		c2.Photos = map[string]importer.PhotoInfo{"a": {Has: true, Digest: "d1"}}
		return c2
	}

	// The same batch again changes nothing.
	again := importer.Plan(next(first.Doc), []importer.ProductIn{in, plain("b", "Bolo B")})
	for _, o := range again.Outcomes {
		if o.Action != importer.Unchanged {
			t.Errorf("same batch: %+v", o)
		}
	}
	// The agent now says more: the untouched product is updated, in place.
	more := in
	more.Description = "Agora com descrição."
	more.Options = map[string][]importer.OptionIn{"massa": {{Name: "Baunilha"}, {Name: "Chocolate"}}}
	r := importer.Plan(next(first.Doc), []importer.ProductIn{more})
	if r.Outcomes[0].Action != importer.Update || len(r.Doc.ProductTypes) != 2 || r.Doc.ProductTypes[0].Summary != "Agora com descrição." {
		t.Fatalf("update = %+v", r.Outcomes)
	}
	// The shop edited product A and removed product B: both are left alone, and said so.
	edited := first.Doc
	edited.ProductTypes = slices.Clone(first.Doc.ProductTypes)
	edited.ProductTypes[0].Name = "Bolo A da casa"
	edited.ProductTypes = edited.ProductTypes[:1]
	r = importer.Plan(next(edited), []importer.ProductIn{more, plain("b", "Bolo B")})
	if r.Outcomes[0].Action != importer.Skip || r.Outcomes[0].Reasons[0] != importer.EditedByShop ||
		r.Outcomes[1].Action != importer.Skip || r.Outcomes[1].Reasons[0] != importer.RemovedByShop {
		t.Errorf("shop's work = %+v", r.Outcomes)
	}
	if r.Doc.ProductTypes[0].Name != "Bolo A da casa" || len(r.Doc.ProductTypes) != 1 {
		t.Errorf("the shop's edit did not survive: %+v", r.Doc.ProductTypes)
	}
	// A product the shop made itself with the same id is never taken.
	own := ctx(t)
	own.Doc = first.Doc
	r = importer.Plan(own, []importer.ProductIn{plain("a", "Outro A")})
	if r.Outcomes[0].Action != importer.Refuse || !strings.Contains(r.Outcomes[0].Reasons[0], "já existe um produto da loja") {
		t.Errorf("same id as the shop's product: %+v", r.Outcomes[0])
	}
}

func TestPhotosFollowTheShopsChoices(t *testing.T) {
	in := importer.ProductIn{Ref: "a", Name: "Bolo A", Photos: []string{"p2", "p1"}}
	c := ctx(t)
	first := importer.Plan(c, []importer.ProductIn{in})
	if o := first.Outcomes[0]; o.PhotoAction != importer.PhotoAttach || o.PhotoID != "p2" || len(o.Notes) == 0 {
		t.Fatalf("first photo = %+v", o) // only the first photo is used, and it is said
	}
	made := map[string]importer.Made{"a": {ProductID: "a", ContentHash: first.Outcomes[0].Hash, PhotoHash: "d2"}}
	step := func(photo importer.PhotoInfo, staged string) importer.Outcome {
		c2 := ctx(t)
		c2.Doc, c2.Made = first.Doc, made
		c2.Photos = map[string]importer.PhotoInfo{"a": photo}
		in2 := in
		in2.Photos = []string{staged}
		return importer.Plan(c2, []importer.ProductIn{in2}).Outcomes[0]
	}
	if o := step(importer.PhotoInfo{Has: true, Digest: "d2"}, "p1"); o.PhotoAction != importer.PhotoReplace { // still the import's own
		t.Errorf("untouched photo: %+v", o)
	}
	if o := step(importer.PhotoInfo{Has: true, Digest: "chosen-by-shop"}, "p1"); o.PhotoAction != importer.PhotoKeep { // the shop's choice stays
		t.Errorf("photo changed by the shop: %+v", o)
	}
	if o := step(importer.PhotoInfo{Has: true, Digest: "d2"}, "p2"); o.PhotoAction != importer.PhotoNone {
		t.Errorf("same photo: %+v", o)
	}
	if o := step(importer.PhotoInfo{}, "p1"); o.PhotoAction != importer.PhotoAttach {
		t.Errorf("photo removed by the shop and a new one sent: %+v", o)
	}
}

func TestThePlansLimitsRefuseTheExcessOneByOne(t *testing.T) {
	c := ctx(t)
	c.MaxProducts, c.MaxPhotos = 2, 1
	r := importer.Plan(c, []importer.ProductIn{
		{Ref: "a", Name: "A", Photos: []string{"p1"}}, {Ref: "b", Name: "B", Photos: []string{"p2"}}, plain("c", "C")})
	got := []string{r.Outcomes[0].Action, r.Outcomes[1].Action, r.Outcomes[2].Action}
	if !slices.Equal(got, []string{importer.Create, importer.Create, importer.Refuse}) || !strings.Contains(r.Outcomes[2].Reasons[0], "plano") {
		t.Errorf("products = %v %+v", got, r.Outcomes[2])
	}
	if r.Outcomes[0].PhotoAction != importer.PhotoAttach || r.Outcomes[1].PhotoAction != importer.PhotoNone || len(r.Outcomes[1].Notes) == 0 {
		t.Errorf("photos = %+v / %+v", r.Outcomes[0], r.Outcomes[1]) // the second keeps its product, loses its photo, and is told
	}
	if importer.Summary(r.Outcomes)[importer.Refuse] != 1 || len(r.Doc.ProductTypes) != 2 {
		t.Errorf("summary/doc = %v %d", importer.Summary(r.Outcomes), len(r.Doc.ProductTypes))
	}
	// The same ref twice in a batch.
	c = ctx(t)
	r = importer.Plan(c, []importer.ProductIn{plain("a", "A"), plain("a", "A de novo")})
	if r.Outcomes[1].Action != importer.Refuse || !strings.Contains(r.Outcomes[1].Reasons[0], "repetido") {
		t.Errorf("repeated ref: %+v", r.Outcomes[1])
	}
}

func TestOptionsTakeAPlainNameOrAStrictObject(t *testing.T) {
	var ok map[string][]importer.OptionIn
	if err := jsonStrict(`{"massa":["Baunilha",{"nome":"Cenoura","contem":["ovos"]}]}`, &ok); err != nil || ok["massa"][0].Name != "Baunilha" || ok["massa"][1].Contains[0] != "ovos" {
		t.Errorf("%+v %v", ok, err)
	}
	// An agent that claims a review finds out, instead of being ignored.
	if err := jsonStrict(`{"massa":[{"nome":"X","allergensReviewed":true}]}`, &ok); err == nil {
		t.Error("allergensReviewed was accepted")
	}
	if err := jsonStrict(`{"massa":[42]}`, &ok); err == nil {
		t.Error("a number was accepted as an option")
	}
}
