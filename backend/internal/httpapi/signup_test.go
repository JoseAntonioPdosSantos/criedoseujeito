package httpapi_test

import (
	"context"
	"criedoseujeito/api/internal/mailer"
	"encoding/json"
	"errors"
	"net/http"
	"net/http/httptest"
	"os"
	"regexp"
	"strings"
	"testing"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/identity"
)

func signupBody(shop, email string) string {
	return `{"shopName":"` + shop + `","ownerName":"Ana Souza","kind":"PF","phone":"(67) 99999-0000","email":"` + email + `","password":"` + password + `","acceptTerms":true}`
}

func TestASignupOpensAShopAndSignsTheOwnerIn(t *testing.T) {
	e := setup(t)
	w := e.signup(signupBody("Doces da Ana", "ana@exemplo.test"))
	if w.Code != http.StatusCreated {
		t.Fatalf("signup: %d %s", w.Code, w.Body)
	}
	var out struct{ Slug, Next string }
	if err := json.Unmarshal(w.Body.Bytes(), &out); err != nil || out.Slug != "doces-da-ana" || out.Next != "/painel/comecar" {
		t.Fatalf("answer: %+v %v", out, err)
	}
	c := w.Result().Cookies()[0]
	if !c.HttpOnly || !c.Secure || !strings.HasPrefix(c.Name, "__Host-") {
		t.Errorf("weak session cookie: %+v", c)
	}
	s := e.settings(c)
	if s.Slug != "doces-da-ana" || s.DisplayName != "Doces da Ana" || s.Status != "ATIVA" {
		t.Fatalf("the new shop: %+v", s)
	}
	var source, owner string
	if err := e.admin.QueryRow(context.Background(), `SELECT signup_source, owner_name FROM tenant WHERE slug = 'doces-da-ana'`).Scan(&source, &owner); err != nil || source != "SELF" || owner != "Ana Souza" {
		t.Fatalf("origin: %q %q %v", source, owner, err)
	}
	// The new owner sees none of the other shops' things, and they do not see hers.
	if got := e.settings(e.login("a@exemplo.test")); got.Slug != "loja-a" {
		t.Fatalf("shop A: %+v", got)
	}
	// It starts the guide with nothing done.
	var on struct {
		Slug                                                          string
		Profile, Products, Ready, Published, Schedule, Link, Whatsapp bool
		ProblemCount                                                  int
	}
	g := e.do("GET", "/api/v1/shop/onboarding", "", c)
	if g.Code != http.StatusOK || json.Unmarshal(g.Body.Bytes(), &on) != nil {
		t.Fatalf("onboarding: %d %s", g.Code, g.Body)
	}
	if on.Slug != "doces-da-ana" || on.Profile || on.Products || on.Ready || on.Published || on.Schedule || on.Link || on.Whatsapp || on.ProblemCount == 0 {
		t.Fatalf("a new shop has nothing done: %+v", on)
	}
}

func TestSignupNeverReusesAnAccountOrAnAddress(t *testing.T) {
	e := setup(t)
	// An email that has an account is refused, and the existing password stays.
	w := e.signup(signupBody("Outra loja", "a@exemplo.test"))
	if w.Code != http.StatusConflict {
		t.Fatalf("existing email: %d %s", w.Code, w.Body)
	}
	e.login("a@exemplo.test")
	// The same name twice gets another address; the first one is not touched.
	for i, want := range []string{"doces-da-ana", "doces-da-ana-2"} {
		w := e.signup(signupBody("Doces da Ana", "ana"+string(rune('1'+i))+"@exemplo.test"))
		var out struct{ Slug string }
		if w.Code != http.StatusCreated || json.Unmarshal(w.Body.Bytes(), &out) != nil || out.Slug != want {
			t.Fatalf("signup %d: %d %s", i, w.Code, w.Body)
		}
	}
	// An address the platform uses is never given to a shop.
	w = e.signup(signupBody("Painel", "p@exemplo.test"))
	var out struct{ Slug string }
	if w.Code != http.StatusCreated || json.Unmarshal(w.Body.Bytes(), &out) != nil || out.Slug == "painel" {
		t.Fatalf("reserved name: %d %s", w.Code, w.Body)
	}
}

