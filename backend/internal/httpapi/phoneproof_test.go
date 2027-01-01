package httpapi_test

// The proof of a phone by a message sent to the platform (decision 0060). The platform's WhatsApp is stood in for:
// its status comes from the fake, and what would reach it is handed to the same code the worker runs.

import (
	"context"
	"encoding/json"
	"net/http"
	"net/url"
	"regexp"
	"strings"
	"testing"

	"criedoseujeito/api/internal/phoneproof"
	"criedoseujeito/api/internal/verify"
)

const (
	platformNumber = "+5511900000000"
	proofCookie    = "__Host-mc_proof"
	stranger       = "+5581955554444"
	// anaOld is ana's number as an old WhatsApp account has it, without the ninth digit.
	anaOld = "+558187654321"
)

type platform struct {
	*env
	proofs *phoneproof.Service
}

func newPlatform(e *env) platform {
	e.t.Helper()
	vault, err := verify.NewVault(strings.Repeat("ab", 32))
	if err != nil {
		e.t.Fatal(err)
	}
	e.wa.platform = platformNumber
	return platform{e, phoneproof.New(e.pool, vault)}
}

// writes is a message reaching the platform from a number; it returns what the platform answers.
func (p platform) writes(from, text string) string {
	p.t.Helper()
	out, err := p.proofs.Handle(context.Background(), from, text)
	if err != nil {
		p.t.Fatal(err)
	}
	return strings.Join(out, "\n")
}

type offer struct{ Code, Message, Number, URL string }

func (p platform) offer(path, body string, c *http.Cookie) (offer, *http.Cookie) {
	p.t.Helper()
	w := p.do("POST", path, body, c)
	var o offer
	if w.Code != 200 || json.Unmarshal(w.Body.Bytes(), &o) != nil || !regexp.MustCompile(`^[A-Z2-9]{4}-[A-Z2-9]{4}$`).MatchString(o.Code) {
		p.t.Fatalf("offer %s: %d %s", path, w.Code, w.Body)
	}
	u, err := url.Parse(o.URL)
	if err != nil || u.Host != "wa.me" || u.Path != "/5511900000000" || u.Query().Get("text") != o.Message || !strings.Contains(o.Message, o.Code) {
		p.t.Fatalf("offer address: %+v", o)
	}
	return o, cookieNamed(w.Result().Cookies(), proofCookie)
}

func (p platform) state(path string, c *http.Cookie) string {
	p.t.Helper()
	w := p.do("GET", path, "", c)
	var out struct{ State string }
	if w.Code != 200 || json.Unmarshal(w.Body.Bytes(), &out) != nil {
		p.t.Fatalf("state: %d %s", w.Code, w.Body)
	}
	return out.State
}

func (e *env) allShops(c *http.Cookie) bool {
	e.t.Helper()
	w := e.account("GET", "/me", "", c)
	var out struct{ AllShops bool }
	if w.Code != 200 || json.Unmarshal(w.Body.Bytes(), &out) != nil {
		e.t.Fatalf("me: %d %s", w.Code, w.Body)
	}
	return out.AllShops
}

const (
	proofNew   = "/api/v1/account/proof"
	proofState = "/api/v1/account/proof?purpose=number"
)

