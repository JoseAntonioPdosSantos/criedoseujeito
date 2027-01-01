package httpapi_test

import (
	"context"
	"encoding/json"
	"log/slog"
	"net/http"
	"net/http/httptest"
	"slices"
	"strconv"
	"strings"
	"testing"
	"time"

	"criedoseujeito/api/internal/catalog"
	"criedoseujeito/api/internal/identity"
	"criedoseujeito/api/internal/retention"
)

// Gifts, tastes and declared allergies (decision 0058).

const (
	bia  = "+5581911112222"
	caio = "+5581922223333"
)

type giftEnv struct {
	*env
	owner *http.Cookie // shop A's owner
}

type person struct {
	link, account, shop *http.Cookie // the account by the link, by password, and the shop session
	phone, id           string
}

func giftMenu(t *testing.T, peanut ...string) catalog.Document {
	t.Helper()
	d := reviewed(t)
	for group, options := range d.Options {
		for i := range options {
			if slices.Contains(peanut, options[i].ID) {
				d.Options[group][i].Contains = []string{"amendoim"}
			}
		}
	}
	return d
}

func newGiftEnv(t *testing.T, giftsOn, healthOn bool) giftEnv {
	t.Helper()
	on := map[bool]string{true: "on", false: ""}
	t.Setenv("MC_FEATURE_GIFTS", on[giftsOn])
	t.Setenv("MC_FEATURE_HEALTH", on[healthOn])
	e := setup(t)
	a := e.login("a@exemplo.test")
	e.catalog("PUT", "", map[string]any{"revision": 0, "document": giftMenu(t, "ninho")}, a, 200)
	e.catalog("POST", "/publish", map[string]any{"revision": 1}, a, 200)
	if w := e.do("PUT", "/api/v1/shop/schedule", `{"capacity":[9,9,9,9,9,9,9],"windows":["09:00-12:00"],"horizonDays":30,"holdHours":48}`, a); w.Code != 200 {
		t.Fatalf("schedule: %d %s", w.Code, w.Body)
	}
	return giftEnv{e, a}
}

// person opens a link of shop A and registers a password, as who owns the phone does.
func (e giftEnv) person(phone, email string) person {
	e.t.Helper()
	_, token := e.askLink("a", phone)
	p := person{phone: phone}
	p.link, p.shop = e.enter(token)
	if err := e.admin.QueryRow(context.Background(), `SELECT id::text FROM customer_account WHERE phone = $1`, phone).Scan(&p.id); err != nil {
		e.t.Fatal(err)
	}
	hashed, err := identity.HashPassword(p.id, password)
	if err != nil {
		e.t.Fatal(err)
	}
	e.exec(`UPDATE customer_account SET email = $2, password_hash = $3, email_verified_at = now() WHERE id = $1`, p.id, email, hashed)
	w := e.account("POST", "/login", `{"email":"`+email+`","password":"`+password+`"}`, nil)
	if p.account = cookieNamed(w.Result().Cookies(), accountCookie); p.account == nil {
		e.t.Fatalf("login: %d %s", w.Code, w.Body)
	}
	return p
}

func (e giftEnv) want(method, path, body string, c *http.Cookie, code int) string {
	e.t.Helper()
	w := e.account(method, path, body, c)
	if w.Code != code {
		e.t.Fatalf("%s %s: %d %s, want %d", method, path, w.Code, w.Body, code)
	}
	return w.Body.String()
}

func (e giftEnv) consent(p person, purpose string, granted bool) {
	e.t.Helper()
	body, _ := json.Marshal(map[string]any{"purpose": purpose, "granted": granted, "notice": "rascunho-1"})
	e.want("PUT", "/gifts/consents", string(body), p.account, 204)
}

func (e giftEnv) invite(p person) (id, token string) {
	e.t.Helper()
	var out struct{ ID, Token string }
	if err := json.Unmarshal([]byte(e.want("POST", "/gifts/invites", `{"label":"para a Bia"}`, p.account, 201)), &out); err != nil || out.Token == "" {
		e.t.Fatalf("invite: %v %+v", err, out)
	}
	return out.ID, out.Token
}

