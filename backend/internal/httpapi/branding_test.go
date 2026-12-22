package httpapi_test

import (
	"bytes"
	"encoding/json"
	"image"
	"image/color"
	"image/png"
	"net/http"
	"strings"
	"testing"
)

func pngOf(w, h int, c color.RGBA) string {
	img := image.NewRGBA(image.Rect(0, 0, w, h))
	for y := 0; y < h; y++ {
		for x := 0; x < w; x++ {
			img.Set(x, y, c)
		}
	}
	var buf bytes.Buffer
	_ = png.Encode(&buf, img)
	return buf.String()
}

type brandView struct {
	Published *struct{ Version int }
	Current   struct {
		Revision    int
		DisplayName string
		LogoURL     *string
		Colors      struct{ Primary, Secondary, Accent, Background string }
		Tokens      map[string]string
		Management  *struct{ RadiusPreset, Density string }
	}
	Draft    struct{ Revision int }
	Findings []struct{ Field, Level, Message string }
	History  []struct{ Version int }
}

func (e *env) brand(method, path, body string, c *http.Cookie, want int, headers ...string) brandView {
	e.t.Helper()
	w := e.do(method, "/api/v1/shop/branding"+path, body, c, headers...)
	if w.Code != want {
		e.t.Fatalf("%s branding%s: %d, want %d: %s", method, path, w.Code, want, w.Body)
	}
	var v brandView
	_ = json.Unmarshal(w.Body.Bytes(), &v)
	return v
}

func (e *env) upload(c *http.Cookie, kind, data string, want int) string {
	e.t.Helper()
	w := e.do("POST", "/api/v1/shop/branding/assets?kind="+kind, data, c, "Content-Type", "image/png")
	if w.Code != want {
		e.t.Fatalf("upload: %d, want %d: %s", w.Code, want, w.Body)
	}
	var out struct{ AssetID string }
	_ = json.Unmarshal(w.Body.Bytes(), &out)
	return out.AssetID
}

func config(name, logo, primary, secondary, accent, bg string) string {
	logoJSON := "null"
	if logo != "" {
		logoJSON = `"` + logo + `"`
	}
	return `{"schemaVersion":1,"identity":{"displayName":"` + name + `","logoAssetId":` + logoJSON + `,"iconAssetId":null},` +
		`"shared":{"colors":{"primary":"` + primary + `","secondary":"` + secondary + `","accent":"` + accent + `","background":"` + bg + `"}},` +
		`"managementAppearance":{"radiusPreset":"soft","density":"compact"}}`
}

const (
	aurora = "#713453"
	brisa  = "#624026"
)

