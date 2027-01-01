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
	proofState = "/api/v1/account/proof?purpose=confirm"
	proofUse   = "/api/v1/account/proof/confirm"
	askConfirm = `{"purpose":"confirm"}`
)

func TestALinkSessionConfirmsByWritingToThePlatform(t *testing.T) {
	e := setup(t)
	e.publish(e.login("a@exemplo.test"), 1)
	_, token := e.askLink("a", ana)
	acct, _ := e.enter(token)
	_, other := e.askLink("a", stranger)
	strangers, _ := e.enter(other)

	// Without the platform's connection nothing of this is offered.
	if w := e.do("POST", proofNew, askConfirm, acct); w.Code != http.StatusServiceUnavailable {
		t.Fatalf("without a connection: %d %s", w.Code, w.Body)
	}
	if w := e.account("GET", "/me", "", acct); strings.Contains(w.Body.String(), `"direct"`) {
		t.Errorf("offered: %s", w.Body)
	}
	p := newPlatform(e)
	if w := e.account("GET", "/me", "", acct); !strings.Contains(w.Body.String(), `"direct":true`) {
		t.Errorf("not offered: %s", w.Body)
	}
	if w := e.do("POST", proofNew, askConfirm, nil); w.Code != 401 {
		t.Errorf("no session: %d", w.Code)
	}
	if w := e.do("POST", proofNew, askConfirm, acct, "Sec-Fetch-Site", "cross-site"); w.Code != 403 {
		t.Errorf("another site: %d", w.Code)
	}
	if w := e.do("POST", proofNew, `{"purpose":"ENTRY"}`, acct); w.Code != 422 {
		t.Errorf("another purpose: %d", w.Code)
	}
	if w := e.do("POST", proofNew, `{"purpose":"number"}`, acct); w.Code != 403 {
		t.Errorf("a new number by a link session: %d", w.Code)
	}
	o, _ := p.offer(proofNew, askConfirm, acct)
	var stored int
	if err := e.admin.QueryRow(context.Background(), `SELECT count(*) FROM phone_proof WHERE position($1::bytea IN code_mac) > 0`, []byte(o.Code)).Scan(&stored); err != nil || stored != 0 {
		t.Errorf("the code is kept readable: %d %v", stored, err)
	}

	// A number that could not be told is no number; chatter gets no answer.
	for _, m := range [][2]string{{"", o.Message}, {ana, "oi, tudo bem?"}, {ana, "SIM"}, {ana, "menu"}} {
		if got := p.writes(m[0], m[1]); got != "" {
			t.Errorf("%q from %q answered %q", m[1], m[0], got)
		}
	}
	// Another number than the account's: nothing.
	if got := p.writes(stranger, o.Message); !strings.Contains(got, "não vale") {
		t.Errorf("wrong sender: %q", got)
	}
	if got := p.writes(stranger, "SIM"); got != "" || p.state(proofState, acct) != "waiting" {
		t.Errorf("wrong sender then SIM: %q %s", got, p.state(proofState, acct))
	}
	// The account's number, in its old form, and typed in small letters.
	warning := p.writes(anaOld, strings.ToLower(o.Message))
	for _, want := range []string{"computador", "todas as lojas", "responda SIM", "não responda"} {
		if !strings.Contains(warning, want) {
			t.Errorf("warning without %q: %s", want, warning)
		}
	}
	// Received is not confirmed.
	if p.state(proofState, acct) != "received" || e.allShops(acct) {
		t.Fatal("released without SIM")
	}
	if w := e.do("POST", proofUse, "", acct); w.Code != 403 {
		t.Errorf("used without SIM: %d", w.Code)
	}
	if got := p.writes(stranger, "sim"); got != "" || p.state(proofState, acct) != "received" {
		t.Errorf("SIM of another number: %q", got)
	}
	if got := p.writes(ana, " Sim! "); !strings.Contains(got, "Pronto") {
		t.Errorf("SIM: %q", got)
	}
	// Only the session that showed the code takes it.
	if p.state(proofState, strangers) != "none" {
		t.Error("another session sees it")
	}
	if w := e.do("POST", proofUse, "", strangers); w.Code != 403 || e.allShops(strangers) {
		t.Errorf("another session used it: %d", w.Code)
	}
	if w := e.do("POST", proofUse, "", acct); w.Code != 204 || !e.allShops(acct) {
		t.Fatalf("use: %d %s", w.Code, w.Body)
	}
	// Once.
	if w := e.do("POST", proofUse, "", acct); w.Code != 403 {
		t.Errorf("used twice: %d", w.Code)
	}
	if got := p.writes(ana, o.Message); !strings.Contains(got, "não vale") {
		t.Errorf("the code again: %q", got)
	}
}

func TestProofsExpireAndAFloodIsIgnored(t *testing.T) {
	e := setup(t)
	e.publish(e.login("a@exemplo.test"), 1)
	_, token := e.askLink("a", ana)
	acct, _ := e.enter(token)
	p := newPlatform(e)

	old, _ := p.offer(proofNew, askConfirm, acct)
	// A new code ends the one before.
	o, _ := p.offer(proofNew, askConfirm, acct)
	if got := p.writes(ana, old.Message); !strings.Contains(got, "não vale") {
		t.Errorf("the replaced code: %q", got)
	}
	e.exec(`UPDATE phone_proof SET expires_at = now() - interval '1 second'`)
	if got := p.writes(ana, o.Message); !strings.Contains(got, "não vale") {
		t.Errorf("expired code: %q", got)
	}
	// Expired between the message and the SIM, and between the SIM and the use.
	o, _ = p.offer(proofNew, askConfirm, acct)
	p.writes(ana, o.Message)
	e.exec(`UPDATE phone_proof SET expires_at = now() - interval '1 second'`)
	if got := p.writes(ana, "SIM"); got != "" {
		t.Errorf("SIM after the time: %q", got)
	}
	o, _ = p.offer(proofNew, askConfirm, acct)
	p.writes(ana, o.Message)
	p.writes(ana, "SIM")
	e.exec(`UPDATE phone_proof SET expires_at = now() - interval '1 second'`)
	if w := e.do("POST", proofUse, "", acct); w.Code != 403 || e.allShops(acct) {
		t.Errorf("used after the time: %d", w.Code)
	}
	// Wrong numbers use the proof up.
	o, _ = p.offer(proofNew, askConfirm, acct)
	for i := range 5 {
		p.writes("+55819000011"+string(rune('0'+i))+"0", o.Message)
	}
	if got := p.writes(ana, o.Message); !strings.Contains(got, "não vale") {
		t.Errorf("after five wrong numbers: %q", got)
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
		e.do("POST", proofNew, askConfirm, acct)
	}
	if w := e.do("POST", proofNew, askConfirm, acct); w.Code != 429 {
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
	if phone != ana || name != "Ana" || !verified || !e.allShops(acct) {
		t.Errorf("link: %s %s %v, confirmed %v", phone, name, verified, e.allShops(acct))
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
