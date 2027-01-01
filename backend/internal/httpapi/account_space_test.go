package httpapi_test

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"regexp"
	"strings"
	"testing"
	"time"
)

type spaceOrder struct {
	Shop struct {
		Slug, Name string
		Available  bool
	}
	Protocol, Status string
	Value            struct {
		Kind    string
		Cents   int64
		Partial bool
	}
}

// space is a person with a link in both shops.
type space struct {
	*env
	me, shopA, shopB *http.Cookie // the account and each shop's session
}

func newSpace(t *testing.T) space {
	t.Helper()
	e := setup(t)
	for _, s := range []string{"a", "b"} {
		e.publish(e.login(s+"@exemplo.test"), 1)
	}
	_, tokenA := e.askLink("a", ana)
	_, tokenB := e.askLink("b", ana)
	me, shopA := e.enter(tokenA)
	_, shopB := e.enter(tokenB)
	e.confirm(me)
	return space{e, me, shopA, shopB}
}

// confirm types the code sent to the phone, as who holds it does, so a session by link sees every shop.
func (e *env) confirm(c *http.Cookie) {
	e.t.Helper()
	var sent struct{ Code string }
	if err := json.Unmarshal([]byte(e.withCode(c, `{"x":""}`)), &sent); err != nil {
		e.t.Fatal(err)
	}
	if w := e.account("POST", "/confirm", `{"code":"`+sent.Code+`"}`, c); w.Code != 204 {
		e.t.Fatalf("confirm: %d %s", w.Code, w.Body)
	}
}

// orderIn writes an order straight into a shop, for the link of a phone.
func (e *env) orderIn(shop, phone, protocol, status string, age time.Duration, address string) {
	e.t.Helper()
	var id, link string
	if err := e.admin.QueryRow(context.Background(), `SELECT id FROM customer_link WHERE tenant_id = $1 AND phone = $2`, e.ids[shop], phone).Scan(&link); err != nil {
		e.t.Fatal(err)
	}
	if err := e.admin.QueryRow(context.Background(), `
		INSERT INTO customer_order (tenant_id, link_id, protocol, status, day, time_window, points, total_cents, floor_cents, ceiling_cents,
		  partial, snapshot, hold_expires_at, idempotency_key, request_hash, created_at)
		VALUES ($1, $2, $3, $4, current_date + 3, '09:00-12:00', 1, 9000, 9000, 9000, false,
		  '{"items":[],"zone":"","extras":[{"title":"Bolo de teste","details":[],"total":9000}]}', now() + interval '1 day', $5, '\x00', now() - $6::interval)
		RETURNING id`, e.ids[shop], link, protocol, status, "chave-de-teste-"+protocol, age).Scan(&id); err != nil {
		e.t.Fatal(err)
	}
	e.exec(`INSERT INTO order_pii (tenant_id, order_id, contact_name, phone, address, notes) VALUES ($1, $2, 'Ana', $3, $4, 'segredo da observação')`,
		e.ids[shop], id, phone, address)
}

func (e *env) history(c *http.Cookie, query string) (out struct {
	Orders []spaceOrder
	Next   string
}) {
	e.t.Helper()
	w := e.account("GET", "/orders"+query, "", c)
	if w.Code != 200 || json.Unmarshal(w.Body.Bytes(), &out) != nil {
		e.t.Fatalf("orders%s: %d %s", query, w.Code, w.Body)
	}
	return out
}

func protocols(list []spaceOrder) string {
	var out []string
	for _, o := range list {
		out = append(out, o.Protocol)
	}
	return strings.Join(out, " ")
}