func TestSignupAsksForWhatIsNeeded(t *testing.T) {
	e := setup(t)
	for name, body := range map[string]string{
		"no terms":       `{"shopName":"Loja","email":"x@exemplo.test","password":"` + password + `"}`,
		"short password": `{"shopName":"Loja","email":"x@exemplo.test","password":"curta","acceptTerms":true}`,
		"bad email":      `{"shopName":"Loja","email":"sem-arroba","password":"` + password + `","acceptTerms":true}`,
		"no name":        `{"shopName":" ","email":"x@exemplo.test","password":"` + password + `","acceptTerms":true}`,
		"only symbols":   `{"shopName":"!!!","email":"x@exemplo.test","password":"` + password + `","acceptTerms":true}`,
	} {
		if w := e.do("POST", "/api/v1/public/signup", body, nil); w.Code != http.StatusBadRequest {
			t.Errorf("%s: %d %s", name, w.Code, w.Body)
		}
	}
	// A tenant id sent by the browser has nowhere to go.
	w := e.signup(`{"shopName":"Loja X","ownerName":"Ana Souza","kind":"PF","phone":"(67) 99999-0000","email":"x@exemplo.test","password":"` + password + `","acceptTerms":true,"tenantId":"` + e.ids["a"] + `","status":"ATIVA"}`)
	if w.Code != http.StatusCreated {
		t.Fatalf("signup: %d %s", w.Code, w.Body)
	}
	if got := e.settings(w.Result().Cookies()[0]); got.Slug != "loja-x" {
		t.Fatalf("it must open its own shop: %+v", got)
	}
}

func TestSignupIsLimited(t *testing.T) {
	e := setup(t)
	var last int
	for i := 0; i < 12; i++ {
		last = e.do("POST", "/api/v1/public/signup", `{"shopName":"x","email":"nao","password":"x","acceptTerms":false}`, nil).Code
	}
	if last != http.StatusTooManyRequests {
		t.Fatalf("after 10 tries from one address: %d", last)
	}
}

func adminCookie(t *testing.T, e *env, email string) *http.Cookie {
	t.Helper()
	w := e.do("POST", "/api/v1/admin/auth/login", `{"email":"`+email+`","password":"`+password+`"}`, nil)
	if w.Code != http.StatusOK {
		t.Fatalf("admin login: %d %s", w.Code, w.Body)
	}
	c := w.Result().Cookies()[0]
	if !c.HttpOnly || !c.Secure || c.SameSite != http.SameSiteStrictMode || !strings.HasPrefix(c.Name, "__Host-") {
		t.Errorf("weak admin cookie: %+v", c)
	}
	return c
}

