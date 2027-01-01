package httpapi_test

import (
	"bytes"
	"encoding/json"
	"image"
	"image/color"
	"image/png"
	"net/http"
	"net/http/httptest"
	"regexp"
	"strings"
	"testing"
)

var codeIn = regexp.MustCompile(`\*(\d{6})\*`)

// lastCode is the code of the last message the shop's WhatsApp sent.
func (e *env) lastCode() string {
	e.t.Helper()
	if len(e.wa.sent) == 0 {
		e.t.Fatal("no message was sent")
	}
	m := codeIn.FindStringSubmatch(e.wa.sent[len(e.wa.sent)-1])
	if m == nil {
		e.t.Fatalf("no code in %q", e.wa.sent[len(e.wa.sent)-1])
	}
	return m[1]
}

// coolOff lets another code go to the phone, as a minute would.
func (e *env) coolOff() {
	e.t.Helper()
	if _, err := e.admin.Exec(e.t.Context(), `UPDATE phone_code SET created_at = now() - interval '2 minutes'`); err != nil {
		e.t.Fatal(err)
	}
}

func (e *env) shopCode(slug, phone string) *httptest.ResponseRecorder {
	return e.do("POST", "/api/v1/public/shops/"+slug+"/code", `{"phone":"`+phone+`","name":"Ana"}`, nil)
}

func (e *env) shopSession(slug, phone, code string) *httptest.ResponseRecorder {
	return e.do("POST", "/api/v1/public/shops/"+slug+"/session", `{"phone":"`+phone+`","name":"Ana","code":"`+code+`"}`, nil)
}

