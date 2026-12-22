package httpapi_test

import (
	"net/http"
	"slices"
	"strings"
	"testing"
)

// The shop's WhatsApp connections are managed by its owner only, always for the shop of the session.
func TestWhatsAppConnectionsAreManagedByTheOwner(t *testing.T) {
	e := setup(t)
	owner, desk := e.login("a@exemplo.test"), e.login("atendente@exemplo.test")

	w := e.do("GET", "/api/v1/shop/whatsapp", "", owner)
	if w.Code != http.StatusOK || !strings.Contains(w.Body.String(), `"items":[]`) || !strings.Contains(w.Body.String(), `"max":10`) {
		t.Fatalf("list: %d %s", w.Code, w.Body)
	}

	// Adding one more returns it with its name and the state to scan the QR code.
	w = e.do("POST", "/api/v1/shop/whatsapp/connections?tenant_id="+e.ids["b"], `{"label":"  Balcão  "}`, owner)
	if w.Code != http.StatusCreated || !strings.Contains(w.Body.String(), `"label":"  Balcão  "`) && !strings.Contains(w.Body.String(), `"label":"Balcão"`) {
		t.Fatalf("add: %d %s", w.Code, w.Body)
	}
	if !slices.Contains(e.wa.calls, "pair "+e.ids["a"]) || slices.Contains(e.wa.calls, "pair "+e.ids["b"]) {
		t.Errorf("the shop comes from the session, never from the browser: %v", e.wa.calls)
	}
	if w := e.do("POST", "/api/v1/shop/whatsapp/connections", `{"label":"`+strings.Repeat("x", 41)+`"}`, owner); w.Code != http.StatusBadRequest {
		t.Errorf("a name over 40 letters: %d", w.Code)
	}
	if w := e.do("POST", "/api/v1/shop/whatsapp/connections", `{}`, owner); w.Code != http.StatusCreated {
		t.Errorf("a connection may be added without a name: %d %s", w.Code, w.Body)
	}

	// Rename and remove are about one connection, of this shop.
	if w := e.do("PATCH", "/api/v1/shop/whatsapp/connections/c1", `{"label":"Entregas"}`, owner); w.Code != http.StatusOK || !strings.Contains(w.Body.String(), `"label":"Entregas"`) {
		t.Errorf("rename: %d %s", w.Code, w.Body)
	}
	if w := e.do("DELETE", "/api/v1/shop/whatsapp/connections/c1", "", owner); w.Code != http.StatusNoContent {
		t.Errorf("remove: %d %s", w.Code, w.Body)
	}
	if !slices.Contains(e.wa.calls, "rename "+e.ids["a"]+" c1") || !slices.Contains(e.wa.calls, "logout "+e.ids["a"]+" c1") {
		t.Errorf("calls = %v", e.wa.calls)
	}

	// The attendant cannot do any of it.
	for _, call := range [][2]string{{"GET", "/api/v1/shop/whatsapp"}, {"POST", "/api/v1/shop/whatsapp/connections"}, {"PATCH", "/api/v1/shop/whatsapp/connections/c1"}, {"DELETE", "/api/v1/shop/whatsapp/connections/c1"}} {
		if w := e.do(call[0], call[1], `{"label":"x"}`, desk); w.Code != http.StatusForbidden {
			t.Errorf("attendant %s %s: %d", call[0], call[1], w.Code)
		}
	}
	// The old single-connection routes are gone.
	if w := e.do("POST", "/api/v1/shop/whatsapp/pair", "", owner); w.Code == http.StatusOK {
		t.Errorf("old pair route still answers: %d", w.Code)
	}
}

// With several numbers, the public page uses the oldest one; the order is the order of linking.
func TestStorefrontUsesTheOldestConnection(t *testing.T) {
	e := setup(t)
	a := e.login("a@exemplo.test")
	e.publish(a, 1)
	e.wa.online = true
	for i, phone := range []string{"+5581933334444", "+5581955556666"} {
		if _, err := e.admin.Exec(t.Context(), `INSERT INTO chat_device (tenant_id, jid, phone, created_at) VALUES ($1, $2, $3, now() + $4 * interval '1 minute')`, e.ids["a"], phone+"@s.whatsapp.net", phone, i); err != nil {
			t.Fatal(err)
		}
	}
	got := e.do("GET", "/api/v1/public/shops/loja-a", "", nil).Body.String()
	if !strings.Contains(got, `"whatsappUrl":"https://wa.me/5581933334444?text=menu"`) {
		t.Errorf("public page = %s", got)
	}
}