func TestShopIdentityIsPublishedAndStaysInItsShop(t *testing.T) {
	e := setup(t)
	a, b := e.login("a@exemplo.test"), e.login("b@exemplo.test")
	desk := e.login("atendente@exemplo.test")
	customerA, customerB := e.customerOf("a", ana), e.customerOf("b", ana)

	// Before anything is published every shop reads the institutional palette.
	pub := func(c *http.Cookie) brandView {
		var v brandView
		w := e.do("GET", "/api/v1/public/branding", "", c)
		if w.Code != 200 || json.Unmarshal(w.Body.Bytes(), &struct{ Current *brandView }{}) != nil {
			t.Fatalf("public branding: %d %s", w.Code, w.Body)
		}
		_ = json.Unmarshal(w.Body.Bytes(), &v.Current)
		return v
	}
	if v := pub(customerA); v.Current.Revision != 0 || v.Current.Colors.Primary != "#29132F" || v.Current.LogoURL != nil {
		t.Fatalf("unpublished shop: %+v", v.Current)
	}

	logo := e.upload(a, "logo", pngOf(900, 300, color.RGBA{113, 52, 83, 255}), 201)
	d := e.brand("GET", "", "", a, 200)
	if d.Draft.Revision != 0 {
		t.Fatalf("a fresh draft has revision %d", d.Draft.Revision)
	}
	saved := e.brand("PUT", "/draft", `{"revision":0,"config":`+config("Aurora Confeitaria", logo, aurora, "#513048", "#D7A2B5", "#FFF8FA")+`}`, a, 200)
	if saved.Draft.Revision != 1 || saved.Published != nil {
		t.Fatalf("saved draft: %+v", saved)
	}
	// A draft is private: customers still read the institutional palette and the image is not theirs yet.
	if v := pub(customerA); v.Current.Revision != 0 || v.Current.DisplayName != "" {
		t.Fatalf("a draft reached the customer: %+v", v.Current)
	}
	if w := e.do("GET", "/api/v1/public/branding/assets/"+logo, "", customerA); w.Code != 404 {
		t.Errorf("a draft image reached the customer: %d", w.Code)
	}

	// Only the owner changes the identity; the attendant may look.
	e.brand("PUT", "/draft", `{"revision":1,"config":`+config("X", "", "", "", "", "")+`}`, desk, 403)
	e.brand("POST", "/publish", `{"revision":1}`, desk, 403)
	e.brand("GET", "", "", desk, 200)
	e.brand("GET", "", "", nil, 401)

	e.brand("POST", "/publish", `{"revision":1}`, a, 200)
	v := pub(customerA)
	if v.Current.Revision != 1 || v.Current.DisplayName != "Aurora Confeitaria" || v.Current.Colors.Primary != aurora || v.Current.LogoURL == nil {
		t.Fatalf("published identity: %+v", v.Current)
	}
	if !strings.HasPrefix(*v.Current.LogoURL, "/api/v1/public/branding/assets/"+logo+"?v=1") {
		t.Errorf("logo url %s", *v.Current.LogoURL)
	}
	w := e.do("GET", "/api/v1/public/branding", "", customerA)
	for _, leak := range []string{"management", "radiusPreset", "compact", "draft", "updatedBy"} {
		if strings.Contains(w.Body.String(), leak) {
			t.Errorf("the public identity leaks %q: %s", leak, w.Body)
		}
	}
	if w := e.do("GET", "/api/v1/public/branding/assets/"+logo, "", customerA); w.Code != 200 || w.Header().Get("Content-Type") != "image/png" {
		t.Errorf("the published logo: %d %s", w.Code, w.Header().Get("Content-Type"))
	}
	// The panel gets the preferences the customer does not.
	if cur := e.brand("GET", "", "", a, 200).Current; cur.Management == nil || cur.Management.RadiusPreset != "soft" {
		t.Errorf("panel view: %+v", cur.Management)
	}

	// Revalidation: the same revision answers 304; a new one answers in full.
	etag := e.do("GET", "/api/v1/public/branding", "", customerA).Header().Get("ETag")
	if w := e.do("GET", "/api/v1/public/branding", "", customerA, "If-None-Match", etag); w.Code != http.StatusNotModified {
		t.Errorf("revalidation: %d", w.Code)
	}

	// Shop B neither sees A's identity nor A's image, by any route.
	if v := pub(customerB); v.Current.DisplayName != "" || v.Current.LogoURL != nil || v.Current.Colors.Primary != "#29132F" {
		t.Errorf("B sees %+v", v.Current)
	}
	if w := e.do("GET", "/api/v1/public/branding/assets/"+logo, "", customerB); w.Code != 404 {
		t.Errorf("B reads A's logo through the customer route: %d", w.Code)
	}
	if w := e.do("GET", "/api/v1/shop/branding/assets/"+logo, "", b); w.Code != 404 {
		t.Errorf("B reads A's logo through the panel route: %d", w.Code)
	}
	if got := e.brand("GET", "", "", b, 200); got.Current.DisplayName != "" || len(got.History) != 0 {
		t.Errorf("B's panel sees A's identity: %+v", got)
	}
	// B cannot point its draft at A's image.
	e.brand("PUT", "/draft", `{"revision":0,"config":`+config("Brisa", logo, brisa, "#855A38", "#D6A455", "#FFF9EE")+`}`, b, 400)
	// And the customer of B sees B's own identity after B publishes.
	e.brand("PUT", "/draft", `{"revision":0,"config":`+config("Brisa Padaria", "", brisa, "#855A38", "#D6A455", "#FFF9EE")+`}`, b, 200)
	e.brand("POST", "/publish", `{"revision":1}`, b, 200)
	if v := pub(customerB); v.Current.DisplayName != "Brisa Padaria" || v.Current.Colors.Primary != brisa {
		t.Errorf("B after publishing: %+v", v.Current)
	}
	if v := pub(customerA); v.Current.DisplayName != "Aurora Confeitaria" {
		t.Errorf("A changed when B published: %+v", v.Current)
	}
}