// A session of a link gets nothing from the platform's number; who is signed in proves a new one with it.
func TestTheProofByThePlatformIsOnlyForWhoIsSignedIn(t *testing.T) {
	e := setup(t)
	e.publish(e.login("a@exemplo.test"), 1)
	owner := e.register("a", ana, "ana@exemplo.test")
	_, token := e.askLink("a", ana)
	link, _ := e.enter(token)

	// Without the platform's connection nothing of this is offered.
	if w := e.do("POST", proofNew, askMove, owner); w.Code != http.StatusServiceUnavailable {
		t.Fatalf("without a connection: %d %s", w.Code, w.Body)
	}
	p := newPlatform(e)
	if w := e.do("POST", proofNew, askMove, nil); w.Code != 401 {
		t.Errorf("no session: %d", w.Code)
	}
	if w := e.do("POST", proofNew, askMove, owner, "Sec-Fetch-Site", "cross-site"); w.Code != 403 {
		t.Errorf("another site: %d", w.Code)
	}
	for _, body := range []string{`{"purpose":"confirm"}`, `{"purpose":"ENTRY"}`} {
		if w := e.do("POST", proofNew, body, owner); w.Code != 422 {
			t.Errorf("another purpose %s: %d", body, w.Code)
		}
	}
	for _, call := range [][3]string{{"POST", proofNew, askMove}, {"GET", proofState, ""}} {
		if w := e.do(call[0], call[1], call[2], link); w.Code != 403 || !strings.Contains(w.Body.String(), "PASSWORD_REQUIRED") {
			t.Errorf("by a link session %s: %d %s", call[0], w.Code, w.Body)
		}
	}
	for _, path := range []string{"/api/v1/account/confirm", "/api/v1/account/proof/confirm"} {
		if w := e.do("POST", path, `{"code":"000000"}`, link); w.Code != 404 && w.Code != 405 {
			t.Errorf("the route %s still answers: %d", path, w.Code)
		}
	}
	o, _ := p.offer(proofNew, askMove, owner)
	var stored int
	if err := e.admin.QueryRow(context.Background(), `SELECT count(*) FROM phone_proof WHERE position($1::bytea IN code_mac) > 0`, []byte(o.Code)).Scan(&stored); err != nil || stored != 0 {
		t.Errorf("the code is kept readable: %d %v", stored, err)
	}
}

func TestProofsExpireAndAFloodIsIgnored(t *testing.T) {
	e := setup(t)
	e.publish(e.login("a@exemplo.test"), 1)
	acct := e.register("a", ana, "ana@exemplo.test")
	p := newPlatform(e)
	const newOne = "+5581912341234"

	old, _ := p.offer(proofNew, askMove, acct)
	// A new code ends the one before.
	o, _ := p.offer(proofNew, askMove, acct)
	if got := p.writes(newOne, old.Message); !strings.Contains(got, "não vale") {
		t.Errorf("the replaced code: %q", got)
	}
	e.exec(`UPDATE phone_proof SET expires_at = now() - interval '1 second'`)
	if got := p.writes(newOne, o.Message); !strings.Contains(got, "não vale") {
		t.Errorf("expired code: %q", got)
	}
	// Expired between the message and the SIM.
	o, _ = p.offer(proofNew, askMove, acct)
	p.writes(newOne, o.Message)
	e.exec(`UPDATE phone_proof SET expires_at = now() - interval '1 second'`)
	if got := p.writes(newOne, "SIM"); got != "" {
		t.Errorf("SIM after the time: %q", got)
	}
	// One number cannot make the platform answer without end.
	answered := 0
	for range 40 {
		if p.writes("+5581933332222", "ABCD-EFGH") != "" {
			answered++
		}
	}
	if answered != 12 {
		t.Errorf("answers to a flood: %d", answered)
	}
	// Nor can one account ask for codes without end.
	for range 20 {
		e.do("POST", proofNew, askMove, acct)
	}
	if w := e.do("POST", proofNew, askMove, acct); w.Code != 429 {
		t.Errorf("codes without end: %d", w.Code)
	}
}

