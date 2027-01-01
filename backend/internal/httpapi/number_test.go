package httpapi_test

// "Trocar meu número" (decision 0060): the account moves, the shops' links follow, whoever gets the old number
// inherits nothing, and another account found at the new number is joined only with a yes.

import (
	"encoding/json"
	"net/http"
	"os"
	"regexp"
	"strings"
	"testing"
	"time"

	"criedoseujeito/api/internal/mailer"
)

const (
	newAna   = "+5581912341234"
	numberAt = "/api/v1/account/number"
	askMove  = `{"purpose":"number"}`
	rightPw  = `{"currentPassword":"senha-de-teste-7k2"}`
	yesMerge = `{"currentPassword":"senha-de-teste-7k2","merge":true}`
)

// register opens the shop's link of a phone, makes the account there (if the phone has none), confirms its
// e-mail and enters with it.
func (e *env) register(shop, phone, email string) *http.Cookie {
	e.t.Helper()
	_, token := e.askLink(shop, phone)
	acct, _ := e.enter(token)
	if e.count(`SELECT count(*) FROM customer_account WHERE phone = $1 AND password_hash IS NOT NULL`, phone) == 0 {
		e.create(acct, email)
		e.confirmEmail(email)
	}
	return e.passwordLogin(email)
}

func (e *env) passwordLogin(email string) *http.Cookie {
	e.t.Helper()
	w := e.account("POST", "/login", `{"email":"`+email+`","password":"senha-de-teste-7k2"}`, nil)
	if w.Code != 200 {
		e.t.Fatalf("login: %d %s", w.Code, w.Body)
	}
	return cookieNamed(w.Result().Cookies(), accountCookie)
}

// prove sends the code of this session from a number and answers SIM.
func (p platform) prove(c *http.Cookie, from string) string {
	p.t.Helper()
	o, _ := p.offer(proofNew, askMove, c)
	warning := p.writes(from, o.Message)
	p.writes(from, "SIM")
	return warning
}

var sentCode = regexp.MustCompile(`é (\d{6})`)

type numberView struct {
	Available string
	Proven    *struct {
		Phone string
		Same  bool
		Join  *struct {
			Account, Email bool
			Handle         string
			Shops          []string
			Orders         int
		}
	}
}

func (e *env) number(c *http.Cookie) (out numberView) {
	e.t.Helper()
	w := e.do("GET", numberAt, "", c)
	if w.Code != 200 || json.Unmarshal(w.Body.Bytes(), &out) != nil {
		e.t.Fatalf("number: %d %s", w.Code, w.Body)
	}
	return out
}