func TestOnlyAPlatformAdminOpensTheAdminArea(t *testing.T) {
	e := setup(t)
	hash, _ := identity.HashPassword(password)
	e.exec(`INSERT INTO app_user (email, password_hash) VALUES ('chefe@exemplo.test', $1)`, hash)
	e.exec(`INSERT INTO platform_admin (user_id) SELECT id FROM app_user WHERE email = 'chefe@exemplo.test'`)

	// A shop owner is not an admin, and a shop's session does not open it.
	if w := e.do("POST", "/api/v1/admin/auth/login", `{"email":"a@exemplo.test","password":"`+password+`"}`, nil); w.Code != http.StatusUnauthorized {
		t.Fatalf("an owner is not an admin: %d", w.Code)
	}
	shop := e.login("a@exemplo.test")
	if w := e.do("GET", "/api/v1/admin/shops", "", shop); w.Code != http.StatusUnauthorized {
		t.Fatalf("a shop session in the admin area: %d", w.Code)
	}
	if w := e.do("GET", "/api/v1/admin/shops", "", nil); w.Code != http.StatusUnauthorized {
		t.Fatalf("no session: %d", w.Code)
	}
	// An admin has no shop: the panel's login does not take them.
	if w := e.do("POST", "/api/v1/shop/auth/login", `{"email":"chefe@exemplo.test","password":"`+password+`"}`, nil); w.Code != http.StatusUnauthorized {
		t.Fatalf("an admin without a shop in the panel: %d", w.Code)
	}

	c := adminCookie(t, e, "chefe@exemplo.test")
	var list struct {
		Shops  []struct{ Slug, OwnerEmail, Status, Source string }
		Counts map[string]int
		More   bool
	}
	w := e.do("GET", "/api/v1/admin/shops", "", c)
	if w.Code != http.StatusOK || json.Unmarshal(w.Body.Bytes(), &list) != nil || len(list.Shops) != 2 || list.Counts["ATIVA"] != 2 {
		t.Fatalf("list: %d %s", w.Code, w.Body)
	}
	// Search by name, address or owner's email; a % is just a character.
	w = e.do("GET", "/api/v1/admin/shops?q=loja-b", "", c)
	if json.Unmarshal(w.Body.Bytes(), &list) != nil || len(list.Shops) != 1 || list.Shops[0].OwnerEmail != "b@exemplo.test" {
		t.Fatalf("search: %s", w.Body)
	}
	w = e.do("GET", "/api/v1/admin/shops?q=%25", "", c)
	if json.Unmarshal(w.Body.Bytes(), &list) != nil || len(list.Shops) != 0 {
		t.Fatalf("a percent sign is not a wildcard: %s", w.Body)
	}

	// Creating a shop inside the platform shows the first password once.
	w = e.do("POST", "/api/v1/admin/shops", `{"shopName":"Bolos da Bia","ownerName":"Bia","email":"bia@exemplo.test"}`, c)
	var made struct{ Slug, Email, Password string }
	if w.Code != http.StatusCreated || json.Unmarshal(w.Body.Bytes(), &made) != nil || made.Slug != "bolos-da-bia" || len(made.Password) < 10 {
		t.Fatalf("create: %d %s", w.Code, w.Body)
	}
	w = e.do("POST", "/api/v1/shop/auth/login", `{"email":"bia@exemplo.test","password":"`+made.Password+`"}`, nil)
	if w.Code != http.StatusOK {
		t.Fatalf("the owner enters with it: %d %s", w.Code, w.Body)
	}
	var source string
	if err := e.admin.QueryRow(context.Background(), `SELECT signup_source FROM tenant WHERE slug = 'bolos-da-bia'`).Scan(&source); err != nil || source != "ADMIN" {
		t.Fatalf("origin: %q %v", source, err)
	}

	// Suspending closes the panel at once; reactivating reopens it.
	sess := w.Result().Cookies()[0]
	var id string
	e.admin.QueryRow(context.Background(), `SELECT id FROM tenant WHERE slug = 'bolos-da-bia'`).Scan(&id)
	if w := e.do("POST", "/api/v1/admin/shops/"+id+"/status", `{"status":"SUSPENSA"}`, c); w.Code != http.StatusNoContent {
		t.Fatalf("suspend: %d %s", w.Code, w.Body)
	}
	if w := e.do("GET", "/api/v1/shop/settings", "", sess); w.Code != http.StatusUnauthorized {
		t.Fatalf("a suspended shop keeps its session: %d", w.Code)
	}
	if w := e.do("POST", "/api/v1/shop/auth/login", `{"email":"bia@exemplo.test","password":"`+made.Password+`"}`, nil); w.Code != http.StatusUnauthorized {
		t.Fatalf("a suspended shop logs in: %d", w.Code)
	}
	if w := e.do("POST", "/api/v1/admin/shops/"+id+"/status", `{"status":"ATIVA"}`, c); w.Code != http.StatusNoContent {
		t.Fatalf("reactivate: %d", w.Code)
	}
	if w := e.do("POST", "/api/v1/shop/auth/login", `{"email":"bia@exemplo.test","password":"`+made.Password+`"}`, nil); w.Code != http.StatusOK {
		t.Fatalf("reactivated shop: %d", w.Code)
	}
	for _, bad := range []string{`{"status":"ENCERRADA"}`, `{"status":""}`} {
		if w := e.do("POST", "/api/v1/admin/shops/"+id+"/status", bad, c); w.Code != http.StatusBadRequest {
			t.Errorf("status %s: %d", bad, w.Code)
		}
	}
	if w := e.do("POST", "/api/v1/admin/shops/nao-e-id/status", `{"status":"ATIVA"}`, c); w.Code != http.StatusNotFound {
		t.Errorf("unknown shop: %d", w.Code)
	}
}

func TestTheAppRoleCannotCreateShopsByItself(t *testing.T) {
	e := setup(t)
	// Only the function does it: a plain insert from the API role is refused.
	_, err := e.pool.Exec(context.Background(), `INSERT INTO tenant (slug, display_name) VALUES ('invasora', 'Invasora')`)
	if err == nil {
		t.Fatal("the API role must not insert shops directly")
	}
	if _, err := e.pool.Exec(context.Background(), `UPDATE tenant SET status = 'SUSPENSA' WHERE slug = 'loja-a'`); err == nil {
		t.Fatal("the API role must not change a shop's status directly")
	}
	// The same goes for what the platform writes: subscriptions, payments, models, defaults.
	for _, q := range []string{
		`UPDATE subscription SET state = 'PAGA'`,
		`INSERT INTO payment (tenant_id, amount_cents, months, paid_until) SELECT id, 1, 1, now() FROM tenant`,
		`INSERT INTO plan (code) VALUES ('invasor')`,
		`UPDATE platform_default SET version = version + 1`,
		`UPDATE product_template SET active = false`,
		`INSERT INTO shop_daily (tenant_id, day) SELECT id, now() FROM tenant`,
	} {
		if _, err := e.pool.Exec(context.Background(), q); err == nil {
			t.Errorf("the API role wrote on its own: %s", q)
		}
	}
	// Only the platform role (taken by the platform's own code) does.
	if err := db.PlatformTx(context.Background(), e.pool, func(tx pgx.Tx) error {
		_, err := tx.Exec(context.Background(), `UPDATE platform_default SET version = version`)
		return err
	}); err != nil {
		t.Errorf("the platform role could not write: %v", err)
	}
}

