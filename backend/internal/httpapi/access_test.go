package httpapi_test

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"os"
	"regexp"
	"strings"
	"testing"
	"time"

	"criedoseujeito/api/internal/feature"
	"criedoseujeito/api/internal/mailer"
)

// Decision 0063: the account is an e-mail and a password; a link or code of a shop serves only to order there.

// Every route of the account, taken from the list of routes: who has only a link gets nothing of the account from
// any of them, and a new route cannot be forgotten here.
func TestALinkGetsNothingOfTheAccount(t *testing.T) {
	t.Setenv("MC_FEATURE_GIFTS", "on")
	t.Setenv("MC_FEATURE_HEALTH", "on")
	// Decisions 0068 to 0072: on, so that their routes are tried too.
	for _, name := range feature.Names {
		t.Setenv("MC_FEATURE_"+strings.ToUpper(name), "on")
	}
	s := newSpace(t)
	s.wa.online = true
	s.orderIn("b", ana, "B-UM", "CONFIRMADO", time.Hour, "Rua da Ana, 1")
	_, token := s.askLink("a", ana)
	link, _ := s.enter(token)
	// A session confirmed by a code before this rule, still open, is a session of a link all the same.
	s.exec(`UPDATE account_session SET confirmed_at = now() WHERE via = 'LINK'`)

	// What answers without being signed in: entering, leaving, the code to make an account and the links of the e-mail.
	open := map[string]bool{"POST login": true, "POST logout": true, "GET me": true, "POST code": true, "PUT credentials": true,
		"POST email/confirm": true, "POST password/forgot": true, "POST password/check": true, "POST password/reset": true,
		// Only which sections exist here; nothing of the account.
		"GET features": true}
	list, err := os.ReadFile("testdata/routes.txt")
	if err != nil {
		t.Fatal(err)
	}
	fill := strings.NewReplacer("{id}", "00000000-0000-0000-0000-000000000000", "{purpose}", "GIFT", "{shop}", "loja-b",
		"{protocol}", "B-UM", "{slug}", "loja-b")
	checked := 0
	for _, route := range regexp.MustCompile(`(?m)^usuario (\w+) /api/v1/account(\S*)$`).FindAllStringSubmatch(string(list), -1) {
		method, path := route[1], strings.TrimPrefix(route[2], "/")
		if open[method+" "+path] {
			continue
		}
		checked++
		if path != "" {
			path = "/" + fill.Replace(path)
		}
		body := `{}`
		if method == "GET" {
			body = ""
		}
		w := s.account(method, path, body, link)
		var p struct{ Code string }
		json.Unmarshal(w.Body.Bytes(), &p)
		switch {
		case w.Code == 403 && (p.Code == "LOGIN_REQUIRED" || p.Code == "PASSWORD_REQUIRED"):
		case w.Code == 409 && p.Code == "NEED_PASSWORD":
		default:
			t.Errorf("%s %s by a link: %d %s", method, path, w.Code, w.Body)
		}
		if strings.Contains(w.Body.String(), "ana@") || strings.Contains(w.Body.String(), "Rua da Ana") || strings.Contains(w.Body.String(), "loja-b") {
			t.Errorf("%s %s by a link says too much: %s", method, path, w.Body)
		}
	}
	if checked < 30 {
		t.Fatalf("routes checked: %d", checked)
	}

	// What is said about the account to a link is next to nothing.
	me := s.account("GET", "/me", "", link).Body.String()
	for _, secret := range []string{"ana@", "\"name\":\"Ana\"", "emailVerified\":true", "allShops\":true"} {
		if strings.Contains(me, secret) {
			t.Errorf("me by a link holds %q: %s", secret, me)
		}
	}
	if !strings.Contains(me, `"hasPassword":true`) || !strings.Contains(me, `"loja-a"`) {
		t.Errorf("me: %s", me)
	}
	// No code of a shop, and no link, makes a new password or changes the e-mail of an account that has them.
	s.exec(`DELETE FROM phone_code`)
	if w := s.account("POST", "/code", "", link); w.Code != 403 || !strings.Contains(w.Body.String(), "LOGIN_REQUIRED") {
		t.Errorf("a code to who has a password: %d %s", w.Code, w.Body)
	}
	for _, body := range []string{`{"email":"ladrao@exemplo.test","password":"segredo-do-ladrao-7"}`,
		`{"email":"ladrao@exemplo.test","password":"segredo-do-ladrao-7","code":"123456","codeShop":"loja-a"}`} {
		if w := s.account("PUT", "/credentials", body, link); w.Code != 403 || !strings.Contains(w.Body.String(), "LOGIN_REQUIRED") {
			t.Errorf("credentials by a link: %d %s", w.Code, w.Body)
		}
	}
	if s.count(`SELECT count(*) FROM customer_account WHERE email = 'ana@exemplo.test'`) != 1 {
		t.Error("the e-mail changed")
	}
}