func TestTheNumberChangesAndTheHistoryGoesAlong(t *testing.T) {
	e := setup(t)
	for _, s := range []string{"a", "b"} {
		e.publish(e.login(s+"@exemplo.test"), 1)
	}
	owner := e.register("a", ana, "ana@exemplo.test")
	_, tokenB := e.askLink("b", ana)
	linkSession, linkShop := e.enter(tokenB)
	e.orderIn("a", ana, "CAS-AAAA", "CONFIRMADO", time.Hour, "Rua da Ana, 1")
	e.orderIn("b", ana, "CAS-BBBB", "ENVIADO", time.Hour, "Rua da Ana, 1")
	if w := e.account("PUT", "/handle", `{"handle":"ana.doces","permanent":true}`, owner); w.Code != 200 {
		t.Fatalf("handle: %d %s", w.Code, w.Body)
	}
	_, oldToken := e.askLink("a", ana)
	e.exec(`INSERT INTO chat_contact (tenant_id, phone) VALUES ($1, $2) ON CONFLICT DO NOTHING`, e.ids["a"], ana)
	p := newPlatform(e)

	// Who came by a link cannot even ask: it can be forwarded.
	for _, call := range [][3]string{{"GET", numberAt, ""}, {"POST", numberAt, rightPw}, {"POST", numberAt + "/code", `{"phone":"` + newAna + `"}`},
		{"POST", numberAt + "/verify", `{"phone":"` + newAna + `","code":"123456"}`}, {"POST", proofNew, askMove}} {
		if w := e.do(call[0], call[1], call[2], linkSession); w.Code != 403 || !strings.Contains(w.Body.String(), "PASSWORD_REQUIRED") {
			t.Errorf("link session %s %s: %d %s", call[0], call[1], w.Code, w.Body)
		}
		if w := e.do(call[0], call[1], call[2], nil); w.Code != 401 {
			t.Errorf("nobody %s %s: %d", call[0], call[1], w.Code)
		}
	}
	if w := e.do("POST", numberAt, rightPw, owner, "Sec-Fetch-Site", "cross-site"); w.Code != 403 {
		t.Errorf("another site: %d", w.Code)
	}
	if w := e.do("POST", numberAt, rightPw, owner); w.Code != 403 || !strings.Contains(w.Body.String(), "CODE_REQUIRED") {
		t.Errorf("without a proof: %d %s", w.Code, w.Body)
	}
	if got := p.prove(owner, ana); !strings.Contains(got, "já é o número") {
		t.Errorf("proving the same number: %q", got)
	}
	warning := p.prove(owner, newAna)
	for _, want := range []string{"@ana.doces", "4321", "não responda"} {
		if !strings.Contains(warning, want) {
			t.Errorf("warning without %q: %s", want, warning)
		}
	}
	if v := e.number(owner); v.Available != "whatsapp" || v.Proven == nil || v.Proven.Join != nil || v.Proven.Phone != "•••• 1234" {
		t.Fatalf("number: %+v", v)
	}
	// Another session of another person cannot use the proof, whatever it sends.
	stranger := e.register("a", stranger, "outra@exemplo.test")
	e.wa.platform = platformNumber
	if w := e.do("POST", numberAt, rightPw, stranger); w.Code != 403 || !strings.Contains(w.Body.String(), "CODE_REQUIRED") {
		t.Errorf("another account used the proof: %d %s", w.Code, w.Body)
	}
	if w := e.do("POST", numberAt, `{"currentPassword":"errada-errada"}`, owner); w.Code != 403 || !strings.Contains(w.Body.String(), "CURRENT_PASSWORD") {
		t.Errorf("wrong password: %d %s", w.Code, w.Body)
	}
	second := e.passwordLogin("ana@exemplo.test")
	if w := e.do("POST", numberAt, rightPw, owner); w.Code != 204 {
		t.Fatalf("change: %d %s", w.Code, w.Body)
	}

	if n := e.count(`SELECT count(*) FROM customer_link WHERE phone = $1`, ana); n != 0 {
		t.Errorf("links left on the old number: %d", n)
	}
	if n := e.count(`SELECT count(*) FROM order_pii WHERE phone = $1`, newAna); n != 2 {
		t.Errorf("orders that follow the number: %d", n)
	}
	if n := e.count(`SELECT count(*) FROM chat_contact WHERE phone = $1`, ana); n != 0 {
		t.Errorf("conversation left on the old number: %d", n)
	}
	if code, _, _ := e.open(oldToken); code == 200 {
		t.Error("an old link still opens")
	}
	if w := e.do("GET", "/api/v1/public/me", "", linkShop); w.Code == 200 {
		t.Error("an old shop session still works")
	}
	for name, c := range map[string]*http.Cookie{"link session": linkSession, "another login": second} {
		if w := e.account("GET", "/me", "", c); w.Code != 401 {
			t.Errorf("%s: %d", name, w.Code)
		}
	}
	me := e.account("GET", "/me", "", owner).Body.String()
	if !strings.Contains(me, "1234") || !strings.Contains(me, `"handle":"ana.doces"`) {
		t.Errorf("me: %s", me)
	}
	if got := e.history(owner, ""); len(got.Orders) != 2 {
		t.Errorf("history: %+v", got)
	}
	// Whoever has the old number now starts from nothing.
	_, token := e.askLink("a", ana)
	next, nextShop := e.enter(token)
	if w := e.do("GET", "/api/v1/public/orders", "", nextShop); w.Code != 200 || !strings.Contains(w.Body.String(), `"orders":[]`) {
		t.Errorf("the old number inherited: %d %s", w.Code, w.Body)
	}
	if body := e.account("GET", "/me", "", next).Body.String(); strings.Contains(body, "ana.doces") || strings.Contains(body, `"hasPassword":true`) || !strings.Contains(body, `"fresh":true`) {
		t.Errorf("the old number's new account: %s", body)
	}
	if w := e.do("POST", numberAt, rightPw, owner); w.Code != 403 {
		t.Errorf("the proof again: %d", w.Code)
	}
}

