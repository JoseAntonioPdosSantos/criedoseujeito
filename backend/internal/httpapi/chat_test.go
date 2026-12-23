package httpapi_test

import (
	"context"
	"encoding/json"
	"net/http"
	"regexp"
	"slices"
	"strings"
	"testing"

	"criedoseujeito/api/internal/chat"
)

var linkRE = regexp.MustCompile(`https://criedoseujeito\.test/([a-z0-9-]+)/a#([A-Za-z0-9_-]{43})`)

// say sends a customer's message to the bot of a shop.
func (e *env) say(shop, phone, text string) []string {
	e.t.Helper()
	out, err := e.bot.Handle(context.Background(), e.ids[shop], chat.Incoming{Phone: phone, Name: "Ana", Text: text})
	if err != nil {
		e.t.Fatal(err)
	}
	return out
}

// askLink goes through the menu and returns the shop slug and token received.
func (e *env) askLink(shop, phone string) (string, string) {
	e.t.Helper()
	e.say(shop, phone, "menu")
	out := e.say(shop, phone, "1")
	if len(out) != 1 {
		e.t.Fatalf("no link: %q", out)
	}
	m := linkRE.FindStringSubmatch(out[0])
	if m == nil {
		e.t.Fatalf("no link in %q", out[0])
	}
	return m[1], m[2]
}

func (e *env) open(token string) (int, string, []*http.Cookie) {
	w := e.do("POST", "/api/v1/public/sessions", `{"token":"`+token+`"}`, nil)
	return w.Code, w.Body.String(), w.Result().Cookies()
}

const ana = "+5581987654321"

func TestPersonalLink(t *testing.T) {
	e := setup(t)

	// Only the trigger itself, exactly, opens the menu: not with other signs or words around it.
	for _, text := range []string{"Oi!", "oi, tudo bem?", "queria um bolo"} {
		if out := e.say("a", ana, text); len(out) != 0 {
			t.Fatalf("%q answered %q", text, out)
		}
	}
	if out := e.say("a", ana, "Oi"); len(out) != 1 || !strings.Contains(out[0], "*1* - Montar meu bolo") {
		t.Fatalf("greeting = %q", out)
	}
	slug, token := e.askLink("a", ana)
	if slug != "loja-a" {
		t.Errorf("slug = %s", slug)
	}
	// Asking again returns the same link, also for the number without the
	// ninth digit.
	if _, again := e.askLink("a", ana); again != token {
		t.Error("the link changed")
	}
	if _, again := e.askLink("a", "+558187654321"); again != token {
		t.Error("the variant without the ninth digit got another link")
	}
	var plain int
	if err := e.admin.QueryRow(context.Background(),
		`SELECT count(*) FROM customer_link WHERE position($1::bytea in token_enc) > 0`, []byte(token)).Scan(&plain); err != nil || plain != 0 {
		t.Errorf("token stored in clear: %d %v", plain, err)
	}

	code, body, cookies := e.open(token)
	// The shop's session, and the customer's own account (see account_test.go).
	if code != http.StatusOK || !strings.Contains(body, `"shopName":"Loja A"`) || len(cookies) != 2 {
		t.Fatalf("open: %d %s", code, body)
	}
	session := cookieNamed(cookies, customerCookie)
	if session == nil {
		t.Fatalf("no shop session: %+v", cookies)
	}
	if !session.HttpOnly || !session.Secure || !strings.HasPrefix(session.Name, "__Host-") {
		t.Errorf("weak cookie: %+v", session)
	}
	if w := e.do("GET", "/api/v1/public/me", "", session); w.Code != http.StatusOK {
		t.Errorf("me: %d", w.Code)
	}
	// A customer session is not a staff session.
	if w := e.do("GET", "/api/v1/shop/settings", "", session); w.Code != http.StatusUnauthorized {
		t.Errorf("customer reached the shop API: %d", w.Code)
	}

	// Shop B cannot see or revoke shop A's link.
	owner, other := e.login("a@exemplo.test"), e.login("b@exemplo.test")
	var list struct{ Items []struct{ ID, Phone string } }
	_ = json.Unmarshal(e.do("GET", "/api/v1/shop/links", "", owner).Body.Bytes(), &list)
	if len(list.Items) != 1 || list.Items[0].Phone != ana {
		t.Fatalf("shop A links = %+v", list.Items)
	}
	id := list.Items[0].ID
	if w := e.do("GET", "/api/v1/shop/links", "", other); w.Body.String() != "{\"items\":[]}\n" {
		t.Errorf("shop B sees %s", w.Body)
	}
	if w := e.do("POST", "/api/v1/shop/links/"+id+"/revoke", "", other); w.Code != http.StatusNotFound {
		t.Errorf("shop B revoking: %d", w.Code)
	}

	// The same person in shop B gets a different link, for shop B.
	slugB, tokenB := e.askLink("b", ana)
	if slugB != "loja-b" || tokenB == token {
		t.Errorf("shop B link = %s, same token %v", slugB, tokenB == token)
	}

	// Revoking ends the link and its sessions; the next request gets a new one.
	if w := e.do("POST", "/api/v1/shop/links/"+id+"/revoke", "", owner); w.Code != http.StatusNoContent {
		t.Fatalf("revoke: %d %s", w.Code, w.Body)
	}
	if code, body, _ := e.open(token); code != http.StatusNotFound || !strings.Contains(body, "LINK_UNAVAILABLE") {
		t.Errorf("revoked link: %d %s", code, body)
	}
	if w := e.do("GET", "/api/v1/public/me", "", session); w.Code != http.StatusNotFound {
		t.Errorf("session of a revoked link: %d", w.Code)
	}
	_, fresh := e.askLink("a", ana)
	if fresh == token {
		t.Error("revoked token reused")
	}

	// Same for an expired one.
	e.exec(`UPDATE customer_link SET expires_at = now() - interval '1 second' WHERE tenant_id = $1`, e.ids["a"])
	if code, _, _ := e.open(fresh); code != http.StatusNotFound {
		t.Errorf("expired link: %d", code)
	}
	if _, newer := e.askLink("a", ana); newer == fresh {
		t.Error("expired token reused")
	}

	// A suspended shop answers neither on WhatsApp nor on its links.
	e.exec(`UPDATE tenant SET status = 'SUSPENSA' WHERE id = $1`, e.ids["b"])
	if code, _, _ := e.open(tokenB); code != http.StatusNotFound {
		t.Errorf("link of a suspended shop: %d", code)
	}
	if out := e.say("b", ana, "menu"); len(out) != 0 {
		t.Errorf("suspended shop replied %q", out)
	}
}