func TestIdentityIsCheckedBeforeItIsPublished(t *testing.T) {
	e := setup(t)
	a := e.login("a@exemplo.test")

	// A colour that is not #RRGGBB (or is CSS) is refused even as a draft.
	for _, bad := range []string{"red", "#12345", "#GGGGGG", "url(x)", "#713453;}body{display:none", "var(--x)"} {
		e.brand("PUT", "/draft", `{"revision":0,"config":`+config("Loja", "", bad, "", "", "")+`}`, a, 400)
	}
	e.brand("PUT", "/draft", `{"revision":0,"config":`+config(strings.Repeat("x", 61), "", "", "", "", "")+`}`, a, 400)
	// A logo that is not an image, or is SVG, never gets stored.
	e.upload(a, "logo", `<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>`, 422)
	e.upload(a, "logo", "not an image", 422)
	e.upload(a, "banner", pngOf(10, 10, color.RGBA{0, 0, 0, 255}), 400)
	e.upload(a, "logo", pngOf(5000, 10, color.RGBA{0, 0, 0, 255}), 422)

	// Light text on a light page can be saved, but not published: the editor says why.
	d := e.brand("PUT", "/draft", `{"revision":0,"config":`+config("Loja", "", "#CCCCCC", "", "", "#FFFFFF")+`}`, a, 200)
	if len(d.Findings) == 0 || d.Findings[0].Level != "error" {
		t.Fatalf("findings: %+v", d.Findings)
	}
	e.brand("POST", "/publish", `{"revision":1}`, a, 400)
	if v := e.brand("GET", "", "", a, 200); v.Published != nil {
		t.Fatalf("an invalid identity was published: %+v", v.Published)
	}
	// A dark background is refused too: the text of the shop is dark.
	e.brand("PUT", "/draft", `{"revision":1,"config":`+config("Loja", "", "#FFFFFF", "", "", "#101010")+`}`, a, 200)
	e.brand("POST", "/publish", `{"revision":2}`, a, 400)
	// No name, nothing to show the customers.
	e.brand("PUT", "/draft", `{"revision":2,"config":`+config("", "", aurora, "", "", "")+`}`, a, 200)
	e.brand("POST", "/publish", `{"revision":3}`, a, 400)

	// Two screens editing at once: the second save is told, nothing is overwritten.
	e.brand("PUT", "/draft", `{"revision":3,"config":`+config("Loja", "", aurora, "", "", "")+`}`, a, 200)
	e.brand("PUT", "/draft", `{"revision":3,"config":`+config("Outra", "", brisa, "", "", "")+`}`, a, 409)
	e.brand("POST", "/publish", `{"revision":3}`, a, 409)
	e.brand("POST", "/publish", `{"revision":4}`, a, 200)
}