type giftState struct {
	Consents, Likes   []string
	Invites           []struct{ ID string }
	Given, Received   []struct{ ID, Name string }
	Gifts, Health     bool
	Later, Password   bool
	Notice            string
	Tastes, Allergens []string
}

func (e giftEnv) state(p person) (out giftState) {
	e.t.Helper()
	if err := json.Unmarshal([]byte(e.want("GET", "/gifts", "", p.account, 200)), &out); err != nil {
		e.t.Fatal(err)
	}
	return out
}

// friends: ana declares a peanut allergy and lets bia choose presents for her.
func (e giftEnv) friends() (anaP, biaP person, grant string) {
	e.t.Helper()
	anaP, biaP = e.person(ana, "ana@exemplo.test"), e.person(bia, "bia@exemplo.test")
	for _, p := range []string{"GIFT", "HEALTH_SELF", "HEALTH_GIFT"} {
		e.consent(anaP, p, true)
	}
	e.want("PUT", "/health", `{"allergens":["amendoim"]}`, anaP.account, 204)
	_, token := e.invite(anaP)
	e.want("POST", "/gifts/redeem", `{"token":"`+token+`"}`, biaP.account, 204)
	got := e.state(biaP).Received
	if len(got) != 1 {
		e.t.Fatalf("received: %+v", got)
	}
	return anaP, biaP, got[0].ID
}

// buy calls the shop's API as the builder does while choosing for someone.
func (e giftEnv) buy(p person, choosing, method, path, body string, headers ...string) (int, string) {
	e.t.Helper()
	r := newRequest(method, path, body, headers...)
	if choosing != "" {
		r.Header.Set("X-Choosing-For", choosing)
	}
	r.AddCookie(p.shop)
	if p.account != nil {
		r.AddCookie(p.account)
	}
	w := serve(e.env, r)
	return w.Code, w.Body.String()
}

func (e giftEnv) menuOf(p person, choosing string) (int, string) {
	e.t.Helper()
	return e.buy(p, choosing, "GET", "/api/v1/public/catalog", "")
}

func withFilling(body, filling string) string {
	return strings.ReplaceAll(body, `"brigadeiro"`, `"`+filling+`"`)
}

func (e giftEnv) order(p person, choosing, key, filling string) (int, string) {
	e.t.Helper()
	c := e.days(p.shop, cakeQuery(oneTier))
	total, ceiling := e.price(p.shop)
	body := withFilling(orderBody(c.Days[0], total, ""), filling)
	body = strings.Replace(body, `"ceilingCents":`+strconv.FormatInt(total*11/10, 10), `"ceilingCents":`+strconv.FormatInt(ceiling, 10), 1)
	return e.buy(p, choosing, "POST", "/api/v1/public/orders", body, "Idempotency-Key", key)
}

var giftRoutes = []struct{ method, path, body string }{
	{"GET", "/api/v1/account/gifts", ""},
	{"PUT", "/api/v1/account/gifts/consents", `{"purpose":"GIFT","granted":true,"notice":"rascunho-1"}`},
	{"POST", "/api/v1/account/gifts/later", ""},
	{"PUT", "/api/v1/account/gifts/tastes", `{"likes":[],"avoids":[]}`},
	{"POST", "/api/v1/account/gifts/invites", `{"label":"x"}`},
	{"DELETE", "/api/v1/account/gifts/invites/00000000-0000-0000-0000-000000000000", ""},
	{"POST", "/api/v1/account/gifts/redeem", `{"token":"x"}`},
	{"DELETE", "/api/v1/account/gifts/grants/00000000-0000-0000-0000-000000000000", ""},
	{"GET", "/api/v1/account/health", ""},
	{"PUT", "/api/v1/account/health", `{"allergens":["amendoim"]}`},
	{"GET", "/api/v1/public/gifts", ""},
}