func TestOrderingFromThePublicShop(t *testing.T) {
	e := setup(t)
	a := e.login("a@exemplo.test")

	// Nothing to order before the menu is published and the WhatsApp is on.
	if w := e.shopCode("loja-a", ana); w.Code != http.StatusServiceUnavailable {
		t.Errorf("shop without WhatsApp: %d", w.Code)
	}
	e.wa.online = true
	if w := e.shopCode("loja-a", ana); w.Code != http.StatusServiceUnavailable {
		t.Errorf("shop without a menu: %d %s", w.Code, w.Body)
	}
	e.publish(a, 1)
	if w := e.shopCode("loja-a", "12"); w.Code != http.StatusUnprocessableEntity {
		t.Errorf("a number that is not one: %d", w.Code)
	}
	if w := e.shopCode("nao-existe", ana); w.Code != http.StatusNotFound {
		t.Errorf("unknown shop: %d", w.Code)
	}

	// The code goes to the phone from the shop's WhatsApp; the answer says nothing of it.
	w := e.shopCode("loja-a", ana)
	if w.Code != http.StatusNoContent || strings.Contains(w.Body.String(), e.lastCode()) {
		t.Fatalf("code: %d %s", w.Code, w.Body)
	}
	if !strings.HasPrefix(e.wa.sent[0], e.ids["a"]+" "+ana+":") || !strings.Contains(e.wa.sent[0], "Loja A") {
		t.Errorf("sent from the wrong shop or to the wrong number: %q", e.wa.sent[0])
	}
	var stored int
	if err := e.admin.QueryRow(e.t.Context(), `SELECT octet_length(code_hash) FROM phone_code`).Scan(&stored); err != nil || stored != 32 {
		t.Errorf("the code is not kept as a hash: %d %v", stored, err)
	}
	if w := e.shopCode("loja-a", ana); w.Code != http.StatusTooManyRequests || !strings.Contains(w.Body.String(), "CODE_TOO_SOON") {
		t.Errorf("a second code at once: %d %s", w.Code, w.Body)
	}

	// Wrong codes are counted, and the code dies after five.
	good := e.lastCode()
	wrong := "000000"
	if good == wrong {
		wrong = "111111"
	}
	for i := 0; i < 4; i++ {
		if w := e.shopSession("loja-a", ana, wrong); w.Code != http.StatusUnprocessableEntity {
			t.Fatalf("wrong code %d: %d %s", i, w.Code, w.Body)
		}
	}
	if w := e.shopSession("loja-a", ana, wrong); w.Code != http.StatusTooManyRequests || !strings.Contains(w.Body.String(), "CODE_LOCKED") {
		t.Errorf("the fifth wrong code: %d %s", w.Code, w.Body)
	}
	if w := e.shopSession("loja-a", ana, good); w.Code != http.StatusTooManyRequests {
		t.Errorf("the right code after the lock: %d %s", w.Code, w.Body)
	}

	// A new code works once, and only in the shop that sent it.
	e.coolOff()
	if w := e.shopCode("loja-a", ana); w.Code != http.StatusNoContent {
		t.Fatalf("new code: %d %s", w.Code, w.Body)
	}
	fresh := e.lastCode()
	if w := e.shopSession("loja-b", ana, fresh); w.Code != http.StatusUnprocessableEntity {
		t.Errorf("a code from shop A in shop B: %d", w.Code)
	}
	w = e.shopSession("loja-a", ana, fresh)
	if w.Code != 200 || !strings.Contains(w.Body.String(), `"url":"/loja-a/a"`) {
		t.Fatalf("session: %d %s", w.Code, w.Body)
	}
	session, account := cookieNamed(w.Result().Cookies(), customerCookie), cookieNamed(w.Result().Cookies(), accountCookie)
	if session == nil || account == nil || !session.HttpOnly || !session.Secure || !account.HttpOnly {
		t.Fatalf("cookies: %+v %+v", session, account)
	}
	if m := e.do("GET", "/api/v1/public/me", "", session); m.Code != 200 || !strings.Contains(m.Body.String(), "Loja A") {
		t.Errorf("the shop session: %d %s", m.Code, m.Body)
	}
	// The code of the shop serves to order there: nothing of an account is shown with it.
	if w := e.account("GET", "/shops", "", account); w.Code != http.StatusForbidden || !strings.Contains(w.Body.String(), "LOGIN_REQUIRED") {
		t.Errorf("shops by a code alone: %d %s", w.Code, w.Body)
	}
	var verified bool
	if err := e.admin.QueryRow(e.t.Context(), `SELECT phone_verified FROM customer_link WHERE phone = $1`, ana).Scan(&verified); err != nil || !verified {
		t.Errorf("the link is not verified: %v %v", verified, err)
	}
	if w := e.shopSession("loja-a", ana, fresh); w.Code != http.StatusUnprocessableEntity {
		t.Errorf("a code used twice: %d", w.Code)
	}

	// A phone cannot be flooded with codes, even as the minute passes.
	other := "+5581911110000"
	for i := 0; i < 3; i++ {
		e.coolOff()
		if w := e.shopCode("loja-a", other); w.Code != http.StatusNoContent {
			t.Fatalf("code %d to another phone: %d %s", i, w.Code, w.Body)
		}
	}
	e.coolOff()
	if w := e.shopCode("loja-a", other); w.Code != http.StatusTooManyRequests {
		t.Errorf("a fourth code in the hour: %d", w.Code)
	}

	// A shop whose WhatsApp fails keeps no code behind.
	e.wa.down = true
	e.wa.online = true
	e.coolOff()
	if w := e.shopCode("loja-a", "+5581922223333"); w.Code != http.StatusServiceUnavailable {
		t.Errorf("WhatsApp down: %d", w.Code)
	}
	var left int
	if err := e.admin.QueryRow(e.t.Context(), `SELECT count(*) FROM phone_code WHERE phone = '+5581922223333'`).Scan(&left); err != nil || left != 0 {
		t.Errorf("a code kept after a failed send: %d %v", left, err)
	}
}

func pngBytes() []byte {
	img := image.NewRGBA(image.Rect(0, 0, 60, 40))
	for x := 0; x < 60; x++ {
		for y := 0; y < 40; y++ {
			img.Set(x, y, color.RGBA{190, 90, 70, 255})
		}
	}
	var b bytes.Buffer
	png.Encode(&b, img)
	return b.Bytes()
}

func (e *env) putPhoto(c *http.Cookie, path string, body []byte) *httptest.ResponseRecorder {
	r := httptest.NewRequest("PUT", path, bytes.NewReader(body))
	if c != nil {
		r.AddCookie(c)
	}
	w := httptest.NewRecorder()
	e.handler.ServeHTTP(w, r)
	return w
}