func TestOrdersOfEveryShopAndOnlyTheOwners(t *testing.T) {
	s := newSpace(t)
	s.orderIn("a", ana, "A-NOVO", "CONFIRMADO", time.Hour, "Rua das Flores, 1")
	s.orderIn("b", ana, "B-MEIO", "ENVIADO", 2*time.Hour, "")
	s.orderIn("a", ana, "A-VELHO", "RECUSADO", 3*time.Hour, "")
	// Another person, in shop A, has an order of their own.
	const bia = "+5581911112222"
	_, biaToken := s.askLink("a", bia)
	other, _ := s.enter(biaToken)
	s.orderIn("a", bia, "DA-BIA", "ENVIADO", time.Minute, "Rua da Bia, 2")

	w := s.account("GET", "/orders", "", s.me)
	if strings.Contains(w.Body.String(), "pago") || strings.Contains(w.Body.String(), "paid") || strings.Contains(w.Body.String(), "Rua das") {
		t.Errorf("the list says too much: %s", w.Body)
	}
	all := s.history(s.me, "")
	if got := protocols(all.Orders); got != "A-NOVO B-MEIO A-VELHO" || all.Next != "" {
		t.Fatalf("orders of both shops, newest first: %q next %q", got, all.Next)
	}
	if all.Orders[0].Value.Kind != "confirmado" || all.Orders[1].Value.Kind != "estimado" || all.Orders[2].Value.Kind != "estimado" {
		t.Errorf("value kinds: %+v", all.Orders)
	}
	if got := protocols(s.history(s.me, "?shop=loja-b").Orders); got != "B-MEIO" {
		t.Errorf("filter by shop: %q", got)
	}
	if got := protocols(s.history(s.me, "?status=RECUSADO").Orders); got != "A-VELHO" {
		t.Errorf("filter by status: %q", got)
	}
	if got := protocols(s.history(other, "").Orders); got != "DA-BIA" {
		t.Errorf("the other person sees: %q", got)
	}
	if got := protocols(s.history(other, "?shop=loja-b").Orders); got != "" {
		t.Errorf("a shop with no tie to them: %q", got)
	}
	for _, path := range []string{"/orders?status=PAGO", "/orders?cursor=nada", "/orders?cursor=MSB4JyBPUiAx"} {
		if w := s.account("GET", path, "", s.me); w.Code != http.StatusUnprocessableEntity {
			t.Errorf("%s: %d", path, w.Code)
		}
	}

	// The detail: only one's own, in its own shop, and the same answer for everything else.
	detail := func(path string, c *http.Cookie) (int, string) {
		w := s.account("GET", "/orders/"+path, "", c)
		return w.Code, w.Body.String()
	}
	code, body := detail("loja-a/A-NOVO", s.me)
	if code != 200 || !strings.Contains(body, "Bolo de teste") || !strings.Contains(body, `"decidedAt"`) {
		t.Fatalf("detail: %d %s", code, body)
	}
	// Entered by a link, which can be forwarded: what was written is not shown.
	if !strings.Contains(body, `"private":true`) || strings.Contains(body, "Rua das Flores") || strings.Contains(body, "segredo da") {
		t.Errorf("a link session read the address or the notes: %s", body)
	}
	for name, got := range map[string][2]any{
		"another person's":      {"loja-a/DA-BIA", s.me},
		"of another shop":       {"loja-b/A-NOVO", s.me},
		"of a shop not ours":    {"loja-b/B-MEIO", other},
		"that does not exist":   {"loja-a/NADA", s.me},
		"of no such shop":       {"nenhuma/A-NOVO", s.me},
		"not mine, the reverse": {"loja-a/A-NOVO", other},
	} {
		code, body := detail(got[0].(string), got[1].(*http.Cookie))
		if code != http.StatusNotFound || !strings.Contains(body, "Pedido não encontrado") {
			t.Errorf("%s: %d %s", name, code, body)
		}
	}

	// With e-mail and password the person reads what they wrote.
	s.wa.online = true
	if w := s.account("PUT", "/credentials", s.withCode(s.me, `{"email":"ana@exemplo.test","password":"segredo-longo-7"}`), s.me); w.Code != 204 {
		t.Fatalf("register: %d %s", w.Code, w.Body)
	}
	login := s.account("POST", "/login", `{"email":"ana@exemplo.test","password":"segredo-longo-7"}`, nil)
	pass := cookieNamed(login.Result().Cookies(), accountCookie)
	if code, body := detail("loja-a/A-NOVO", pass); code != 200 || !strings.Contains(body, "Rua das Flores") || !strings.Contains(body, `"private":false`) {
		t.Errorf("password session: %d %s", code, body)
	}

	// Erased by retention: nothing is put back together.
	s.exec(`UPDATE order_pii SET contact_name = '', phone = '', address = '', notes = '', erased_at = now() WHERE tenant_id = $1`, s.ids["a"])
	if code, body := detail("loja-a/A-NOVO", pass); code != 200 || !strings.Contains(body, `"erased":true`) || strings.Contains(body, "Rua das Flores") {
		t.Errorf("erased order: %d %s", code, body)
	}

	// The shop leaves the air: the history stays, a new order does not.
	s.exec(`UPDATE tenant SET status = 'SUSPENSA' WHERE id = $1`, s.ids["a"])
	after := s.history(pass, "?shop=loja-a")
	if len(after.Orders) != 2 || after.Orders[0].Shop.Available {
		t.Errorf("history of a shop off the air: %+v", after.Orders)
	}
	if w := s.account("GET", "/shops", "", pass); !strings.Contains(w.Body.String(), `"available":false`) {
		t.Errorf("shops: %s", w.Body)
	}
	if w := s.account("POST", "/shops/loja-a/open", "", pass); w.Code != http.StatusNotFound {
		t.Errorf("opened a shop off the air: %d", w.Code)
	}
	s.exec(`UPDATE tenant SET status = 'ATIVA' WHERE id = $1`, s.ids["a"])

	// The shop revokes the link: the tie ends.
	s.exec(`UPDATE customer_link SET revoked_at = now() WHERE tenant_id = $1 AND phone = $2`, s.ids["a"], ana)
	if got := protocols(s.history(pass, "").Orders); got != "B-MEIO" {
		t.Errorf("after the revocation: %q", got)
	}
	if code, _ := detail("loja-a/A-NOVO", pass); code != http.StatusNotFound {
		t.Errorf("detail through a revoked link: %d", code)
	}
}