func TestGiftsOffAreNotThere(t *testing.T) {
	e := newGiftEnv(t, false, false)
	p := e.person(ana, "ana@exemplo.test")
	for _, route := range giftRoutes {
		for name, c := range map[string]*http.Cookie{"nobody": nil, "link": p.link, "password": p.account, "shop owner": e.owner} {
			if w := e.do(route.method, route.path, route.body, c); w.Code != 404 {
				t.Errorf("%s %s as %s: %d %s", route.method, route.path, name, w.Code, w.Body)
			}
		}
	}
	// A choice for someone is refused, never served as if it were an ordinary one.
	for _, who := range []string{"me", "00000000-0000-0000-0000-000000000000"} {
		if code, body := e.menuOf(p, who); code != 409 || !strings.Contains(body, "GIFT_UNAVAILABLE") {
			t.Errorf("catalogue for %s: %d %s", who, code, body)
		}
	}
	if code, _ := e.menuOf(p, ""); code != 200 {
		t.Errorf("ordinary menu: %d", code)
	}
	var n int
	if err := e.admin.QueryRow(context.Background(), `SELECT (SELECT count(*) FROM account_consent) + (SELECT count(*) FROM account_restriction)`).Scan(&n); err != nil || n != 0 {
		t.Errorf("something was collected while off: %d %v", n, err)
	}
	if code, _ := e.order(p, "", "chave-sem-presente-01", "brigadeiro"); code != 201 {
		t.Fatalf("ordinary order: %d", code)
	}
	if w := e.do("GET", "/api/v1/shop/orders", "", e.owner); strings.Contains(w.Body.String(), `"gift"`) {
		t.Errorf("the panel mentions gifts: %s", w.Body)
	}
}