func TestProductPhotos(t *testing.T) {
	e := setup(t)
	a, b := e.login("a@exemplo.test"), e.login("b@exemplo.test")
	e.publish(a, 1)
	var shop struct {
		Items []struct{ ID, PhotoURL string }
	}
	json.Unmarshal(e.do("GET", "/api/v1/public/shops/loja-a/products", "", nil).Body.Bytes(), &shop)
	if len(shop.Items) == 0 {
		t.Fatal("no product published")
	}
	id := shop.Items[0].ID
	path := "/api/v1/shop/products/" + id + "/photo"

	if w := e.putPhoto(a, "/api/v1/shop/products/nao-existe/photo", pngBytes()); w.Code != http.StatusNotFound {
		t.Errorf("unknown product: %d", w.Code)
	}
	if w := e.putPhoto(a, path, []byte("não é uma foto")); w.Code != http.StatusUnprocessableEntity {
		t.Errorf("not a picture: %d", w.Code)
	}
	if w := e.putPhoto(nil, path, pngBytes()); w.Code != http.StatusUnauthorized {
		t.Errorf("without a session: %d", w.Code)
	}
	if w := e.putPhoto(b, path, pngBytes()); w.Code != http.StatusNotFound {
		t.Errorf("another shop's product: %d", w.Code)
	}
	if w := e.putPhoto(a, path, pngBytes()); w.Code != http.StatusNoContent {
		t.Fatalf("upload: %d %s", w.Code, w.Body)
	}

	// A photo sent is a draft: customers see nothing until the catalogue is published.
	shop.Items = nil
	json.Unmarshal(e.do("GET", "/api/v1/public/shops/loja-a/products", "", nil).Body.Bytes(), &shop)
	if shop.Items[0].PhotoURL != "" {
		t.Fatalf("a draft photo is public: %q", shop.Items[0].PhotoURL)
	}
	if w := e.do("GET", path, "", a); w.Code != 200 {
		t.Errorf("the shop's own view: %d", w.Code)
	}
	var edit struct {
		Slug   string
		Photos map[string]struct {
			URL            string
			Draft, Removed bool
		}
	}
	json.Unmarshal(e.do("GET", "/api/v1/shop/storefront-edit", "", a).Body.Bytes(), &edit)
	if edit.Slug != "loja-a" || !edit.Photos[id].Draft || edit.Photos[id].URL == "" {
		t.Errorf("edit state: %+v", edit)
	}
	if w := e.do("GET", "/api/v1/shop/storefront-edit", "", nil); w.Code != http.StatusUnauthorized {
		t.Errorf("edit state without a session: %d", w.Code)
	}
	rev := e.catalog("GET", "", nil, a, 200).Draft.Revision
	e.catalog("POST", "/publish", map[string]any{"revision": rev}, a, 200)

	// Published, the public page points at it, and what is served is the system's JPEG.
	shop.Items = nil
	json.Unmarshal(e.do("GET", "/api/v1/public/shops/loja-a/products", "", nil).Body.Bytes(), &shop)
	url := shop.Items[0].PhotoURL
	if !strings.HasPrefix(url, "/api/v1/public/shops/loja-a/products/"+id+"/photo?v=") {
		t.Fatalf("photo url: %q", url)
	}
	w := e.do("GET", url, "", nil)
	if w.Code != 200 || w.Header().Get("Content-Type") != "image/jpeg" || w.Header().Get("X-Content-Type-Options") != "nosniff" {
		t.Fatalf("photo: %d %v", w.Code, w.Header())
	}
	if _, _, err := image.Decode(bytes.NewReader(w.Body.Bytes())); err != nil {
		t.Errorf("not an image: %v", err)
	}
	if w := e.do("GET", "/api/v1/public/shops/loja-b/products/"+id+"/photo", "", nil); w.Code != http.StatusNotFound {
		t.Errorf("under another shop's address: %d", w.Code)
	}

	// Taking it off is a draft too: customers keep seeing it until the next publication.
	if w := e.do("DELETE", path, "", a); w.Code != http.StatusNoContent {
		t.Errorf("remove: %d", w.Code)
	}
	if w := e.do("GET", url, "", nil); w.Code != 200 {
		t.Errorf("before publishing the removal: %d", w.Code)
	}
	if w := e.do("GET", path, "", a); w.Code != http.StatusNotFound {
		t.Errorf("the shop's own view after removing: %d", w.Code)
	}
	json.Unmarshal(e.do("GET", "/api/v1/shop/storefront-edit", "", a).Body.Bytes(), &edit)
	if !edit.Photos[id].Removed {
		t.Errorf("removal not in draft: %+v", edit)
	}
	rev = e.catalog("GET", "", nil, a, 200).Draft.Revision
	e.catalog("POST", "/publish", map[string]any{"revision": rev}, a, 200)
	if w := e.do("GET", url, "", nil); w.Code != http.StatusNotFound {
		t.Errorf("after publishing the removal: %d", w.Code)
	}
}