func TestOrderHistoryIsPaged(t *testing.T) {
	s := newSpace(t)
	for i := range 23 {
		shop := []string{"a", "b"}[i%2]
		s.orderIn(shop, ana, "P"+string(rune('A'+i)), "CONFIRMADO", time.Duration(i+1)*time.Minute, "")
	}
	var got []string
	cursor := ""
	for pages := 0; pages < 5; pages++ {
		page := s.history(s.me, "?cursor="+cursor)
		for _, o := range page.Orders {
			got = append(got, o.Protocol)
		}
		if cursor = page.Next; cursor == "" {
			break
		}
	}
	want := make([]string, 23)
	for i := range want {
		want[i] = "P" + string(rune('A'+i))
	}
	if strings.Join(got, " ") != strings.Join(want, " ") {
		t.Errorf("pages: %v", got)
	}
}

func TestHandle(t *testing.T) {
	s := newSpace(t)
	_, biaToken := s.askLink("a", "+5581911112222")
	bia, _ := s.enter(biaToken)
	_, caioToken := s.askLink("a", "+5581922223333")
	caio, _ := s.enter(caioToken)
	send := func(c *http.Cookie, body string) (int, string) {
		w := s.account("PUT", "/handle", body, c)
		return w.Code, w.Body.String()
	}
	set := func(c *http.Cookie, handle string) (int, string) {
		body, _ := json.Marshal(map[string]any{"handle": handle, "permanent": true})
		return send(c, string(body))
	}
	// For good: a link alone, which can be forwarded, does not choose it.
	if code, body := set(bia, "bia.doces"); code != http.StatusForbidden || !strings.Contains(body, "CODE_REQUIRED") {
		t.Errorf("by a link alone: %d %s", code, body)
	}
	s.confirm(bia)
	// Nor without saying it is known to be for good.
	for _, body := range []string{`{"handle":"ana.silva"}`, `{"handle":"ana.silva","permanent":false}`} {
		if code, got := send(s.me, body); code != http.StatusUnprocessableEntity || !strings.Contains(got, "CONFIRMATION_REQUIRED") {
			t.Errorf("%s: %d %s", body, code, got)
		}
	}
	if code, body := set(s.me, "@Ana.Silva"); code != 200 || !strings.Contains(body, `"ana.silva"`) {
		t.Fatalf("set: %d %s", code, body)
	}
	if w := s.account("GET", "/me", "", s.me); !strings.Contains(w.Body.String(), `"handle":"ana.silva"`) {
		t.Errorf("me: %s", w.Body)
	}
	if code, _ := set(bia, "an"); code != http.StatusUnprocessableEntity {
		t.Errorf("too short: %d", code)
	}
	// It is never changed, not even its dots, nor removed; sending the same again does nothing.
	for _, h := range []string{"outra", "anasilva", "ana_silva"} {
		if code, body := set(s.me, h); code != http.StatusConflict || !strings.Contains(body, "HANDLE_PERMANENT") {
			t.Errorf("changed to %s: %d %s", h, code, body)
		}
	}
	if code, _ := set(s.me, "ana.silva"); code != 200 {
		t.Errorf("the same again: %d", code)
	}
	if code, _ := set(s.me, ""); code != http.StatusUnprocessableEntity {
		t.Errorf("removed: %d", code)
	}
	for _, method := range []string{"DELETE", "POST"} {
		if w := s.account(method, "/handle", "", s.me); w.Code < 400 {
			t.Errorf("%s /handle: %d", method, w.Code)
		}
	}
	// In use, read alike, reserved and a shop's address: one same answer.
	var answers []string
	for _, h := range []string{"ana.silva", "anas1lva", "suporte", "loja_a"} {
		code, body := set(bia, h)
		var p struct{ Code, Title string }
		json.Unmarshal([]byte(body), &p)
		if code != http.StatusConflict {
			t.Errorf("%s: %d %s", h, code, body)
		}
		answers = append(answers, p.Code+"|"+p.Title)
	}
	if answers[0] != answers[1] || answers[0] != answers[2] || answers[0] != answers[3] {
		t.Errorf("the answers tell the reasons apart: %q", answers)
	}
	// The @ is not a way in, and the deletion of the account does not free it.
	if w := s.account("POST", "/login", `{"email":"ana.silva","password":"segredo-longo-7"}`, nil); w.Code != http.StatusUnauthorized {
		t.Errorf("login with the handle: %d", w.Code)
	}
	if w := s.account("DELETE", "", s.withCode(s.me, `{"currentPassword":""}`), s.me); w.Code != 204 {
		t.Fatalf("delete: %d %s", w.Code, w.Body)
	}
	s.confirm(caio)
	for _, h := range []string{"ana.silva", "anasilva"} {
		if code, _ := set(caio, h); code != http.StatusConflict {
			t.Errorf("%s was given after the deletion: %d", h, code)
		}
	}
	// What stays of a deleted account is only the hash.
	var names, hashes int
	if err := s.admin.QueryRow(context.Background(), `SELECT (SELECT count(*) FROM account_handle), (SELECT count(*) FROM account_handle_claimed)`).
		Scan(&names, &hashes); err != nil || names != 0 || hashes != 1 {
		t.Errorf("kept: %d names, %d hashes, %v", names, hashes, err)
	}
	// Tries are limited.
	last := 0
	for range 12 {
		last, _ = set(caio, "suporte")
	}
	if last != http.StatusTooManyRequests {
		t.Errorf("no limit: %d", last)
	}
}

