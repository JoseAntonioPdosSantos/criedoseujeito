package httpapi_test

import (
	"encoding/json"
	"net/http"
	"strings"
	"testing"

	"criedoseujeito/api/internal/product"
)

// bouquet is a product that is not a cake: presets belong to the engine, not to confectionery.
func bouquet() product.Type {
	opt := func(id, name string, price int64) product.Option {
		return product.Option{ID: id, Name: name, Active: true, Charge: product.Fixed, PriceCents: cents(price), Edible: false, Reviewed: true, Contains: []string{}, MayContain: []string{}}
	}
	return product.Type{ID: "buque", Name: "Buquê de flores", Active: true, BaseCents: cents(5000),
		Quantity: product.Quantity{Min: 1, Max: 5, Step: 1},
		Groups:   []product.Group{{ID: "g", Name: "Buquê"}},
		Attributes: []product.Attribute{
			{ID: "flor", GroupID: "g", Name: "Flor", Active: true, Interaction: product.Single, Required: true,
				Options: []product.Option{opt("rosa", "Rosa", 3000), opt("girassol", "Girassol", 2000)}},
			{ID: "papel", GroupID: "g", Name: "Papel", Active: true, Position: 1, Interaction: product.Single,
				Options: []product.Option{opt("kraft", "Kraft", 0), opt("seda", "Seda", 800)}},
		},
		Rules: []product.Rule{},
	}
}

func presetSel(flor, papel string) product.Selection {
	s := product.Selection{Quantity: 1, Answers: []product.Answer{{Attr: "flor", Options: []product.Chosen{{ID: flor}}}}}
	if papel != "" {
		s.Answers = append(s.Answers, product.Answer{Attr: "papel", Options: []product.Chosen{{ID: papel}}})
	}
	return s
}

type offeredReply struct {
	Document struct {
		ProductTypes []struct {
			ID      string
			Presets []struct {
				ID, Name      string
				EstimateCents *int64
				Complete      bool
			}
			BaseCents *int64
		}
	}
	Photos map[string]string
}

func TestAProductHasPresetsThatReachTheCustomerAsStartingPoints(t *testing.T) {
	e := setup(t)
	a, b := e.login("a@exemplo.test"), e.login("b@exemplo.test")
	e.publish(a, 1)

	ty := bouquet()
	ty.Presets = []product.Preset{
		{ID: "rosas", Name: "Rosas com seda", Summary: "Clássico.", Active: true, Position: 2, Selection: presetSel("rosa", "seda")},
		{ID: "campo", Name: "Girassóis", Active: true, Featured: true, Position: 1, Selection: presetSel("girassol", "")},
		{ID: "livre", Name: "Monte do seu jeito", Active: true, Position: 3, Selection: product.Selection{}},
		{ID: "off", Name: "Desligado", Active: false, Selection: presetSel("rosa", "")},
		{ID: "velho", Name: "Aponta para o que sumiu", Active: true, Selection: presetSel("lirio", "")}, // an option that does not exist
	}
	doc := e.catalog("GET", "", nil, a, 200).Draft
	doc.Document.ProductTypes = append(doc.Document.ProductTypes, ty)
	// A preset that points at something gone never stops the product from being saved or published.
	saved := e.catalog("PUT", "", map[string]any{"revision": doc.Revision, "document": doc.Document}, a, 200)
	e.catalog("POST", "/publish", map[string]any{"revision": saved.Draft.Revision}, a, 200)

	customer := e.customerOf("a", ana)
	var got offeredReply
	w := e.do("GET", "/api/v1/public/catalog", "", customer)
	if w.Code != 200 {
		t.Fatalf("catalog: %d %s", w.Code, w.Body)
	}
	_ = json.Unmarshal(w.Body.Bytes(), &got)
	var found bool
	for _, p := range got.Document.ProductTypes {
		if p.ID != "buque" {
			continue
		}
		found = true
		var ids []string
		for _, m := range p.Presets {
			ids = append(ids, m.ID)
		}
		// Featured first, then the shop's order; the off one and the broken one are not offered.
		if strings.Join(ids, ",") != "campo,rosas,livre" {
			t.Fatalf("offered presets %v", ids)
		}
		// The estimate is the engine's price for the product: 50,00 base + 30,00 rosa + 8,00 seda.
		if p.Presets[1].EstimateCents == nil || *p.Presets[1].EstimateCents != 8800 || !p.Presets[1].Complete {
			t.Errorf("estimate of rosas: %+v", p.Presets[1])
		}
		if p.Presets[0].EstimateCents == nil || *p.Presets[0].EstimateCents != 7000 {
			t.Errorf("estimate of the one without paper: %+v", p.Presets[0])
		}
		if p.Presets[2].EstimateCents != nil || p.Presets[2].Complete {
			t.Errorf("an unfinished preset has an estimate: %+v", p.Presets[2])
		}
		if p.BaseCents != nil {
			t.Error("the product's prices reached the customer")
		}
	}
	if !found {
		t.Fatal("the product is not on offer")
	}
	if strings.Contains(w.Body.String(), "lirio") || strings.Contains(w.Body.String(), "Desligado") {
		t.Error("a hidden preset leaked to the customer")
	}

	// The panel is told which presets need review, so the shop fixes them.
	if rev := e.do("GET", "/api/v1/shop/catalog/presets-review", "", a); rev.Code != 200 || !strings.Contains(rev.Body.String(), "velho") || strings.Contains(rev.Body.String(), `"rosas"`) {
		t.Errorf("review: %d %s", rev.Code, rev.Body)
	}
	// Another shop sees none of this.
	if rev := e.do("GET", "/api/v1/shop/catalog/presets-review", "", b); rev.Code != 200 || strings.Contains(rev.Body.String(), "velho") {
		t.Errorf("another shop's review: %d %s", rev.Code, rev.Body)
	}
	if w := e.do("GET", "/api/v1/shop/catalog/presets-review", "", nil); w.Code != http.StatusUnauthorized {
		t.Errorf("without a session: %d", w.Code)
	}
}