// In the shop, a link or code shows what is going on there; the history is of who is signed in as that person.
func TestInTheShopALinkShowsOnlyWhatIsGoingOn(t *testing.T) {
	s := newSpace(t)
	s.orderIn("a", ana, "NA-FILA", "ENVIADO", time.Hour, "Rua da Ana, 1")
	s.orderIn("a", ana, "A-CAMINHO", "CONFIRMADO", 2*time.Hour, "Rua da Ana, 1")
	s.orderIn("a", ana, "ANTIGO", "CONFIRMADO", 3*time.Hour, "Rua da Ana, 1")
	s.orderIn("a", ana, "RECUSADO", "RECUSADO", 4*time.Hour, "")
	s.exec(`UPDATE customer_order SET day = current_date - 30 WHERE protocol = 'ANTIGO'`)
	_, token := s.askLink("a", ana)
	_, shop := s.enter(token)

	orders := func(cookies ...*http.Cookie) string {
		r := httptest.NewRequest("GET", "/api/v1/public/orders", nil)
		for _, c := range cookies {
			r.AddCookie(c)
		}
		w := httptest.NewRecorder()
		s.handler.ServeHTTP(w, r)
		if w.Code != 200 {
			t.Fatalf("orders: %d %s", w.Code, w.Body)
		}
		return w.Body.String()
	}
	alone := orders(shop)
	for _, want := range []string{"NA-FILA", "A-CAMINHO"} {
		if !strings.Contains(alone, want) {
			t.Errorf("an order going on is missing: %s in %s", want, alone)
		}
	}
	for _, not := range []string{"ANTIGO", "RECUSADO", "Rua da Ana"} {
		if strings.Contains(alone, not) {
			t.Errorf("a link read %s: %s", not, alone)
		}
	}
	if w := s.do("GET", "/api/v1/public/orders/ANTIGO/feedback", "", shop); w.Code != 404 {
		t.Errorf("feedback of a concluded order by a link: %d %s", w.Code, w.Body)
	}
	// Signed in as the same person, with the e-mail confirmed, everything is there.
	all := orders(shop, s.me)
	for _, want := range []string{"ANTIGO", "RECUSADO", "Rua da Ana"} {
		if !strings.Contains(all, want) {
			t.Errorf("signed in, %s is missing: %s", want, all)
		}
	}
	// Signed in as another person: this link stays what it is, and that is said.
	other := s.register("a", stranger, "outra@exemplo.test")
	mixed := orders(shop, other)
	if strings.Contains(mixed, "ANTIGO") || strings.Contains(mixed, "Rua da Ana") {
		t.Errorf("another account widened the link: %s", mixed)
	}
	r := httptest.NewRequest("GET", "/api/v1/public/me", nil)
	r.AddCookie(shop)
	r.AddCookie(other)
	w := httptest.NewRecorder()
	s.handler.ServeHTTP(w, r)
	if !strings.Contains(w.Body.String(), `"otherAccount":true`) || strings.Contains(w.Body.String(), `"full":true`) {
		t.Errorf("me of the shop with another account: %s", w.Body)
	}
}