func TestTheNewNumberWithAnAccountIsJoinedOnlyWithAYes(t *testing.T) {
	e := setup(t)
	for _, s := range []string{"a", "b"} {
		e.publish(e.login(s+"@exemplo.test"), 1)
	}
	owner := e.register("a", ana, "ana@exemplo.test")
	e.orderIn("a", ana, "CAS-AAAA", "CONFIRMADO", time.Hour, "")
	// The link sent to the new number made a second account, with orders in the same shop and in another one.
	other := e.register("a", newAna, "nova@exemplo.test")
	e.register("b", newAna, "nova@exemplo.test")
	e.orderIn("a", newAna, "CAS-CCCC", "ENVIADO", time.Hour, "")
	e.orderIn("b", newAna, "CAS-DDDD", "ENVIADO", time.Hour, "")
	other = e.passwordLogin("nova@exemplo.test")
	if w := e.account("PUT", "/handle", `{"handle":"ana.nova","permanent":true}`, other); w.Code != 200 {
		t.Fatalf("handle: %d %s", w.Code, w.Body)
	}
	third := e.register("a", stranger, "outra@exemplo.test")
	e.exec(`INSERT INTO gift_grant (owner_id, giver_id)
		SELECT o.id, g.id FROM customer_account o, customer_account g WHERE o.phone = $1 AND g.phone = $2`, stranger, newAna)
	e.exec(`UPDATE customer_link SET max_waiting = 2 WHERE tenant_id = $1 AND phone = $2`, e.ids["a"], newAna)
	if w := e.account("PUT", "/handle", `{"handle":"ana.doces","permanent":true}`, owner); w.Code != 200 {
		t.Fatalf("handle: %d %s", w.Code, w.Body)
	}
	p := newPlatform(e)
	if got := p.prove(owner, newAna); !strings.Contains(got, "juntad") {
		t.Errorf("warning: %s", got)
	}
	v := e.number(owner)
	if v.Proven == nil || v.Proven.Join == nil {
		t.Fatalf("nothing to join: %+v", v)
	}
	if j := v.Proven.Join; !j.Account || !j.Email || j.Handle != "ana.nova" || j.Orders != 2 || len(j.Shops) != 2 {
		t.Errorf("join: %+v", j)
	}
	if w := e.do("POST", numberAt, rightPw, owner); w.Code != 409 || !strings.Contains(w.Body.String(), "MERGE_CONFIRMATION") {
		t.Fatalf("without a yes: %d %s", w.Code, w.Body)
	}
	if e.count(`SELECT count(*) FROM customer_account`) != 3 || e.count(`SELECT count(*) FROM customer_link WHERE phone = $1`, ana) != 1 ||
		e.count(`SELECT count(*) FROM customer_link WHERE phone = $1`, newAna) != 2 {
		t.Fatal("something changed without a yes")
	}
	if w := e.do("POST", numberAt, yesMerge, owner); w.Code != 204 {
		t.Fatalf("join: %d %s", w.Code, w.Body)
	}
	if w := e.account("GET", "/me", "", other); w.Code != 401 {
		t.Errorf("the other account's session: %d", w.Code)
	}
	if w := e.account("POST", "/login", `{"email":"nova@exemplo.test","password":"senha-de-teste-7k2"}`, nil); w.Code != 401 {
		t.Errorf("the other account's login: %d", w.Code)
	}
	if got := e.history(owner, ""); len(got.Orders) != 3 {
		t.Errorf("no order is lost: %+v", got)
	}
	if n := e.count(`SELECT count(*) FROM customer_link WHERE tenant_id = $1 AND merged_into IS NULL AND account_id IS NOT NULL AND phone = $2 AND max_waiting = 2`, e.ids["a"], newAna); n != 1 {
		t.Errorf("one link in the shop, with its limit: %d", n)
	}
	if body := e.do("GET", "/api/v1/shop/links", "", e.login("a@exemplo.test")).Body.String(); strings.Contains(body, "apagado:") || strings.Contains(body, ana) {
		t.Errorf("the shop's list: %s", body)
	}
	if !strings.Contains(e.account("GET", "/me", "", owner).Body.String(), `"handle":"ana.doces"`) {
		t.Error("the old account's @ must prevail")
	}
	// The other's @ is nobody's for good, and what others allowed it to do is not carried over: it goes with it.
	if w := e.account("PUT", "/handle", `{"handle":"ana.nova","permanent":true}`, third); w.Code != 409 {
		t.Errorf("the joined @ was taken: %d %s", w.Code, w.Body)
	}
	if n := e.count(`SELECT count(*) FROM gift_grant`); n != 0 {
		t.Errorf("a permission of the joined account stayed: %d", n)
	}
	if n := e.count(`SELECT count(*) FROM account_tombstone WHERE merged_into = (SELECT id FROM customer_account WHERE email = 'ana@exemplo.test')`); n != 1 {
		t.Errorf("tombstone: %d", n)
	}
	// Both e-mails are told, with no number and nothing to follow.
	for _, to := range []string{"ana@exemplo.test", "nova@exemplo.test"} {
		sent, err := os.ReadFile(mailer.Path(e.mail, to))
		if err != nil || strings.Contains(string(sent), newAna) || strings.Contains(string(sent), "http") || !strings.Contains(string(sent), "trocado") {
			t.Errorf("notice to %s: %v %s", to, err, sent)
		}
	}
}

