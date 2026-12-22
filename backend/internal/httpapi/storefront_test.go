package httpapi_test

import (
	"net/http"
	"strings"
	"testing"
)

// The shop's public page: found by its address, shows only what the shop
// published, and never opens a session or shows a price.
func TestStorefront(t *testing.T) {
	e := setup(t)
	a := e.login("a@exemplo.test")

	// A shop that published nothing still has a page, with no products.
	w := e.do("GET", "/api/v1/public/shops/loja-a", "", nil)
	if w.Code != 200 || !strings.Contains(w.Body.String(), `"name":"Loja A"`) || !strings.Contains(w.Body.String(), `"open":false`) || !strings.Contains(w.Body.String(), `"productCount":0`) {
		t.Fatalf("before publishing: %d %s", w.Code, w.Body)
	}

	e.publish(a, 1)
	body := `{"displayName":"Loja A","city":"Recife","aboutText":"Bolos de festa","whatsapp":"(81) 91234-5678","instagramUsername":"loja.a","instagramEnabled":true}`
	if w := e.do("PUT", "/api/v1/shop/settings", body, a); w.Code != 200 {
		t.Fatalf("settings: %d %s", w.Code, w.Body)
	}
	// How the shop serves reaches the public page; a text that is too long is refused.
	info := `{"displayName":"Loja A","city":"Recife","aboutText":"Bolos de festa","whatsapp":"(81) 91234-5678","instagramUsername":"loja.a","instagramEnabled":true,` +
		`"pickup":"Retirada na Rua das Flores, 10. Não fazemos entregas.","hours":"Seg a sáb, 9h às 17h","payment":"Pix e dinheiro; 50% de sinal"}`
	if w := e.do("PUT", "/api/v1/shop/settings", info, a); w.Code != 200 {
		t.Fatalf("settings with how the shop serves: %d %s", w.Code, w.Body)
	}
	tooLong := strings.Replace(info, "Seg a sáb, 9h às 17h", strings.Repeat("x", 301), 1)
	if w := e.do("PUT", "/api/v1/shop/settings", tooLong, a); w.Code != http.StatusBadRequest {
		t.Errorf("a 301-letter text: %d", w.Code)
	}
	w = e.do("GET", "/api/v1/public/shops/loja-a", "", nil)
	got := w.Body.String()
	for _, want := range []string{`"pickup":"Retirada na Rua das Flores, 10. Não fazemos entregas."`, `"hours":"Seg a sáb, 9h às 17h"`, `"payment":"Pix e dinheiro; 50% de sinal"`} {
		if !strings.Contains(got, want) {
			t.Errorf("missing %s in %s", want, got)
		}
	}
	for _, want := range []string{`"open":true`, `"city":"Recife"`, `"whatsappUrl":"https://wa.me/5581912345678?text=menu"`, `"instagramUrl":"https://www.instagram.com/loja.a/"`} {
		if !strings.Contains(got, want) {
			t.Errorf("missing %s in %s", want, got)
		}
	}
	if strings.Contains(got, "Priceless") || strings.Contains(strings.ToLower(got), "cents") || strings.Contains(got, "tenant") {
		t.Errorf("the public page shows what it must not: %s", got)
	}
	if len(w.Result().Cookies()) != 0 {
		t.Error("the public page set a cookie")
	}

	// Another shop's data never shows up under this address, and an unknown or
	// suspended address is a plain not found.
	if !strings.Contains(e.do("GET", "/api/v1/public/shops/loja-b", "", nil).Body.String(), `"name":"Loja B"`) || strings.Contains(e.do("GET", "/api/v1/public/shops/loja-b", "", nil).Body.String(), "Recife") {
		t.Error("shop B shows shop A's data")
	}
	if w := e.do("GET", "/api/v1/public/shops/nao-existe", "", nil); w.Code != http.StatusNotFound {
		t.Errorf("unknown shop: %d", w.Code)
	}
	if _, err := e.admin.Exec(t.Context(), `UPDATE tenant SET status = 'SUSPENSA' WHERE slug = 'loja-b'`); err != nil {
		t.Fatal(err)
	}
	if w := e.do("GET", "/api/v1/public/shops/loja-b", "", nil); w.Code != http.StatusNotFound {
		t.Errorf("suspended shop: %d", w.Code)
	}

	// The page itself: a shop's address gets it, a robot's file does not.
	if w := e.do("GET", "/loja-a", "", nil); w.Code != 200 || !strings.Contains(w.Header().Get("Content-Type"), "text/html") {
		t.Errorf("the page: %d", w.Code)
	}
	for _, p := range []string{"/robots.txt", "/Loja_A", "/favicon.ico"} {
		if w := e.do("GET", p, "", nil); w.Code != http.StatusNotFound {
			t.Errorf("%s: %d", p, w.Code)
		}
	}
	if w := e.do("GET", "/conta", "", nil); w.Code != 200 || strings.Contains(w.Body.String(), "vitrine.js") {
		t.Errorf("the account page was taken by the storefront: %d", w.Code)
	}
}

// A shop that never typed its WhatsApp in the settings still has a chat button,
// with the number its WhatsApp is connected with, and orders by code.
func TestStorefrontUsesTheConnectedNumber(t *testing.T) {
	e := setup(t)
	a := e.login("a@exemplo.test")
	e.publish(a, 1)
	e.wa.online = true
	if _, err := e.admin.Exec(t.Context(), `INSERT INTO chat_device (tenant_id, jid, phone) VALUES ($1, 'x@s.whatsapp.net', '+5581933334444')`, e.ids["a"]); err != nil {
		t.Fatal(err)
	}
	got := e.do("GET", "/api/v1/public/shops/loja-a", "", nil).Body.String()
	for _, want := range []string{`"online":true`, `"whatsappUrl":"https://wa.me/5581933334444?text=menu"`} {
		if !strings.Contains(got, want) {
			t.Errorf("missing %s in %s", want, got)
		}
	}
}