// The database itself lets the application only add and read an @.
func TestTheApplicationCannotChangeAHandle(t *testing.T) {
	s := newSpace(t)
	if w := s.account("PUT", "/handle", `{"handle":"ana.silva","permanent":true}`, s.me); w.Code != 200 {
		t.Fatalf("set: %d %s", w.Code, w.Body)
	}
	for _, q := range []string{
		`UPDATE account_handle SET handle = 'outra'`, `DELETE FROM account_handle`,
		`UPDATE account_handle_claimed SET key_hash = '\x00'`, `DELETE FROM account_handle_claimed`,
	} {
		if _, err := s.pool.Exec(context.Background(), q); err == nil || !strings.Contains(err.Error(), "permission denied") {
			t.Errorf("%s: %v", q, err)
		}
	}
}

// A session opened by a link, which can be forwarded, sees the shop of that link only, until the code.
func TestASessionByLinkSeesItsShopUntilTheCode(t *testing.T) {
	s := newSpace(t)
	s.orderIn("a", ana, "A-UM", "CONFIRMADO", time.Hour, "")
	s.orderIn("b", ana, "B-UM", "CONFIRMADO", 2*time.Hour, "")
	s.exec(`UPDATE account_session SET confirmed_at = NULL`)
	onlyA := func(when string, c *http.Cookie) {
		t.Helper()
		if got := protocols(s.history(c, "").Orders); got != "A-UM" {
			t.Errorf("%s: orders %q", when, got)
		}
		if page := s.history(c, "?shop=loja-b"); len(page.Orders) != 0 || page.Next != "" {
			t.Errorf("%s: filtered by the other shop: %+v", when, page)
		}
		if w := s.account("GET", "/orders/loja-b/B-UM", "", c); w.Code != http.StatusNotFound {
			t.Errorf("%s: detail of the other shop: %d %s", when, w.Code, w.Body)
		}
		if w := s.account("GET", "/shops", "", c); w.Code != 200 || strings.Contains(w.Body.String(), "loja-b") {
			t.Errorf("%s: shops: %d %s", when, w.Code, w.Body)
		}
		// Not opened either, which is what ordering again does, and the answer is the same as for no tie at all.
		other := s.account("POST", "/shops/loja-b/open", "", c)
		nowhere := s.account("POST", "/shops/nenhuma/open", "", c)
		if other.Code != http.StatusForbidden || nowhere.Code != http.StatusForbidden || cookieNamed(other.Result().Cookies(), customerCookie) != nil {
			t.Errorf("%s: open: %d and %d", when, other.Code, nowhere.Code)
		}
	}
	onlyA("before the code", s.me)
	if w := s.account("GET", "/me", "", s.me); !strings.Contains(w.Body.String(), `"allShops":false`) {
		t.Errorf("me: %s", w.Body)
	}
	if w := s.account("POST", "/shops/loja-a/open", "", s.me); w.Code != 200 {
		t.Errorf("its own shop: %d %s", w.Code, w.Body)
	}

	// The code comes from the shop of the session and only it, or from none.
	s.wa.online = false
	s.exec(`DELETE FROM phone_code`)
	if w := s.account("POST", "/code", "", s.me); w.Code != http.StatusServiceUnavailable {
		t.Errorf("no WhatsApp: %d %s", w.Code, w.Body)
	}
	s.wa.online = true
	w := s.account("POST", "/code", "", s.me)
	if w.Code != 200 || !strings.Contains(w.Body.String(), "loja-a") {
		t.Fatalf("code: %d %s", w.Code, w.Body)
	}
	code := regexp.MustCompile(`é (\d{6})`).FindStringSubmatch(s.wa.sent[len(s.wa.sent)-1])[1]
	wrong := "000000"
	if wrong == code {
		wrong = "111111"
	}
	for _, body := range []string{`{"code":""}`, `{"code":"` + wrong + `"}`} {
		if w := s.account("POST", "/confirm", body, s.me); w.Code != http.StatusForbidden {
			t.Errorf("confirm with %s: %d", body, w.Code)
		}
	}
	onlyA("after wrong codes", s.me)
	if w := s.account("POST", "/confirm", `{"code":"`+code+`"}`, s.me); w.Code != 204 {
		t.Fatalf("confirm: %d %s", w.Code, w.Body)
	}
	if got := protocols(s.history(s.me, "").Orders); got != "A-UM B-UM" {
		t.Errorf("after the code: %q", got)
	}

	// Not knowing which shop opened it shows nothing and sends nothing.
	s.exec(`UPDATE account_session SET confirmed_at = NULL, opened_by = NULL`)
	if got := s.history(s.me, "").Orders; len(got) != 0 {
		t.Errorf("unknown origin: %+v", got)
	}
	s.exec(`DELETE FROM phone_code`)
	if w := s.account("POST", "/code", "", s.me); w.Code != http.StatusServiceUnavailable {
		t.Errorf("code with unknown origin: %d", w.Code)
	}

	// Opening another shop's link on this browser does not add to what the unconfirmed session sees.
	s.exec(`UPDATE account_session SET opened_by = $1`, s.ids["a"])
	_, tokenB := s.askLink("b", ana)
	r := httptest.NewRequest("POST", "/api/v1/public/sessions", strings.NewReader(`{"token":"`+tokenB+`"}`))
	r.Header.Set("Content-Type", "application/json")
	r.AddCookie(s.me)
	out := httptest.NewRecorder()
	s.handler.ServeHTTP(out, r)
	after := cookieNamed(out.Result().Cookies(), accountCookie)
	if after == nil {
		t.Fatalf("no new session: %d %s", out.Code, out.Body)
	}
	if got := protocols(s.history(after, "").Orders); got != "B-UM" {
		t.Errorf("after the other link: %q", got)
	}
	if w := s.account("GET", "/me", "", s.me); w.Code != http.StatusUnauthorized {
		t.Errorf("the replaced session stayed: %d", w.Code)
	}
}