func TestTheNumberByACodeSentToIt(t *testing.T) {
	e := setup(t)
	e.publish(e.login("a@exemplo.test"), 1)
	owner := e.register("a", ana, "ana@exemplo.test")
	const typed = `{"phone":"(81) 91234-1234"}`

	// No channel: unavailable.
	e.wa.online = false
	if v := e.number(owner); v.Available != "" {
		t.Errorf("available: %+v", v)
	}
	if w := e.do("POST", numberAt+"/code", typed, owner); w.Code != 503 {
		t.Errorf("without a channel: %d %s", w.Code, w.Body)
	}
	e.wa.online = true
	if v := e.number(owner); v.Available != "code" {
		t.Errorf("available: %+v", v)
	}
	if w := e.do("POST", numberAt+"/code", `{"phone":"(81) 98765-4321"}`, owner); w.Code != 422 {
		t.Errorf("the same number: %d", w.Code)
	}
	if w := e.do("POST", numberAt+"/code", typed, owner); w.Code != 204 {
		t.Fatalf("code: %d %s", w.Code, w.Body)
	}
	sent := e.wa.sent[len(e.wa.sent)-1]
	code := sentCode.FindStringSubmatch(sent)[1]
	// The code is for this number only.
	if w := e.do("POST", numberAt+"/verify", `{"phone":"(81) 90000-0000","code":"`+code+`"}`, owner); w.Code != 403 {
		t.Errorf("another number: %d", w.Code)
	}
	if w := e.do("POST", numberAt, rightPw, owner); w.Code != 403 {
		t.Errorf("before the code: %d", w.Code)
	}
	if w := e.do("POST", numberAt+"/verify", `{"phone":"(81) 91234-1234","code":"`+code+`"}`, owner); w.Code != 204 {
		t.Fatalf("verify: %d %s", w.Code, w.Body)
	}
	// With the platform's number connected, this way closes, and that number is nobody's account.
	p := newPlatform(e)
	if w := e.do("POST", numberAt+"/code", typed, owner); w.Code != 409 {
		t.Errorf("code with the platform connected: %d", w.Code)
	}
	if w := e.do("POST", numberAt, rightPw, owner); w.Code != 204 {
		t.Fatalf("change: %d %s", w.Code, w.Body)
	}
	p.prove(owner, platformNumber)
	if w := e.do("POST", numberAt, rightPw, owner); w.Code != 409 || !strings.Contains(w.Body.String(), "NUMBER_UNAVAILABLE") {
		t.Errorf("the platform's number: %d %s", w.Code, w.Body)
	}
}