func TestEnteringTheShopByWritingToThePlatform(t *testing.T) {
	e := setup(t)
	for _, s := range []string{"a", "b"} {
		e.publish(e.login(s+"@exemplo.test"), 1)
	}
	p := newPlatform(e)
	const shopA, shopB = "/api/v1/public/shops/loja-a/proof", "/api/v1/public/shops/loja-b/proof"
	o, browser := p.offer(shopA, `{}`, nil)
	if browser == nil || !browser.HttpOnly || !browser.Secure {
		t.Fatalf("cookie: %+v", browser)
	}
	if w := e.do("POST", shopA+"/session", `{}`, browser); w.Code != 403 {
		t.Errorf("before the message: %d", w.Code)
	}
	warning := p.writes(ana, o.Message)
	if !strings.Contains(warning, "Loja A") || !strings.Contains(warning, "responda SIM") {
		t.Errorf("warning: %s", warning)
	}
	if w := e.do("POST", shopA+"/session", `{}`, browser); w.Code != 403 {
		t.Errorf("before SIM: %d", w.Code)
	}
	p.writes(ana, "SIM")
	// Not another browser, and not another shop's page.
	if w := e.do("POST", shopA+"/session", `{}`, nil); w.Code != 403 {
		t.Errorf("no cookie: %d", w.Code)
	}
	if w := e.do("POST", shopA+"/session", `{}`, &http.Cookie{Name: proofCookie, Value: strings.Repeat("x", 30)}); w.Code != 403 {
		t.Errorf("another browser: %d", w.Code)
	}
	if w := e.do("POST", shopB+"/session", `{}`, browser); w.Code != 403 {
		t.Errorf("another shop: %d", w.Code)
	}
	if p.state(shopA, browser) != "confirmed" {
		t.Fatal("the refused attempts used the proof")
	}
	w := e.do("POST", shopA+"/session", `{"name":"Ana"}`, browser)
	if w.Code != 200 || !strings.Contains(w.Body.String(), "/loja-a/a") {
		t.Fatalf("session: %d %s", w.Code, w.Body)
	}
	cookies := w.Result().Cookies()
	acct, shop := cookieNamed(cookies, accountCookie), cookieNamed(cookies, customerCookie)
	if acct == nil || shop == nil {
		t.Fatalf("cookies: %+v", cookies)
	}
	// The number came from the sender, and the session is a confirmed one.
	var phone, name string
	var verified bool
	if err := e.admin.QueryRow(context.Background(), `SELECT phone, name, phone_verified FROM customer_link WHERE tenant_id = $1`, e.ids["a"]).Scan(&phone, &name, &verified); err != nil {
		t.Fatal(err)
	}
	// The session is one of a link: it serves to order there, not to see the whole account.
	if phone != ana || name != "Ana" || !verified || e.allShops(acct) {
		t.Errorf("link: %s %s %v, sees all %v", phone, name, verified, e.allShops(acct))
	}
	if w := e.do("POST", shopA+"/session", `{}`, browser); w.Code != 403 {
		t.Errorf("twice: %d", w.Code)
	}
}

func TestThePlatformNumberIsForAdminsOnly(t *testing.T) {
	e := setup(t)
	e.wa.keep = true
	const path = "/api/v1/admin/platform-whatsapp"
	chief, _ := e.administrator("chefe@exemplo.test", "ADMIN")
	viewer, _ := e.administrator("olho@exemplo.test", "VIEWER")
	owner := e.login("a@exemplo.test")
	for _, method := range []string{"GET", "POST", "DELETE"} {
		for name, c := range map[string]*http.Cookie{"nobody": nil, "shop owner": owner} {
			if w := e.do(method, path, "", c); w.Code != 401 {
				t.Errorf("%s %s: %d", name, method, w.Code)
			}
		}
		if w := e.do(method, path, "", viewer); w.Code != 403 {
			t.Errorf("viewer %s: %d", method, w.Code)
		}
	}
	if w := e.do("POST", path, "", chief); w.Code != 201 {
		t.Fatalf("pair: %d %s", w.Code, w.Body)
	}
	if w := e.do("DELETE", path, "", chief); w.Code != 204 {
		t.Fatalf("remove: %d %s", w.Code, w.Body)
	}
	var audited int
	if err := e.admin.QueryRow(context.Background(), `SELECT count(*) FROM platform_audit_log WHERE action IN ('PLATFORM_WHATSAPP_PAIR','PLATFORM_WHATSAPP_REMOVE')`).Scan(&audited); err != nil || audited != 2 {
		t.Errorf("audit: %d %v", audited, err)
	}
}