func TestHandleOfTwoAtOnce(t *testing.T) {
	s := newSpace(t)
	_, biaToken := s.askLink("a", "+5581911112222")
	bia, _ := s.enter(biaToken)
	s.confirm(bia)
	codes := make(chan int, 2)
	for h, c := range map[string]*http.Cookie{"gemeas": s.me, "gerneas": bia} {
		go func() { codes <- s.account("PUT", "/handle", `{"handle":"`+h+`","permanent":true}`, c).Code }()
	}
	if a, b := <-codes, <-codes; a+b != 200+409 {
		t.Errorf("two at once: %d and %d", a, b)
	}
}

func TestSessionsAndLeaving(t *testing.T) {
	s := newSpace(t)
	s.wa.online = true
	if w := s.account("PUT", "/credentials", s.withCode(s.me, `{"email":"ana@exemplo.test","password":"segredo-longo-7"}`), s.me); w.Code != 204 {
		t.Fatalf("register: %d %s", w.Code, w.Body)
	}
	login := func(c ...*http.Cookie) *httptest.ResponseRecorder {
		r := httptest.NewRequest("POST", "/api/v1/account/login", strings.NewReader(`{"email":"ana@exemplo.test","password":"segredo-longo-7"}`))
		r.Header.Set("Content-Type", "application/json")
		for _, each := range c {
			r.AddCookie(each)
		}
		w := httptest.NewRecorder()
		s.handler.ServeHTTP(w, r)
		return w
	}
	phone := cookieNamed(login().Result().Cookies(), accountCookie)
	// Another device opened a shop through the account.
	elsewhere := cookieNamed(s.account("POST", "/shops/loja-a/open", "", phone).Result().Cookies(), customerCookie)
	w := s.account("GET", "/sessions", "", phone)
	if w.Code != 200 || strings.Count(w.Body.String(), `"via"`) != 2 || strings.Count(w.Body.String(), `"current":true`) != 1 {
		t.Fatalf("sessions: %d %s", w.Code, w.Body)
	}
	if w := s.account("DELETE", "/sessions", "", phone); w.Code != 204 {
		t.Fatalf("end the others: %d %s", w.Code, w.Body)
	}
	if w := s.account("GET", "/me", "", s.me); w.Code != http.StatusUnauthorized {
		t.Errorf("the other session stayed: %d", w.Code)
	}
	if w := s.account("GET", "/me", "", phone); w.Code != 200 {
		t.Errorf("this one ended: %d", w.Code)
	}
	if w := s.do("GET", "/api/v1/public/me", "", elsewhere); w.Code == 200 {
		t.Errorf("a shop opened elsewhere stayed open")
	}

	// A new login replaces the session the browser had.
	again := cookieNamed(login(phone).Result().Cookies(), accountCookie)
	if w := s.account("GET", "/me", "", phone); again == nil || w.Code != http.StatusUnauthorized {
		t.Errorf("the previous session of the browser survived the login: %d", w.Code)
	}

	// Leaving the account leaves its shop too.
	shop := cookieNamed(s.account("POST", "/shops/loja-a/open", "", again).Result().Cookies(), customerCookie)
	r := httptest.NewRequest("POST", "/api/v1/account/logout", nil)
	r.AddCookie(again)
	r.AddCookie(shop)
	out := httptest.NewRecorder()
	s.handler.ServeHTTP(out, r)
	if !cleared(out, customerCookie) {
		t.Errorf("the shop cookie was kept: %v", out.Result().Cookies())
	}
	if w := s.do("GET", "/api/v1/public/me", "", shop); w.Code == 200 {
		t.Error("the shop session survived the logout")
	}

	// Another person entering on this browser does not get the shop left open.
	_, biaToken := s.askLink("a", "+5581911112222")
	_, biaShop := s.enter(biaToken)
	w = login(biaShop)
	if !cleared(w, customerCookie) {
		t.Errorf("the other person's shop stayed: %v", w.Result().Cookies())
	}
	if w := s.do("GET", "/api/v1/public/me", "", biaShop); w.Code == 200 {
		t.Error("the other person's shop session stayed")
	}

	// Two people in one shop do not share a cart.
	key := func(c *http.Cookie) string {
		var out struct{ CartKey string }
		json.Unmarshal(s.do("GET", "/api/v1/public/me", "", c).Body.Bytes(), &out)
		return out.CartKey
	}
	_, anaToken := s.askLink("a", ana)
	_, anaShop := s.enter(anaToken)
	_, biaAgain := s.askLink("a", "+5581911112222")
	_, biaShop = s.enter(biaAgain)
	if a, b := key(anaShop), key(biaShop); a == "" || a == b {
		t.Errorf("cart keys: %q %q", a, b)
	}
}