func TestGiftActorsAndRoutes(t *testing.T) {
	e := newGiftEnv(t, true, true)
	anaP, biaP, grant := e.friends()
	caioP := e.person(caio, "caio@exemplo.test")
	inviteID, token := e.invite(anaP)

	for _, route := range giftRoutes {
		for name, c := range map[string]*http.Cookie{"nobody": nil, "shop owner": e.owner, "shop session": anaP.shop} {
			if w := e.do(route.method, route.path, route.body, c); w.Code != 401 {
				t.Errorf("%s %s as %s: %d %s", route.method, route.path, name, w.Code, w.Body)
			}
		}
		if route.method != "GET" {
			if w := e.do(route.method, route.path, route.body, anaP.account, "Sec-Fetch-Site", "cross-site"); w.Code != 403 {
				t.Errorf("%s %s from another site: %d", route.method, route.path, w.Code)
			}
		}
	}

	// Someone else's ids are as if they did not exist.
	e.want("DELETE", "/gifts/invites/"+inviteID, "", caioP.account, 404)
	e.want("DELETE", "/gifts/invites/"+inviteID, "", biaP.account, 404)
	e.want("DELETE", "/gifts/grants/"+grant, "", caioP.account, 404)
	if code, body := e.menuOf(caioP, grant); code != 409 || !strings.Contains(body, "GIFT_UNAVAILABLE") {
		t.Errorf("another account used the permission: %d %s", code, body)
	}
	// The permission is bia's: it does not serve inside another person's link, nor without her account.
	mixed := person{shop: caioP.shop, account: biaP.account}
	if code, _ := e.menuOf(mixed, grant); code != 409 {
		t.Errorf("used inside another link: %d", code)
	}
	if code, _ := e.menuOf(person{shop: biaP.shop}, grant); code != 409 {
		t.Errorf("used without the account: %d", code)
	}
	// Ana herself cannot use what she gave away, and knowing her @ opens nothing.
	e.want("PUT", "/handle", `{"handle":"ana.doces","permanent":true}`, anaP.account, 200)
	for _, who := range []string{grant, "@ana.doces", "ana.doces", anaP.id} {
		p := caioP
		if who == grant {
			p = anaP
		}
		if code, _ := e.menuOf(p, who); code != 409 {
			t.Errorf("choosing for %q: %d", who, code)
		}
	}
	// There is no way to ask about a person by their @.
	if w := e.account("GET", "/gifts?handle=ana.doces", "", caioP.account); strings.Contains(w.Body.String(), "ana.doces") {
		t.Errorf("found by @: %s", w.Body)
	}

	// Allergies stay with their owner: no answer to anyone else mentions them.
	for _, c := range []*http.Cookie{biaP.account, caioP.account} {
		if body := e.want("GET", "/health", "", c, 200); strings.Contains(body, "amendoim") {
			t.Errorf("read another's allergies: %s", body)
		}
		if state := e.want("GET", "/gifts", "", c, 200); strings.Contains(state, "HEALTH") {
			t.Errorf("another's consents: %s", state)
		}
	}
	// Kept encrypted.
	var sealed []byte
	if err := e.admin.QueryRow(context.Background(), `SELECT sealed FROM account_restriction WHERE account_id = $1`, anaP.id).Scan(&sealed); err != nil || strings.Contains(string(sealed), "amendoim") {
		t.Errorf("allergies in clear: %v", err)
	}
	// A session opened by a link, which can be forwarded, neither reads them nor gives access.
	for _, c := range []struct{ method, path, body string }{
		{"GET", "/health", ""}, {"PUT", "/health", `{"allergens":[]}`}, {"POST", "/gifts/invites", `{}`},
		{"PUT", "/gifts/consents", `{"purpose":"GIFT","granted":true,"notice":"rascunho-1"}`},
	} {
		if w := e.account(c.method, c.path, c.body, anaP.link); w.Code != 409 && w.Code != 401 {
			t.Errorf("%s %s by link: %d %s", c.method, c.path, w.Code, w.Body)
		}
	}

	// An invitation serves once, never its author, and every failure answers the same.
	answers := map[string]string{}
	try := func(name, tok string, p person) {
		w := e.account("POST", "/gifts/redeem", `{"token":"`+tok+`"}`, p.account)
		var out struct{ Code, Title string }
		_ = json.Unmarshal(w.Body.Bytes(), &out)
		answers[name] = out.Code + " " + out.Title
		if w.Code != 404 {
			t.Errorf("redeem %s: %d %s", name, w.Code, w.Body)
		}
	}
	try("own", token, anaP)
	try("unknown", "nada", caioP)
	e.want("DELETE", "/gifts/invites/"+inviteID, "", anaP.account, 204)
	try("cancelled first", token, caioP)
	revoked, second := e.invite(anaP)
	e.want("DELETE", "/gifts/invites/"+revoked, "", anaP.account, 204)
	try("revoked", second, caioP)
	_, third := e.invite(anaP)
	e.want("POST", "/gifts/redeem", `{"token":"`+third+`"}`, caioP.account, 204)
	try("used", third, biaP)
	for name, a := range answers {
		if a != answers["unknown"] {
			t.Errorf("%s answers %q, unknown %q", name, a, answers["unknown"])
		}
	}
	for range 10 {
		e.account("POST", "/gifts/redeem", `{"token":"chute"}`, caioP.account)
	}
	e.want("POST", "/gifts/redeem", `{"token":"chute"}`, caioP.account, 429)
}