func TestPresetPhotosFollowTheSameRulesAsProductPhotos(t *testing.T) {
	e := setup(t)
	a, b := e.login("a@exemplo.test"), e.login("b@exemplo.test")
	e.publish(a, 1)
	ty := bouquet()
	ty.Presets = []product.Preset{{ID: "rosas", Name: "Rosas", Active: true, Selection: presetSel("rosa", "")}}
	doc := e.catalog("GET", "", nil, a, 200).Draft
	doc.Document.ProductTypes = append(doc.Document.ProductTypes, ty)
	saved := e.catalog("PUT", "", map[string]any{"revision": doc.Revision, "document": doc.Document}, a, 200)

	base := "/api/v1/shop/products/"
	for key, want := range map[string]int{
		"buque.rosas": http.StatusNoContent, "buque.rosas.2": http.StatusNoContent, "buque.rosas.5": http.StatusNoContent,
		"buque.rosas.1": http.StatusNotFound, "buque.rosas.6": http.StatusNotFound, "buque.rosas.x": http.StatusNotFound,
		"buque.nao-existe": http.StatusNotFound, "buque.rosas.2.3": http.StatusNotFound, "nada.rosas": http.StatusNotFound,
	} {
		if w := e.putPhoto(a, base+key+"/photo", pngBytes()); w.Code != want {
			t.Errorf("photo %s: %d, want %d: %s", key, w.Code, want, w.Body)
		}
	}
	if w := e.putPhoto(b, base+"buque.rosas/photo", pngBytes()); w.Code != http.StatusNotFound {
		t.Errorf("another shop's preset: %d", w.Code)
	}

	// Customers see nothing until publication, and then only for a preset on offer.
	if w := e.do("GET", "/api/v1/public/shops/loja-a/products/buque.rosas/photo", "", nil); w.Code != http.StatusNotFound {
		t.Errorf("a draft photo is public: %d", w.Code)
	}
	e.catalog("POST", "/publish", map[string]any{"revision": saved.Draft.Revision}, a, 200)
	if w := e.do("GET", "/api/v1/public/shops/loja-a/products/buque.rosas/photo", "", nil); w.Code != 200 || w.Header().Get("Content-Type") != "image/jpeg" {
		t.Errorf("published preset photo: %d", w.Code)
	}
	if w := e.do("GET", "/api/v1/public/shops/loja-b/products/buque.rosas/photo", "", nil); w.Code != http.StatusNotFound {
		t.Errorf("under another shop's address: %d", w.Code)
	}

	// Taking the preset out of the catalogue takes its photos with it, so they stop using the plan.
	cur := e.catalog("GET", "", nil, a, 200).Draft
	for i := range cur.Document.ProductTypes {
		if cur.Document.ProductTypes[i].ID == "buque" {
			cur.Document.ProductTypes[i].Presets = nil
		}
	}
	e.catalog("PUT", "", map[string]any{"revision": cur.Revision, "document": cur.Document}, a, 200)
	again := e.catalog("GET", "", nil, a, 200).Draft
	e.catalog("POST", "/publish", map[string]any{"revision": again.Revision}, a, 200)
	if w := e.do("GET", "/api/v1/public/shops/loja-a/products/buque.rosas/photo", "", nil); w.Code != http.StatusNotFound {
		t.Errorf("a removed preset kept its photo: %d", w.Code)
	}
	var edit struct {
		Photos map[string]struct{ URL string }
	}
	_ = json.Unmarshal(e.do("GET", "/api/v1/shop/storefront-edit", "", a).Body.Bytes(), &edit)
	for key := range edit.Photos {
		if strings.HasPrefix(key, "buque.") {
			t.Errorf("a photo of a removed preset is still stored: %s", key)
		}
	}
}