func cleared(w *httptest.ResponseRecorder, name string) bool {
	for _, c := range w.Result().Cookies() {
		if c.Name == name && c.MaxAge < 0 {
			return true
		}
	}
	return false
}

// Every route of the person's space: it asks for the account and no other session, refuses another site, and
// the account is worth nothing to the management or the administration.
func TestTheSpaceIsOnlyTheAccounts(t *testing.T) {
	s := newSpace(t)
	staff := s.login("a@exemplo.test")
	named := func(name, value string) *http.Cookie { return &http.Cookie{Name: name, Value: value} }
	routes := []struct{ method, path, body string }{
		{"PUT", "/handle", `{"handle":"ninguem","permanent":true}`},
		{"POST", "/confirm", `{"code":"000000"}`},
		{"GET", "/orders", ""},
		{"GET", "/orders/loja-a/X", ""},
		{"GET", "/sessions", ""},
		{"DELETE", "/sessions", ""},
	}
	for _, route := range routes {
		for name, c := range map[string]*http.Cookie{
			"nobody": nil, "the staff": staff, "a shop session": s.shopA,
			"a staff token as account": named(accountCookie, staff.Value), "a shop token as account": named(accountCookie, s.shopA.Value),
		} {
			if w := s.account(route.method, route.path, route.body, c); w.Code != http.StatusUnauthorized {
				t.Errorf("%s %s with %s: %d %s", route.method, route.path, name, w.Code, w.Body)
			}
		}
		if route.method != "GET" {
			w := s.do(route.method, "/api/v1/account"+route.path, route.body, s.me, "Sec-Fetch-Site", "cross-site")
			if w.Code != http.StatusForbidden {
				t.Errorf("%s %s from another site: %d", route.method, route.path, w.Code)
			}
		}
	}
	for _, path := range []string{"/api/v1/shop/settings", "/api/v1/shop/orders", "/api/v1/admin/me"} {
		for _, c := range []*http.Cookie{s.me, named("__Host-mc_shop", s.me.Value), named("__Host-mc_admin", s.me.Value)} {
			if w := s.do("GET", path, "", c); w.Code != http.StatusUnauthorized && w.Code != http.StatusNotFound {
				t.Errorf("the account reached %s as %s: %d", path, c.Name, w.Code)
			}
		}
	}
}