func TestSignupRefusesWeakPasswords(t *testing.T) {
	e := setup(t)
	for _, weak := range []string{"123456", "senha123", "1234567890", "aaaaaaaaaaaa"} {
		body := `{"shopName":"Doces Fracos","ownerName":"Ana Souza","kind":"PF","phone":"(67) 99999-0000","email":"fraca@exemplo.test","password":"` + weak + `","acceptTerms":true}`
		if w := e.do("POST", "/api/v1/public/signup", body, nil); w.Code != http.StatusBadRequest {
			t.Errorf("signup with %q: %d %s", weak, w.Code, w.Body)
		}
	}
}

// mailedCode is the code in the last message sent to an address.
func (e *env) mailedCode(email string) string {
	e.t.Helper()
	raw, err := os.ReadFile(mailer.Path(e.mail, email))
	if err != nil {
		e.t.Fatal(err)
	}
	return regexp.MustCompile(`é (\d{6})`).FindStringSubmatch(string(raw))[1]
}

// signup does both steps of the public page: the request and the code that came by e-mail. It answers with the
// first refusal, or with the answer that opened the shop.
func (e *env) signup(body string) *httptest.ResponseRecorder {
	e.t.Helper()
	w := e.do("POST", "/api/v1/public/signup", body, nil)
	if w.Code != http.StatusAccepted {
		return w
	}
	var in struct{ Password string }
	var out struct{ Email string }
	if err := errors.Join(json.Unmarshal([]byte(body), &in), json.Unmarshal(w.Body.Bytes(), &out)); err != nil {
		e.t.Fatal(err)
	}
	return e.do("POST", "/api/v1/public/signup/confirm",
		`{"email":"`+out.Email+`","password":"`+in.Password+`","code":"`+e.mailedCode(out.Email)+`"}`, nil)
}

func TestNoShopWithoutTheCodeSentToTheEmail(t *testing.T) {
	t.Setenv("MC_SIGNUP_CONFIRM_EMAIL", "on")
	e := setup(t)
	const email = "ana@exemplo.test"
	if w := e.do("POST", "/api/v1/public/signup", signupBody("Doces da Ana", email), nil); w.Code != http.StatusAccepted || len(w.Result().Cookies()) != 0 {
		t.Fatalf("request: %d %s", w.Code, w.Body)
	}
	shops := func() int {
		return e.count(`SELECT count(*) FROM app_user WHERE email = 'ana@exemplo.test'`)
	}
	confirm := func(pass, code string) int {
		return e.do("POST", "/api/v1/public/signup/confirm", `{"email":"`+email+`","password":"`+pass+`","code":"`+code+`"}`, nil).Code
	}
	code := e.mailedCode(email)
	wrong := "000000"
	if code == wrong {
		wrong = "000001"
	}
	if got := confirm(password, wrong); got != http.StatusBadRequest || shops() != 0 {
		t.Errorf("wrong code: %d", got)
	}
	// The code with another password is someone else's request.
	if got := confirm("outra-senha-qualquer", code); got != http.StatusBadRequest || shops() != 0 {
		t.Errorf("another password: %d", got)
	}
	if w := e.do("POST", "/api/v1/public/signup", signupBody("Doces da Ana", email), nil); w.Code != http.StatusTooManyRequests {
		t.Errorf("a second code at once: %d", w.Code)
	}
	// After too many wrong tries not even the right code serves.
	for range 3 {
		confirm(password, wrong)
	}
	if got := confirm(password, code); got != http.StatusBadRequest || shops() != 0 {
		t.Errorf("after five wrong tries: %d", got)
	}
	// A new code, then an expired one.
	e.exec(`DELETE FROM signup_pending`)
	e.do("POST", "/api/v1/public/signup", signupBody("Doces da Ana", email), nil)
	e.exec(`UPDATE signup_pending SET expires_at = now() - interval '1 second'`)
	if got := confirm(password, e.mailedCode(email)); got != http.StatusBadRequest || shops() != 0 {
		t.Errorf("expired code: %d", got)
	}
}

// With the confirmation on, the whole way through: the code of the e-mail opens the shop.
func TestTheCodeOfTheEmailOpensTheShop(t *testing.T) {
	t.Setenv("MC_SIGNUP_CONFIRM_EMAIL", "on")
	e := setup(t)
	w := e.signup(signupBody("Doces da Ana", "ana@exemplo.test"))
	if w.Code != http.StatusCreated || len(w.Result().Cookies()) == 0 {
		t.Fatalf("confirm: %d %s", w.Code, w.Body)
	}
}