// Opening a link while signed in neither lowers nor replaces the session.
func TestALinkDoesNotReplaceWhoIsSignedIn(t *testing.T) {
	s := newSpace(t)
	for name, phone := range map[string]string{"the same person": ana, "another phone": stranger} {
		_, token := s.askLink("a", phone)
		r := httptest.NewRequest("POST", "/api/v1/public/sessions", strings.NewReader(`{"token":"`+token+`"}`))
		r.Header.Set("Content-Type", "application/json")
		r.AddCookie(s.me)
		w := httptest.NewRecorder()
		s.handler.ServeHTTP(w, r)
		if w.Code != 200 {
			t.Fatalf("%s: %d %s", name, w.Code, w.Body)
		}
		if c := cookieNamed(w.Result().Cookies(), accountCookie); c != nil || cleared(w, accountCookie) {
			t.Errorf("%s: the account session was touched", name)
		}
		if other := strings.Contains(w.Body.String(), `"otherAccount":true`); other != (phone != ana) {
			t.Errorf("%s: %s", name, w.Body)
		}
		if !s.allShops(s.me) {
			t.Errorf("%s: the session was lowered", name)
		}
	}
	if got := s.shopsOf(s.me); len(got) != 2 {
		t.Errorf("shops: %v", got)
	}
}

// Until the e-mail is confirmed the person goes on ordering, and sees no other shop, ends no account and moves no
// number.
func TestAnEmailNotConfirmed(t *testing.T) {
	e := setup(t)
	for _, s := range []string{"a", "b"} {
		e.publish(e.login(s+"@exemplo.test"), 1)
	}
	_, tokenB := e.askLink("b", ana)
	e.enter(tokenB)
	_, token := e.askLink("a", ana)
	link, _ := e.enter(token)
	e.orderIn("a", ana, "A-UM", "CONFIRMADO", time.Hour, "")
	e.orderIn("b", ana, "B-UM", "CONFIRMADO", 2*time.Hour, "")
	me := e.create(link, "ana@exemplo.test")

	check := func(when string, c *http.Cookie) {
		t.Helper()
		if e.allShops(c) {
			t.Errorf("%s: sees every shop", when)
		}
		if got := protocols(e.history(c, "").Orders); got != "A-UM" {
			t.Errorf("%s: orders %q", when, got)
		}
		if w := e.account("GET", "/orders/loja-b/B-UM", "", c); w.Code != 404 {
			t.Errorf("%s: detail of another shop: %d", when, w.Code)
		}
		if w := e.account("POST", "/shops/loja-b/open", "", c); w.Code != 403 || !strings.Contains(w.Body.String(), "EMAIL_UNCONFIRMED") {
			t.Errorf("%s: open another shop: %d %s", when, w.Code, w.Body)
		}
		if w := e.account("DELETE", "", `{"currentPassword":"`+ownPassword+`"}`, c); w.Code != 403 || !strings.Contains(w.Body.String(), "EMAIL_UNCONFIRMED") {
			t.Errorf("%s: delete: %d %s", when, w.Code, w.Body)
		}
		for _, call := range [][3]string{{"GET", numberAt, ""}, {"POST", numberAt, rightPw}, {"POST", numberAt + "/code", `{"phone":"` + newAna + `"}`}} {
			if w := e.do(call[0], call[1], call[2], c); w.Code != 403 || !strings.Contains(w.Body.String(), "EMAIL_UNCONFIRMED") {
				t.Errorf("%s: %s %s: %d %s", when, call[0], call[1], w.Code, w.Body)
			}
		}
	}
	first := e.emailToken("ana@exemplo.test", "confirmar")
	check("after making the account", me)
	// An account from before this rule, with a password and no confirmation, gets the link when it signs in.
	e.exec(`DELETE FROM account_email_token`)
	os.Remove(mailer.Path(e.mail, "ana@exemplo.test"))
	login := e.passwordLogin("ana@exemplo.test")
	e.emailToken("ana@exemplo.test", "confirmar")
	// Signed in on a browser with no shop open: nothing of any shop until the confirmation.
	if got := protocols(e.history(login, "").Orders); got != "" || e.allShops(login) {
		t.Errorf("signed in, not confirmed: orders %q", got)
	}

	// The link: not another purpose, not used twice, not expired; resending is limited.
	confirm := func(token string) int {
		return e.account("POST", "/email/confirm", `{"token":"`+token+`"}`, nil).Code
	}
	if code := confirm(first); code != 400 {
		t.Errorf("a replaced token: %d", code)
	}
	token2 := e.emailToken("ana@exemplo.test", "confirmar")
	if w := e.account("POST", "/password/reset", `{"token":"`+token2+`","password":"outra-senha-longa-7"}`, nil); w.Code != 400 {
		t.Errorf("a confirmation used to set a password: %d", w.Code)
	}
	e.exec(`UPDATE account_email_token SET expires_at = now() - interval '1 second'`)
	if code := confirm(token2); code != 400 {
		t.Errorf("an expired token: %d", code)
	}
	last := 0
	for range 7 {
		last = e.account("POST", "/email/resend", `{}`, login).Code
	}
	if last != 429 {
		t.Errorf("resending without end: %d", last)
	}
	e.exec(`DELETE FROM rate_limit`)
	if w := e.account("POST", "/email/resend", `{}`, login); w.Code != 204 {
		t.Fatalf("resend: %d %s", w.Code, w.Body)
	}
	token3 := e.emailToken("ana@exemplo.test", "confirmar")
	var kept int
	if err := e.admin.QueryRow(t.Context(), `SELECT count(*) FROM account_email_token WHERE position($1::bytea IN token_hash) > 0`, []byte(token3)).Scan(&kept); err != nil || kept != 0 {
		t.Errorf("the token is kept readable: %d %v", kept, err)
	}
	if code := confirm(token3); code != 204 {
		t.Fatalf("confirm: %d", code)
	}
	if code := confirm(token3); code != 400 {
		t.Errorf("used twice: %d", code)
	}
	if !e.allShops(login) {
		t.Error("confirmed and still limited")
	}

	// A new address is confirmed again, and the link sent to the one before is worth nothing.
	body := `{"email":"novo@exemplo.test","password":"` + ownPassword + `","currentPassword":"` + ownPassword + `"}`
	if w := e.account("PUT", "/credentials", body, login); w.Code != 204 {
		t.Fatalf("change the e-mail: %d %s", w.Code, w.Body)
	}
	if e.allShops(login) {
		t.Error("a new address stayed confirmed")
	}
	pending := e.emailToken("novo@exemplo.test", "confirmar")
	body = strings.Replace(body, "novo@", "outro@", 1)
	if w := e.account("PUT", "/credentials", body, login); w.Code != 204 {
		t.Fatalf("change again: %d %s", w.Code, w.Body)
	}
	if code := confirm(pending); code != 400 {
		t.Errorf("the link of an address left behind: %d", code)
	}
}