// A code sent through a shop's WhatsApp is read by whoever holds that shop: with it, nothing that someone has at the
// new number (orders, a way in, an @) is joined, even with a yes.
func TestACodeSentByAShopJoinsNobodysData(t *testing.T) {
	for name, holds := range map[string]func(e *env){
		"orders": func(e *env) {
			e.askLink("a", newAna)
			e.orderIn("a", newAna, "CAS-CCCC", "ENVIADO", time.Hour, "Rua de outra pessoa, 9")
		},
		"a way in": func(e *env) { e.register("a", newAna, "outra@exemplo.test") },
		"an @": func(e *env) {
			other := e.register("a", newAna, "outra@exemplo.test")
			if w := e.account("PUT", "/handle", `{"handle":"outra.pessoa","permanent":true}`, other); w.Code != 200 {
				e.t.Fatalf("handle: %d %s", w.Code, w.Body)
			}
			e.exec(`UPDATE customer_account SET email = NULL, password_hash = NULL WHERE phone = $1`, newAna)
		},
	} {
		t.Run(name, func(t *testing.T) {
			e := setup(t)
			e.publish(e.login("a@exemplo.test"), 1)
			owner := e.register("a", ana, "ana@exemplo.test")
			holds(e)
			before := e.count(`SELECT count(*) FROM customer_account`)
			e.wa.online = true
			if w := e.do("POST", numberAt+"/code", `{"phone":"`+newAna+`"}`, owner); w.Code != 204 {
				t.Fatalf("code: %d %s", w.Code, w.Body)
			}
			code := sentCode.FindStringSubmatch(e.wa.sent[len(e.wa.sent)-1])[1]
			if w := e.do("POST", numberAt+"/verify", `{"phone":"`+newAna+`","code":"`+code+`"}`, owner); w.Code != 204 {
				t.Fatalf("verify: %d %s", w.Code, w.Body)
			}
			// What the other has is not even described.
			if w := e.do("GET", numberAt, "", owner); w.Code != 409 || !strings.Contains(w.Body.String(), "NUMBER_UNAVAILABLE") {
				t.Errorf("plan: %d %s", w.Code, w.Body)
			}
			for _, body := range []string{rightPw, yesMerge} {
				if w := e.do("POST", numberAt, body, owner); w.Code != 409 || !strings.Contains(w.Body.String(), "NUMBER_UNAVAILABLE") {
					t.Errorf("change: %d %s", w.Code, w.Body)
				}
			}
			if e.count(`SELECT count(*) FROM customer_account`) != before || e.count(`SELECT count(*) FROM customer_account WHERE phone = $1`, ana) != 1 ||
				e.count(`SELECT count(*) FROM customer_link WHERE phone = $1`, newAna) != 1 {
				t.Error("something changed")
			}
		})
	}
}

// The empty account a link just made at the new number is still joined that way: there is nothing in it to take.
func TestACodeSentByAShopStillTakesAnEmptyAccount(t *testing.T) {
	e := setup(t)
	e.publish(e.login("a@exemplo.test"), 1)
	owner := e.register("a", ana, "ana@exemplo.test")
	_, token := e.askLink("a", newAna)
	e.enter(token)
	e.wa.online = true
	if w := e.do("POST", numberAt+"/code", `{"phone":"`+newAna+`"}`, owner); w.Code != 204 {
		t.Fatalf("code: %d %s", w.Code, w.Body)
	}
	code := sentCode.FindStringSubmatch(e.wa.sent[len(e.wa.sent)-1])[1]
	if w := e.do("POST", numberAt+"/verify", `{"phone":"`+newAna+`","code":"`+code+`"}`, owner); w.Code != 204 {
		t.Fatalf("verify: %d %s", w.Code, w.Body)
	}
	if w := e.do("POST", numberAt, yesMerge, owner); w.Code != 204 {
		t.Fatalf("change: %d %s", w.Code, w.Body)
	}
}
