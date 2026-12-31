package httpapi_test

import (
	"encoding/json"
	"image/color"
	"net/http"
	"strings"
	"testing"
)

type shopPage struct {
	Template, HeroPhotoURL string
	DraftPreview           bool
	Builders               []struct {
		ID, Name string
		Cake     bool
	}
	Branding struct {
		DisplayName string
		LogoURL     *string
	}
}

func (e *env) page(slug, query string, c *http.Cookie) (shopPage, string) {
	e.t.Helper()
	w := e.do("GET", "/api/v1/public/shops/"+slug+query, "", c)
	var p shopPage
	if w.Code != http.StatusOK || json.Unmarshal(w.Body.Bytes(), &p) != nil {
		e.t.Fatalf("page %s%s: %d %s", slug, query, w.Code, w.Body)
	}
	return p, w.Header().Get("Cache-Control")
}

func templated(name, template string) string {
	return strings.TrimSuffix(config(name, "", "", "", "", ""), "}") + `,"storefrontTemplate":"` + template + `"}`
}

// The template is part of the brand configuration (decision 0056): draft, publication and restoration are
// the ones of the identity, it stays in its shop, and only its staff sees the draft.
func TestStorefrontTemplateFollowsTheBrandDraft(t *testing.T) {
	e := setup(t)
	a, b := e.login("a@exemplo.test"), e.login("b@exemplo.test")
	desk := e.login("atendente@exemplo.test")

	// A shop opened after the templates starts on atelier; one from before stays on classic.
	if p, _ := e.page("loja-a", "", nil); p.Template != "atelier" || len(p.Builders) != 0 {
		t.Fatalf("a new shop with nothing published: %+v", p)
	}
	e.exec(`UPDATE tenant SET storefront_default = 'classic' WHERE slug = 'loja-b'`)
	if p, _ := e.page("loja-b", "", nil); p.Template != "classic" {
		t.Fatalf("an old shop: %+v", p)
	}

	// Choosing is a draft: nobody outside sees it until it is published.
	e.brand("PUT", "/draft", `{"revision":0,"config":`+templated("Loja A", "gallery")+`}`, a, 200)
	if p, _ := e.page("loja-a", "", nil); p.Template != "atelier" {
		t.Fatalf("a draft reached the public: %+v", p)
	}
	if p, cache := e.page("loja-a", "?previa=rascunho", a); p.Template != "gallery" || !p.DraftPreview || p.Branding.DisplayName != "Loja A" || cache != "no-store" {
		t.Fatalf("the owner's preview: %+v %q", p, cache)
	}
	if p, _ := e.page("loja-a", "?previa=rascunho", desk); !p.DraftPreview {
		t.Fatalf("the attendant may read the identity, so may preview it: %+v", p)
	}
	// Neither a visitor nor the owner of another shop gets the draft by asking.
	for _, c := range []*http.Cookie{nil, b} {
		if p, _ := e.page("loja-a", "?previa=rascunho", c); p.DraftPreview || p.Template != "atelier" || p.Branding.DisplayName != "" {
			t.Fatalf("the draft leaked: %+v", p)
		}
	}
	// Looking at the preview writes nothing: no visitor is counted.
	e.exec(`DELETE FROM shop_visitor`)
	e.page("loja-a", "?previa=rascunho", a)
	if n := e.count(`SELECT count(*) FROM shop_visitor`); n != 0 {
		t.Errorf("the preview counted a visit: %d", n)
	}

	// An unknown template is refused, and nothing changes.
	w := e.do("PUT", "/api/v1/shop/branding/draft", `{"revision":1,"config":`+templated("Loja A", "<b>x</b>")+`}`, a)
	if w.Code != http.StatusUnprocessableEntity && w.Code != http.StatusBadRequest {
		t.Fatalf("unknown template: %d %s", w.Code, w.Body)
	}
	// Only the owner writes.
	e.brand("PUT", "/draft", `{"revision":1,"config":`+templated("Loja A", "studio")+`}`, desk, 403)

	e.brand("POST", "/publish", `{"revision":1}`, a, 200)
	if p, _ := e.page("loja-a", "", nil); p.Template != "gallery" {
		t.Fatalf("published: %+v", p)
	}
	e.brand("PUT", "/draft", `{"revision":1,"config":`+templated("Loja A", "essential")+`}`, a, 200)
	e.brand("POST", "/publish", `{"revision":2}`, a, 200)
	// Reset empties colours and logo and keeps the structure.
	e.brand("POST", "/reset", `{"revision":2}`, a, 200)
	if p, _ := e.page("loja-a", "?previa=rascunho", a); p.Template != "essential" {
		t.Fatalf("after reset: %+v", p)
	}
	// Restoring a version brings its template back.
	e.brand("POST", "/restore", `{"version":1}`, a, 200)
	if p, _ := e.page("loja-a", "", nil); p.Template != "gallery" {
		t.Fatalf("restored: %+v", p)
	}
	// And the other shop is untouched.
	if p, _ := e.page("loja-b", "", nil); p.Template != "classic" {
		t.Fatalf("shop B: %+v", p)
	}
	// A stored value the platform does not know falls back to the shop's default.
	e.exec(`INSERT INTO brand_revision (tenant_id, version, schema_version, config) VALUES ($1, 99, 1, '{"identity":{"displayName":"Loja A"},"storefrontTemplate":"zzz"}')`, e.ids["a"])
	if p, _ := e.page("loja-a", "", nil); p.Template != "atelier" {
		t.Fatalf("unknown stored template: %+v", p)
	}
}

// The builder is offered only for products that have one, and a logo of the draft only to the staff.
func TestStorefrontBuildersAndDraftLogo(t *testing.T) {
	e := setup(t)
	a := e.login("a@exemplo.test")
	e.publish(a, 1)
	p, _ := e.page("loja-a", "", nil)
	if len(p.Builders) == 0 {
		t.Fatal("the published catalogue has a product with a drawing and none was offered")
	}
	for _, b := range p.Builders {
		if b.ID == "" || b.Name == "" {
			t.Errorf("builder: %+v", b)
		}
	}

	logo := e.upload(a, "logo", pngOf(40, 40, color.RGBA{R: 200, A: 255}), 201)
	e.brand("PUT", "/draft", `{"revision":0,"config":`+config("Loja A", logo, "", "", "", "")+`}`, a, 200)
	draft, _ := e.page("loja-a", "?previa=rascunho", a)
	if draft.Branding.LogoURL == nil || !strings.HasSuffix(*draft.Branding.LogoURL, "&previa=rascunho") {
		t.Fatalf("draft logo: %+v", draft.Branding)
	}
	if w := e.do("GET", *draft.Branding.LogoURL, "", a); w.Code != http.StatusOK {
		t.Errorf("the owner does not see the draft logo: %d", w.Code)
	}
	for _, c := range []*http.Cookie{nil, e.login("b@exemplo.test")} {
		if w := e.do("GET", *draft.Branding.LogoURL, "", c); w.Code != http.StatusNotFound {
			t.Errorf("a draft logo was served to outsiders: %d", w.Code)
		}
	}
}