func TestConsentIsByPurposeAndCanBeTakenBack(t *testing.T) {
	e := newGiftEnv(t, true, true)
	p := e.person(ana, "ana@exemplo.test")
	if s := e.state(p); len(s.Consents) != 0 || s.Later || len(s.Given) != 0 {
		t.Fatalf("something comes already chosen: %+v", s)
	}
	e.want("PUT", "/health", `{"allergens":["ovos"]}`, p.account, 409) // no consent
	e.want("PUT", "/gifts/tastes", `{"likes":["chocolate"]}`, p.account, 409)
	e.want("POST", "/gifts/invites", `{}`, p.account, 409)
	e.want("PUT", "/gifts/consents", `{"purpose":"HEALTH_GIFT","granted":true,"notice":"rascunho-1"}`, p.account, 409)
	e.want("PUT", "/gifts/consents", `{"purpose":"GIFT","granted":true,"notice":"outro texto"}`, p.account, 409)
	e.want("PUT", "/gifts/consents", `{"purpose":"MARKETING","granted":true,"notice":"rascunho-1"}`, p.account, 404)
	e.want("POST", "/gifts/later", "", p.account, 204)
	if s := e.state(p); !s.Later || len(s.Consents) != 0 {
		t.Errorf("not now: %+v", s)
	}
	e.consent(p, "GIFT", true)
	if s := e.state(p); !slices.Equal(s.Consents, []string{"GIFT"}) {
		t.Errorf("one consent is one purpose: %v", s.Consents)
	}
	e.consent(p, "GIFT_TASTES", true)
	e.consent(p, "HEALTH_SELF", true)
	e.consent(p, "HEALTH_GIFT", true)
	e.want("PUT", "/gifts/tastes", `{"likes":["chocolate"],"avoids":["chocolate"]}`, p.account, 422)
	e.want("PUT", "/gifts/tastes", `{"likes":["texto livre"]}`, p.account, 422)
	e.want("PUT", "/health", `{"allergens":["kiwi"]}`, p.account, 422)
	e.want("PUT", "/gifts/tastes", `{"likes":["chocolate"]}`, p.account, 204)
	e.want("PUT", "/health", `{"allergens":["ovos"],"other":true}`, p.account, 204)
	_, token := e.invite(p)

	count := func(table string) (n int) {
		if err := e.admin.QueryRow(context.Background(), `SELECT count(*) FROM `+table).Scan(&n); err != nil {
			t.Fatal(err)
		}
		return n
	}
	// Taking back the presents ends them, keeps the person's own care.
	other := e.person(bia, "bia@exemplo.test")
	e.consent(p, "GIFT", false)
	e.want("POST", "/gifts/redeem", `{"token":"`+token+`"}`, other.account, 404)
	if s := e.state(p); !slices.Equal(s.Consents, []string{"HEALTH_SELF"}) || len(s.Likes) != 0 || len(s.Invites) != 0 {
		t.Errorf("after revoking presents: %+v", s)
	}
	if count("account_taste") != 0 || count("account_restriction") != 1 {
		t.Error("tastes stayed or own allergies went")
	}
	// Taking back health deletes it, by any session.
	if w := e.account("PUT", "/gifts/consents", `{"purpose":"HEALTH_SELF","granted":false}`, p.account); w.Code != 204 {
		t.Fatalf("revoke: %d %s", w.Code, w.Body)
	}
	if count("account_restriction") != 0 || len(e.state(p).Consents) != 0 {
		t.Error("allergies stayed")
	}
	// The proof of what was consented, and when it ended, stays without content.
	if count("account_consent") != 4 || count("account_consent WHERE revoked_at IS NULL OR notice_version <> 'rascunho-1'") != 0 {
		t.Error("proof of consent")
	}
	// Leaving the account takes everything.
	e.consent(p, "GIFT", true)
	_, again := e.invite(p)
	e.want("POST", "/gifts/redeem", `{"token":"`+again+`"}`, other.account, 204)
	e.invite(p)
	e.consent(p, "HEALTH_SELF", true)
	e.want("PUT", "/health", `{"allergens":["ovos"]}`, p.account, 204)
	e.want("DELETE", "", `{"currentPassword":"`+password+`"}`, p.account, 204)
	for _, table := range []string{"account_consent", "account_taste", "account_restriction", "gift_invite", "gift_grant"} {
		if n := count(table); n != 0 {
			t.Errorf("%s keeps %d rows of a deleted account", table, n)
		}
	}
}