func TestChatEndpoints(t *testing.T) {
	e := setup(t)
	owner, desk := e.login("a@exemplo.test"), e.login("atendente@exemplo.test")

	menu := `{"enabled":true,"menu":{"triggers":["boa tarde"],"pauseHours":2,"nodes":[
		{"id":"inicio","text":"Bem-vindo à A","options":[{"label":"Pedir","action":"order_link"}]}]}}`
	if w := e.do("PUT", "/api/v1/shop/menu", menu, desk); w.Code != http.StatusForbidden {
		t.Errorf("attendant editing the menu: %d", w.Code)
	}
	if w := e.do("PUT", "/api/v1/shop/menu", `{"menu":{"pauseHours":2,"nodes":[]}}`, owner); w.Code != http.StatusBadRequest {
		t.Errorf("empty menu: %d", w.Code)
	}
	if w := e.do("PUT", "/api/v1/shop/menu", menu, owner); w.Code != http.StatusOK {
		t.Fatalf("save: %d %s", w.Code, w.Body)
	}
	if w := e.do("GET", "/api/v1/shop/menu", "", owner); !strings.Contains(w.Body.String(), `"triggers":["boa tarde"]`) {
		t.Errorf("menu = %s", w.Body)
	}
	if out := e.say("a", ana, "boa tarde"); len(out) != 1 || !strings.HasPrefix(out[0], "Bem-vindo à A") {
		t.Errorf("shop A answers %q", out)
	}
	if out := e.say("b", ana, "boa tarde"); len(out) != 1 || strings.Contains(out[0], "Bem-vindo à A") {
		t.Errorf("shop B answers %q", out)
	}

	// WhatsApp control is the owner's, always for the shop of the session.
	for _, call := range [][2]string{{"POST", "/api/v1/shop/whatsapp/connections"}, {"PATCH", "/api/v1/shop/whatsapp/connections/c1"}, {"DELETE", "/api/v1/shop/whatsapp/connections/c1"}, {"GET", "/api/v1/shop/whatsapp"}} {
		if w := e.do(call[0], call[1], "{}", desk); w.Code != http.StatusForbidden {
			t.Errorf("attendant %s %s: %d", call[0], call[1], w.Code)
		}
	}
	e.do("POST", "/api/v1/shop/whatsapp/connections?tenant_id="+e.ids["b"], `{"label":"Balcão"}`, owner)
	if !slices.Contains(e.wa.calls, "pair "+e.ids["a"]) || slices.Contains(e.wa.calls, "pair "+e.ids["b"]) {
		t.Errorf("calls = %v", e.wa.calls)
	}

	// Manual fallback.
	w := e.do("POST", "/api/v1/shop/links", `{"phone":"(81) 99999-0000","name":"Bia"}`, desk)
	if w.Code != http.StatusOK || !linkRE.MatchString(w.Body.String()) || !strings.Contains(w.Body.String(), "https://wa.me/5581999990000?text=") {
		t.Errorf("manual link: %d %s", w.Code, w.Body)
	}

	// The bot stops answering one contact after too many replies.
	answered := 0
	for range 30 {
		answered += len(e.say("b", "+5581900000001", "menu"))
	}
	if answered != 15 {
		t.Errorf("%d replies to one contact", answered)
	}
}

func TestPages(t *testing.T) {
	e := setup(t)
	for _, path := range []string{"/painel", "/loja-a/a", "/assets/painel/painel.js", "/assets/painel/app.css"} {
		w := e.do("GET", path, "", nil)
		if w.Code != http.StatusOK || w.Header().Get("Content-Security-Policy") == "" {
			t.Errorf("%s: %d", path, w.Code)
		}
	}
}