// A forgotten password is recovered only by the link sent to the e-mail of the account.
func TestForgottenPasswordOnlyByTheEmail(t *testing.T) {
	s := newSpace(t)
	shopSession := cookieNamed(s.account("POST", "/shops/loja-a/open", "", s.me).Result().Cookies(), customerCookie)
	forgot := func(email string) *httptest.ResponseRecorder {
		return s.account("POST", "/password/forgot", `{"email":"`+email+`"}`, nil)
	}
	reset := func(token, password string) int {
		return s.account("POST", "/password/reset", `{"token":"`+token+`","password":"`+password+`"}`, nil).Code
	}
	ask := func() string {
		t.Helper()
		os.Remove(mailer.Path(s.mail, "ana@exemplo.test"))
		if w := forgot("Ana@Exemplo.test"); w.Code != 202 {
			t.Fatalf("forgot: %d %s", w.Code, w.Body)
		}
		s.waitMail("ana@exemplo.test")
		var token string
		for range 300 {
			raw, _ := os.ReadFile(mailer.Path(s.mail, "ana@exemplo.test"))
			if found := regexp.MustCompile(`/conta#redefinir=([\w-]+)\s`).FindStringSubmatch(string(raw)); found != nil {
				token = found[1]
				break
			}
			time.Sleep(10 * time.Millisecond)
		}
		return token
	}
	old := ask()
	known, unknown := forgot("ana@exemplo.test"), forgot("ninguem@exemplo.test")
	if known.Code != unknown.Code || known.Body.String() != unknown.Body.String() {
		t.Errorf("the answers tell: %d %s / %d %s", known.Code, known.Body, unknown.Code, unknown.Body)
	}
	time.Sleep(200 * time.Millisecond)
	if _, err := os.Stat(mailer.Path(s.mail, "ninguem@exemplo.test")); err == nil {
		t.Error("an e-mail to who has no account")
	}
	forgot("ana@exemplo.test")
	if w := forgot("ana@exemplo.test"); w.Code != 429 {
		t.Errorf("asked without end: %d", w.Code)
	}
	s.exec(`DELETE FROM rate_limit`)
	expired := ask()
	if old == expired || reset(old, "nova-senha-longa-7") != 400 {
		t.Error("a link replaced by a newer one still works")
	}
	s.exec(`UPDATE account_email_token SET expires_at = now() - interval '1 second'`)
	if code := reset(expired, "nova-senha-longa-7"); code != 400 {
		t.Errorf("expired: %d", code)
	}
	token := ask()
	if w := s.account("POST", "/email/confirm", `{"token":"`+token+`"}`, nil); w.Code != 400 {
		t.Errorf("a password link used to confirm: %d", w.Code)
	}
	if code := reset(token, "123"); code != 422 {
		t.Errorf("weak: %d", code)
	}
	if w := s.account("POST", "/password/check", `{"token":"`+token+`"}`, nil); w.Code != 204 {
		t.Errorf("check after a weak try: %d", w.Code)
	}
	if code := reset(token, "nova-senha-longa-7"); code != 204 {
		t.Fatalf("reset: %d", code)
	}
	if code := reset(token, "mais-uma-senha-7"); code != 400 {
		t.Errorf("used twice: %d", code)
	}
	if w := s.account("GET", "/me", "", s.me); w.Code != 401 {
		t.Errorf("a session survived: %d", w.Code)
	}
	if w := s.do("GET", "/api/v1/public/me", "", shopSession); w.Code == 200 {
		t.Error("a shop session survived")
	}
	if w := s.account("POST", "/login", `{"email":"ana@exemplo.test","password":"`+ownPassword+`"}`, nil); w.Code != 401 {
		t.Errorf("the old password: %d", w.Code)
	}
	if w := s.account("POST", "/login", `{"email":"ana@exemplo.test","password":"nova-senha-longa-7"}`, nil); w.Code != 200 {
		t.Errorf("the new one: %d %s", w.Code, w.Body)
	}
	// Another site cannot ask or set anything with the person's browser.
	for _, path := range []string{"/password/forgot", "/password/reset", "/email/confirm"} {
		if w := s.do("POST", "/api/v1/account"+path, `{}`, nil, "Sec-Fetch-Site", "cross-site"); w.Code != 403 {
			t.Errorf("cross site %s: %d", path, w.Code)
		}
	}
}