func TestOneEngineFromMenuToConfirmation(t *testing.T) {
	e := newGiftEnv(t, true, true)
	anaP, biaP, grant := e.friends()

	_, full := e.menuOf(biaP, "")
	code, shaped := e.menuOf(biaP, grant)
	if code != 200 || !strings.Contains(full, `"ninho"`) || strings.Contains(shaped, `"ninho"`) || !strings.Contains(shaped, `"brigadeiro"`) {
		t.Fatalf("menu: %d %s", code, shaped)
	}
	for _, word := range []string{"amendoim", "alerg\u00eda", "safe", "segur", anaP.id} {
		if strings.Contains(shaped, word) {
			t.Errorf("the menu for someone says %q", word)
		}
	}
	// Price, dates and order refuse the same, in one neutral sentence that names no option.
	ninho := withFilling(cakeQuery(oneTier), "ninho")
	for _, path := range []string{"/api/v1/public/price-preview", "/api/v1/public/availability", "/api/v1/public/orders"} {
		body := ninho
		if path == "/api/v1/public/orders" {
			total, _ := e.price(biaP.shop)
			body = withFilling(orderBody(e.days(biaP.shop, cakeQuery(oneTier)).Days[0], total, ""), "ninho")
		}
		code, got := e.buy(biaP, grant, "POST", path, body, "Idempotency-Key", "chave-recusada-00001")
		if code != 422 || !strings.Contains(got, "GIFT_NO_OPTION") || strings.Contains(got, "ninho") || strings.Contains(got, "recheio") {
			t.Errorf("%s: %d %s", path, code, got)
		}
		if code, _ := e.buy(biaP, grant, "POST", path, cakeQuery(oneTier), "Idempotency-Key", "chave-aceita-000001"); path != "/api/v1/public/orders" && code != 200 {
			t.Errorf("%s with what is offered: %d", path, code)
		}
	}
	// What is ready-made is not judged, so none of it is offered.
	if code, body := e.buy(biaP, grant, "GET", "/api/v1/public/ready", ""); code != 200 || !strings.Contains(body, `"items":[]`) {
		t.Errorf("ready: %d %s", code, body)
	}
	if code, _ := e.buy(biaP, grant, "POST", "/api/v1/public/ready/orders", `{}`); code != 409 {
		t.Errorf("reserve: %d", code)
	}

	code, body := e.order(biaP, grant, "chave-do-presente-001", "brigadeiro")
	if code != 201 {
		t.Fatalf("order: %d %s", code, body)
	}
	if strings.Contains(body, "amendoim") || strings.Contains(body, anaP.id) {
		t.Errorf("the buyer's answer: %s", body)
	}
	// The same body and key without the choice is another order.
	if code, got := e.order(biaP, "", "chave-do-presente-001", "brigadeiro"); code != 409 || !strings.Contains(got, "IDEMPOTENCY_KEY_REUSED") {
		t.Errorf("replayed as an ordinary order: %d %s", code, got)
	}

	// The shop learns it is a present, nothing of the person, and has to check it.
	list := e.do("GET", "/api/v1/shop/orders", "", e.owner).Body.String()
	var orders struct {
		Orders []struct {
			ID   string
			Gift bool
		}
	}
	if json.Unmarshal([]byte(list), &orders) != nil || len(orders.Orders) != 1 || !orders.Orders[0].Gift {
		t.Fatalf("panel: %s", list)
	}
	if strings.Contains(list, grant) || strings.Contains(list, ana) {
		t.Errorf("the shop learns for whom: %s", list)
	}
	decide := func(body string) (int, string) {
		w := e.do("POST", "/api/v1/shop/orders/"+orders.Orders[0].ID+"/decision", body, e.owner)
		return w.Code, w.Body.String()
	}
	if code, got := decide(`{"action":"confirm","agreed":true}`); code != 409 || !strings.Contains(got, "GIFT_CHECK") {
		t.Errorf("confirmed without the check: %d %s", code, got)
	}
	// The recipe changes before the answer: it can no longer be accepted, and no reason is given.
	live := e.catalog("GET", "", nil, e.owner, 200)
	publish := func(peanut ...string) {
		v := e.catalog("PUT", "", map[string]any{"revision": live.Draft.Revision, "document": giftMenu(t, peanut...)}, e.owner, 200)
		e.catalog("POST", "/publish", map[string]any{"revision": v.Draft.Revision}, e.owner, 200)
		live = e.catalog("GET", "", nil, e.owner, 200)
	}
	publish("ninho", "brigadeiro")
	if code, got := decide(`{"action":"confirm","agreed":true,"giftChecked":true}`); code != 409 || !strings.Contains(got, "GIFT_STALE") || strings.Contains(got, "amendoim") {
		t.Errorf("confirmed over a new risk: %d %s", code, got)
	}
	publish("ninho")

	// Revoked: nothing more is served and the waiting present cannot be accepted.
	e.want("DELETE", "/gifts/grants/"+grant, "", anaP.account, 204)
	for _, path := range []string{"/api/v1/public/price-preview", "/api/v1/public/availability", "/api/v1/public/orders"} {
		if code, got := e.buy(biaP, grant, "POST", path, cakeQuery(oneTier), "Idempotency-Key", "chave-revogada-00001"); code != 409 || !strings.Contains(got, "GIFT_UNAVAILABLE") {
			t.Errorf("%s after revocation: %d %s", path, code, got)
		}
	}
	if code, _ := e.menuOf(biaP, grant); code != 409 {
		t.Errorf("menu after revocation: %d", code)
	}
	if code, got := decide(`{"action":"confirm","agreed":true,"giftChecked":true}`); code != 409 || !strings.Contains(got, "GIFT_STALE") {
		t.Errorf("confirmed after revocation: %d %s", code, got)
	}
	// A new permission is a new choice: the old order stays refused; refusing it is always possible.
	if code, _ := decide(`{"action":"refuse"}`); code != 200 {
		t.Errorf("refuse: %d", code)
	}
}