func TestHistoryIsKeptAndRestoringCreatesANewVersion(t *testing.T) {
	e := setup(t)
	a := e.login("a@exemplo.test")
	customer := e.customerOf("a", ana)
	name := func() string {
		var v struct{ DisplayName string }
		_ = json.Unmarshal(e.do("GET", "/api/v1/public/branding", "", customer).Body.Bytes(), &v)
		return v.DisplayName
	}
	e.brand("PUT", "/draft", `{"revision":0,"config":`+config("Primeira", "", aurora, "", "", "")+`}`, a, 200)
	e.brand("POST", "/publish", `{"revision":1}`, a, 200)
	e.brand("PUT", "/draft", `{"revision":1,"config":`+config("Segunda", "", brisa, "", "", "")+`}`, a, 200)
	e.brand("POST", "/publish", `{"revision":2}`, a, 200)
	if name() != "Segunda" {
		t.Fatalf("name %q", name())
	}
	r := e.brand("POST", "/restore", `{"version":1}`, a, 200)
	if len(r.History) != 3 || r.History[0].Version != 3 || r.Current.DisplayName != "Primeira" || r.Current.Revision != 3 {
		t.Fatalf("after restoring: %+v", r)
	}
	if name() != "Primeira" {
		t.Errorf("customers read %q after restoring", name())
	}
	e.brand("POST", "/restore", `{"version":9}`, a, 404)
	// The editor's draft follows the restored version, and reset empties it without publishing.
	if r.Draft.Revision < 3 {
		t.Errorf("draft revision %d", r.Draft.Revision)
	}
	reset := e.brand("POST", "/reset", `{"revision":`+jsonInt(r.Draft.Revision)+`}`, a, 200)
	if reset.Current.DisplayName != "Primeira" {
		t.Errorf("reset reached customers: %+v", reset.Current)
	}
	// A published revision cannot be rewritten: the application's role may only add them.
	if _, err := e.pool.Exec(t.Context(), `UPDATE brand_revision SET config = '{}'`); err == nil {
		t.Errorf("a published revision was changed")
	}
}

func jsonInt(n int) string { b, _ := json.Marshal(n); return string(b) }

func TestLogoFrameAndNameReachTheCustomer(t *testing.T) {
	e := setup(t)
	a := e.login("a@exemplo.test")
	customer := e.customerOf("a", ana)
	logo := e.upload(a, "logo", pngOf(900, 300, color.RGBA{113, 52, 83, 255}), 201)

	read := func() (shape string, hide bool, name string) {
		w := e.do("GET", "/api/v1/public/branding", "", customer)
		var v struct {
			LogoShape    string
			LogoHideName bool
			DisplayName  string
		}
		_ = json.Unmarshal(w.Body.Bytes(), &v)
		return v.LogoShape, v.LogoHideName, v.DisplayName
	}
	// With a logo the name stays beside it by default, in a circle.
	e.brand("PUT", "/draft", `{"revision":0,"config":`+config("Aurora", logo, aurora, "#513048", "#D7A2B5", "#FFF8FA")+`}`, a, 200)
	e.brand("POST", "/publish", `{"revision":1}`, a, 200)
	if s, h, n := read(); s != "circle" || h || n != "Aurora" {
		t.Fatalf("default: %q hide=%v name=%q", s, h, n)
	}
	// The owner picks a rectangle and hides the name; an invented shape falls back to the circle.
	with := func(shape string, hide string) string {
		return strings.Replace(config("Aurora", logo, aurora, "#513048", "#D7A2B5", "#FFF8FA"), `"iconAssetId":null`, `"iconAssetId":null,"logoShape":"`+shape+`","logoHideName":`+hide, 1)
	}
	e.brand("PUT", "/draft", `{"revision":1,"config":`+with("wide", "true")+`}`, a, 200)
	e.brand("POST", "/publish", `{"revision":2}`, a, 200)
	if s, h, n := read(); s != "wide" || !h || n != "Aurora" {
		t.Fatalf("chosen: %q hide=%v name=%q", s, h, n)
	}
	e.brand("PUT", "/draft", `{"revision":2,"config":`+with("javascript:x", "false")+`}`, a, 200)
	e.brand("POST", "/publish", `{"revision":3}`, a, 200)
	if s, h, _ := read(); s != "circle" || h {
		t.Fatalf("invented shape: %q hide=%v", s, h)
	}
}