func TestSuggestionsOfHandle(t *testing.T) {
	s := newSpace(t)
	s.exec(`UPDATE customer_account SET name = 'Ana Conceição'`)
	list := func(c *http.Cookie) (int, []string) {
		w := s.account("GET", "/handle/suggestions", "", c)
		var out struct{ Suggestions []string }
		json.Unmarshal(w.Body.Bytes(), &out)
		return w.Code, out.Suggestions
	}
	code, first := list(s.me)
	if code != 200 || len(first) != 3 || first[0] != "ana.conceicao" {
		t.Fatalf("suggestions: %d %v", code, first)
	}
	// One taken, even written another way, is not offered again.
	bia := s.register("a", "+5581911112222", "bia@exemplo.test")
	if w := s.account("PUT", "/handle", `{"handle":"ana_conceicao","permanent":true}`, bia); w.Code != 200 {
		t.Fatalf("handle: %d %s", w.Code, w.Body)
	}
	_, after := list(s.me)
	for _, h := range after {
		if strings.NewReplacer(".", "", "_", "").Replace(h) == "anaconceicao" {
			t.Errorf("offered a taken one: %v", after)
		}
	}
	if w := s.account("PUT", "/handle", `{"handle":"`+after[0]+`","permanent":true}`, s.me); w.Code != 200 {
		t.Fatalf("what was offered cannot be taken: %d %s", w.Code, w.Body)
	}
	if _, none := list(s.me); len(none) != 0 {
		t.Errorf("who has one gets more: %v", none)
	}
	if code, _ := list(nil); code != 401 {
		t.Errorf("nobody: %d", code)
	}
	carol := s.register("a", "+5581933334444", "carol@exemplo.test")
	last := 0
	for range 25 {
		last, _ = list(carol)
	}
	if last != 429 {
		t.Errorf("no limit: %d", last)
	}
}