func TestPresentAcceptedWithTheCheck(t *testing.T) {
	e := newGiftEnv(t, true, true)
	_, biaP, grant := e.friends()
	if code, body := e.order(biaP, grant, "chave-do-presente-002", "brigadeiro"); code != 201 {
		t.Fatalf("order: %d %s", code, body)
	}
	var id string
	if err := e.admin.QueryRow(context.Background(), `SELECT order_id::text FROM order_gift`).Scan(&id); err != nil {
		t.Fatal(err)
	}
	// Another shop can neither see nor decide it.
	other := e.login("b@exemplo.test")
	if w := e.do("POST", "/api/v1/shop/orders/"+id+"/decision", `{"action":"confirm","giftChecked":true}`, other); w.Code != 404 {
		t.Errorf("another shop: %d %s", w.Code, w.Body)
	}
	if w := e.do("POST", "/api/v1/shop/orders/"+id+"/decision", `{"action":"confirm","agreed":true,"giftChecked":true}`, e.owner); w.Code != 200 {
		t.Fatalf("confirm: %d %s", w.Code, w.Body)
	}
	var checked bool
	if err := e.admin.QueryRow(context.Background(), `SELECT checked_at IS NOT NULL AND checked_by IS NOT NULL FROM order_gift`).Scan(&checked); err != nil || !checked {
		t.Errorf("who checked: %v %v", checked, err)
	}
	// Retention: once the order's personal data goes, so does the tie to whom it was for.
	if err := retention.Sweep(context.Background(), e.pool, e.store, slog.New(slog.DiscardHandler), time.Now().Add(200*24*time.Hour)); err != nil {
		t.Fatal(err)
	}
	var tied, permissions int
	if err := e.admin.QueryRow(context.Background(), `SELECT (SELECT count(*) FROM order_gift WHERE grant_id IS NOT NULL), (SELECT count(*) FROM gift_grant)`).
		Scan(&tied, &permissions); err != nil || tied != 0 || permissions != 1 { // the permission has no limit: it stays
		t.Errorf("after retention: %d tied, %d permissions, %v", tied, permissions, err)
	}
}