func TestThePanelEstimatesAPresetWithTheProductsOwnEngine(t *testing.T) {
	e := setup(t)
	a, b := e.login("a@exemplo.test"), e.login("b@exemplo.test")
	desk := e.login("atendente@exemplo.test")
	e.publish(a, 1)
	doc := e.catalog("GET", "", nil, a, 200).Draft
	doc.Document.ProductTypes = append(doc.Document.ProductTypes, bouquet())
	e.catalog("PUT", "", map[string]any{"revision": doc.Revision, "document": doc.Document}, a, 200)

	ask := func(c *http.Cookie, product string, sel product.Selection) (int, map[string]any) {
		raw, _ := json.Marshal(map[string]any{"productId": product, "selection": sel})
		w := e.do("POST", "/api/v1/shop/catalog/preset-estimate", string(raw), c)
		var out map[string]any
		_ = json.Unmarshal(w.Body.Bytes(), &out)
		return w.Code, out
	}
	code, got := ask(a, "buque", presetSel("rosa", "seda"))
	if code != 200 || got["unitCents"] != float64(8800) || got["complete"] != true {
		t.Errorf("complete preset: %d %v", code, got)
	}
	code, got = ask(a, "buque", presetSel("rosa", ""))
	if code != 200 || got["unitCents"] != float64(8000) {
		t.Errorf("without paper: %d %v", code, got)
	}
	code, got = ask(a, "buque", product.Selection{})
	if code != 200 || got["unitCents"] != nil || len(got["missing"].([]any)) == 0 {
		t.Errorf("unfinished: %d %v", code, got)
	}
	code, got = ask(a, "buque", presetSel("lirio", ""))
	if code != 200 || got["problem"] == nil || got["unitCents"] != nil {
		t.Errorf("an option that does not exist: %d %v", code, got)
	}
	if code, _ := ask(a, "nao-existe", product.Selection{}); code != http.StatusNotFound {
		t.Errorf("unknown product: %d", code)
	}
	if code, _ := ask(b, "buque", product.Selection{}); code != http.StatusNotFound {
		t.Errorf("another shop's product: %d", code)
	}
	if code, _ := ask(desk, "buque", product.Selection{}); code != http.StatusForbidden {
		t.Errorf("the attendant: %d", code)
	}
	if code, _ := ask(nil, "buque", product.Selection{}); code != http.StatusUnauthorized {
		t.Errorf("without a session: %d", code)
	}
}