func TestPermissionsLastAndTheSwitchIsImmediate(t *testing.T) {
	e := newGiftEnv(t, true, true)
	anaP, biaP, grant := e.friends()
	switchOff := func(feature string, off bool) {
		e.exec(`INSERT INTO platform_switch (feature, off) VALUES ($1, $2) ON CONFLICT (feature) DO UPDATE SET off = excluded.off`, feature, off)
	}
	// Health off: with something declared the present is not served, rather than served unjudged.
	switchOff("health", true)
	if code, got := e.menuOf(biaP, grant); code != 409 || !strings.Contains(got, "GIFT_UNAVAILABLE") {
		t.Errorf("health off: %d %s", code, got)
	}
	e.want("GET", "/health", "", anaP.account, 404)
	if s := e.state(anaP); s.Health || slices.Contains(s.Consents, "HEALTH_GIFT") || len(s.Allergens) != 0 {
		t.Errorf("health off still shows: %+v", s)
	}
	switchOff("health", false)
	switchOff("gifts", true)
	e.want("GET", "/gifts", "", anaP.account, 200) // health is still on, and only that is shown
	e.want("POST", "/gifts/invites", `{}`, anaP.account, 404)
	if code, _ := e.menuOf(biaP, grant); code != 409 {
		t.Errorf("gifts off: %d", code)
	}
	if code, _ := e.menuOf(biaP, ""); code != 200 {
		t.Errorf("ordinary buying stopped: %d", code)
	}
	switchOff("gifts", false)
	if code, _ := e.menuOf(biaP, grant); code != 200 {
		t.Errorf("back on: %d", code)
	}
	// There is no time limit: a permission of long ago still holds, until one of the two ends it.
	e.exec(`UPDATE gift_grant SET created_at = now() - interval '2 years'`)
	if code, _ := e.menuOf(biaP, grant); code != 200 {
		t.Errorf("an old permission: %d", code)
	}
	e.want("DELETE", "/gifts/grants/"+grant, "", biaP.account, 204)
	if code, _ := e.menuOf(biaP, grant); code != 409 {
		t.Errorf("cancelled by who presents: %d", code)
	}
	if s := e.state(biaP); len(s.Received) != 0 {
		t.Errorf("cancelled is listed: %+v", s.Received)
	}
}

func TestChoosingForOneself(t *testing.T) {
	e := newGiftEnv(t, false, true)
	p := e.person(ana, "ana@exemplo.test")
	if code, _ := e.menuOf(p, "me"); code != 409 {
		t.Error("nothing declared: there is nothing to judge with")
	}
	e.consent(p, "HEALTH_SELF", true)
	e.want("PUT", "/health", `{"allergens":["amendoim"]}`, p.account, 204)
	if code, got := e.menuOf(p, "me"); code != 200 || strings.Contains(got, `"ninho"`) {
		t.Errorf("own menu: %d %s", code, got)
	}
	// By the link, which can be forwarded, the choice is not offered.
	if code, _ := e.menuOf(person{shop: p.shop, account: p.link}, "me"); code != 409 {
		t.Error("by link")
	}
	if code, body := e.order(p, "me", "chave-para-mim-00001", "brigadeiro"); code != 201 {
		t.Fatalf("order: %d %s", code, body)
	}
	if list := e.do("GET", "/api/v1/shop/orders", "", e.owner).Body.String(); strings.Contains(list, `"gift"`) {
		t.Errorf("the shop learns something of the person: %s", list)
	}
	// An allergy outside the list: nothing is compatible.
	e.want("PUT", "/health", `{"other":true}`, p.account, 204)
	if code, got := e.menuOf(p, "me"); code != 200 || strings.Contains(got, `"brigadeiro"`) {
		t.Errorf("unknown allergy: %d %s", code, got)
	}
}

func newRequest(method, path, body string, headers ...string) *http.Request {
	r := httptest.NewRequest(method, path, strings.NewReader(body))
	if body != "" {
		r.Header.Set("Content-Type", "application/json")
	}
	for i := 0; i+1 < len(headers); i += 2 {
		r.Header.Set(headers[i], headers[i+1])
	}
	return r
}

func serve(e *env, r *http.Request) *httptest.ResponseRecorder {
	w := httptest.NewRecorder()
	e.handler.ServeHTTP(w, r)
	return w
}
