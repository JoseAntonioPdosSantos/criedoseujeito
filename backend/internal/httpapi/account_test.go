package httpapi_test

import (
	"bytes"
	"encoding/json"
	"fmt"
	"image"
	"image/color"
	"image/png"
	"net/http"
	"net/http/httptest"
	"regexp"
	"strings"
	"testing"
)

const (
	accountCookie  = "__Host-mc_account"
	customerCookie = "__Host-mc_customer"
)

func cookieNamed(cookies []*http.Cookie, name string) *http.Cookie {
	for _, c := range cookies {
		if c.Name == name && c.MaxAge >= 0 && c.Value != "" {
			return c
		}
	}
	return nil
}

// account calls the account API with the session cookie (or none).
func (e *env) account(method, path, body string, c *http.Cookie) *httptest.ResponseRecorder {
	return e.do(method, "/api/v1/account"+path, body, c)
}

func (e *env) shopsOf(c *http.Cookie) []string {
	e.t.Helper()
	w := e.account("GET", "/shops", "", c)
	var out struct{ Shops []struct{ Slug string } }
	if w.Code != 200 || json.Unmarshal(w.Body.Bytes(), &out) != nil {
		e.t.Fatalf("shops: %d %s", w.Code, w.Body)
	}
	slugs := []string{}
	for _, s := range out.Shops {
		slugs = append(slugs, s.Slug)
	}
	return slugs
}

// enter opens a link and returns the account session it gave, if any.
func (e *env) enter(token string) (account, customer *http.Cookie) {
	e.t.Helper()
	code, body, cookies := e.open(token)
	if code != http.StatusOK {
		e.t.Fatalf("open: %d %s", code, body)
	}
	return cookieNamed(cookies, accountCookie), cookieNamed(cookies, customerCookie)
}

func TestCustomerAccount(t *testing.T) {
	e := setup(t)
	a := e.login("a@exemplo.test")
	e.publish(a, 1)

	// The link the system sends to the person's phone is also their way in.
	_, token := e.askLink("a", ana)
	acct, customer := e.enter(token)
	if acct == nil || customer == nil || !acct.HttpOnly || !acct.Secure || !strings.HasPrefix(acct.Name, "__Host-") {
		t.Fatalf("cookies: account %+v, customer %+v", acct, customer)
	}
	w := e.account("GET", "/me", "", acct)
	if w.Code != 200 || !strings.Contains(w.Body.String(), `"hasPassword":false`) || !strings.Contains(w.Body.String(), "4321") || strings.Contains(w.Body.String(), "+55819876") {
		t.Fatalf("me: %d %s", w.Code, w.Body) // only the end of the number is shown
	}
	if w := e.account("GET", "/me", "", nil); w.Code != http.StatusUnauthorized {
		t.Errorf("no session: %d", w.Code)
	}

	// One person, two shops, one account.
	_, tokenB := e.askLink("b", ana)
	accB, _ := e.enter(tokenB)
	e.confirm(acct)
	if got := e.shopsOf(acct); len(got) != 2 {
		t.Fatalf("shops of the account: %v", got)
	}
	if accB == nil {
		t.Fatal("no account in the second shop")
	}
	// Another person has an account of their own and sees only their shop.
	_, otherToken := e.askLink("a", "+5581911112222")
	other, _ := e.enter(otherToken)
	if got := e.shopsOf(other); len(got) != 1 || got[0] != "loja-a" {
		t.Errorf("another person's shops: %v", got)
	}
	// By a link alone, another address is not even answered about.
	if w := e.account("POST", "/shops/loja-b/open", "", other); w.Code != http.StatusForbidden {
		t.Errorf("another shop before the code: %d %s", w.Code, w.Body)
	}
	e.confirm(other)
	if w := e.account("POST", "/shops/loja-b/open", "", other); w.Code != http.StatusNotFound {
		t.Errorf("a shop where they never ordered: %d %s", w.Code, w.Body)
	}

	// Without e-mail and password there is no entering by the address alone.
	if w := e.account("POST", "/login", `{"email":"ana@exemplo.test","password":"segredo-longo-7"}`, nil); w.Code != http.StatusUnauthorized {
		t.Errorf("login before registering: %d", w.Code)
	}
	e.wa.online = true
	set := func(c *http.Cookie, body string) int { return e.account("PUT", "/credentials", body, c).Code }
	// A session opened by a link proves the phone with a code sent to it.
	withCode := e.withCode
	if code := set(acct, `{"email":"ana@exemplo.test","password":"123"}`); code != http.StatusUnprocessableEntity {
		t.Errorf("short password: %d", code)
	}
	if code := set(acct, `{"email":"nao-e-email","password":"segredo-longo-7"}`); code != http.StatusUnprocessableEntity {
		t.Errorf("bad e-mail: %d", code)
	}
	if code := set(acct, withCode(acct, `{"email":"ana@exemplo.test","password":"segredo-longo-7"}`)); code != http.StatusNoContent {
		t.Fatalf("register: %d", code)
	}
	if code := set(other, withCode(other, `{"email":"ANA@exemplo.test","password":"outra-senha-longa-7"}`)); code != http.StatusConflict {
		t.Errorf("an e-mail of another account: %d", code)
	}

	// Leave, and come back by the address with e-mail and password.
	if w := e.account("POST", "/logout", "", acct); w.Code != http.StatusNoContent {
		t.Fatalf("logout: %d", w.Code)
	}
	if w := e.account("GET", "/me", "", acct); w.Code != http.StatusUnauthorized {
		t.Errorf("after logout: %d", w.Code)
	}
	if w := e.account("POST", "/login", `{"email":"ana@exemplo.test","password":"errada-errada"}`, nil); w.Code != http.StatusUnauthorized {
		t.Errorf("wrong password: %d", w.Code)
	}
	w = e.account("POST", "/login", `{"email":"Ana@Exemplo.test","password":"segredo-longo-7"}`, nil)
	pass := cookieNamed(w.Result().Cookies(), accountCookie)
	if w.Code != 200 || pass == nil {
		t.Fatalf("login: %d %s", w.Code, w.Body)
	}

	// From the account, into a shop: the shop comes from the account's list.
	w = e.account("POST", "/shops/loja-a/open", "", pass)
	shopSession := cookieNamed(w.Result().Cookies(), customerCookie)
	if w.Code != 200 || shopSession == nil || !strings.Contains(w.Body.String(), "/loja-a/a") {
		t.Fatalf("open the shop: %d %s", w.Code, w.Body)
	}
	if w := e.do("GET", "/api/v1/public/me", "", shopSession); w.Code != 200 || !strings.Contains(w.Body.String(), "Loja A") {
		t.Errorf("the shop session: %d %s", w.Code, w.Body)
	}

	// After a password login, changing it needs the current one.
	if code := set(pass, `{"email":"ana@exemplo.test","password":"nova-senha-longa-7"}`); code != http.StatusForbidden {
		t.Errorf("change without the current password: %d", code)
	}
	if code := set(pass, `{"email":"ana@exemplo.test","password":"nova-senha-longa-7","currentPassword":"segredo-longo-7"}`); code != http.StatusNoContent {
		t.Errorf("change with it: %d", code)
	}
	// A forgotten password is recovered with a new link from the phone, and that
	// ends the other sessions.
	acct2, _ := e.enter(token)
	if code := set(acct2, withCode(acct2, `{"email":"ana@exemplo.test","password":"senha-recuperada-7"}`)); code != http.StatusNoContent {
		t.Fatalf("reset by link: %d", code)
	}
	if w := e.account("GET", "/me", "", pass); w.Code != http.StatusUnauthorized {
		t.Errorf("an old session survived the reset: %d", w.Code)
	}
	if w := e.account("POST", "/login", `{"email":"ana@exemplo.test","password":"nova-senha-longa-7"}`, nil); w.Code != http.StatusUnauthorized {
		t.Errorf("the old password still works: %d", w.Code)
	}

	// The shop revokes the link: the account no longer opens that shop.
	var links struct{ Items []struct{ ID, Phone string } }
	json.Unmarshal(e.do("GET", "/api/v1/shop/links", "", a).Body.Bytes(), &links)
	revoked := false
	for _, l := range links.Items {
		if l.Phone == ana {
			if w := e.do("POST", "/api/v1/shop/links/"+l.ID+"/revoke", "", a); w.Code >= 300 {
				t.Fatalf("revoke: %d", w.Code)
			}
			revoked = true
		}
	}
	if !revoked {
		t.Fatalf("the link to revoke was not listed: %+v", links)
	}
	if w := e.account("POST", "/shops/loja-a/open", "", acct2); w.Code != http.StatusNotFound {
		t.Errorf("a revoked link opened through the account: %d %s", w.Code, w.Body)
	}
}

// A link made by the shop's staff from a typed number proves nothing about who
// holds it, so it opens the shop and never the account.
func TestStaffLinkNeverOpensAnAccount(t *testing.T) {
	e := setup(t)
	a := e.login("a@exemplo.test")
	e.publish(a, 1)
	tokenOf := func(body []byte) string {
		var out struct{ URL string }
		if json.Unmarshal(body, &out) != nil {
			t.Fatalf("link: %s", body)
		}
		_, token, _ := strings.Cut(out.URL, "#")
		return token
	}

	// The staff types a number nobody verified.
	w := e.do("POST", "/api/v1/shop/links", `{"phone":"(81) 95555-0000","name":"Visita"}`, a)
	staff := tokenOf(w.Body.Bytes())
	acct, customer := e.enter(staff)
	if customer == nil || acct != nil {
		t.Fatalf("a typed number opened an account: account %v, customer %v", acct, customer)
	}

	// The owner of that number writes to the shop: a new link, for them alone.
	_, verified := e.askLink("a", "+5581955550000")
	if verified == staff {
		t.Fatal("the staff's token became the verified one")
	}
	if code, _, _ := e.open(staff); code != http.StatusNotFound {
		t.Errorf("the staff's token still works: %d", code)
	}
	if acct, _ := e.enter(verified); acct == nil {
		t.Error("the verified link did not open the account")
	}

	// The staff asking again for a number that is verified must not get its token.
	again := tokenOf(e.do("POST", "/api/v1/shop/links", `{"phone":"(81) 95555-0000","name":"Visita"}`, a).Body.Bytes())
	if again == verified {
		t.Fatal("the staff was given the verified token")
	}
	if code, _, _ := e.open(verified); code != http.StatusNotFound {
		t.Errorf("the verified token survived: %d", code)
	}
	if acct, _ := e.enter(again); acct != nil {
		t.Error("a link the staff holds opened the account")
	}
}

func TestAccountPhotoAndDeletion(t *testing.T) {
	e := setup(t)
	a := e.login("a@exemplo.test")
	e.publish(a, 1)
	_, token := e.askLink("a", ana)
	acct, _ := e.enter(token)

	var pic bytes.Buffer
	img := image.NewRGBA(image.Rect(0, 0, 40, 20))
	for x := 0; x < 40; x++ {
		for y := 0; y < 20; y++ {
			img.Set(x, y, color.RGBA{200, 80, 90, 255})
		}
	}
	png.Encode(&pic, img)
	upload := func(body []byte) *httptest.ResponseRecorder {
		r := httptest.NewRequest("POST", "/api/v1/account/photo", bytes.NewReader(body))
		r.AddCookie(acct)
		w := httptest.NewRecorder()
		e.handler.ServeHTTP(w, r)
		return w
	}
	if w := upload([]byte("isto não é uma foto")); w.Code != http.StatusUnprocessableEntity {
		t.Errorf("a file that is not a picture: %d", w.Code)
	}
	if w := upload(pic.Bytes()); w.Code != http.StatusNoContent {
		t.Fatalf("upload: %d %s", w.Code, w.Body)
	}
	w := e.account("GET", "/photo", "", acct)
	if w.Code != 200 || w.Header().Get("Content-Type") != "image/jpeg" || w.Header().Get("X-Content-Type-Options") != "nosniff" {
		t.Fatalf("photo: %d %v", w.Code, w.Header())
	}
	got, _, err := image.Decode(bytes.NewReader(w.Body.Bytes()))
	if err != nil || got.Bounds().Dx() != got.Bounds().Dy() {
		t.Errorf("the stored picture is not a square the system wrote: %v %v", err, got)
	}
	if e.account("GET", "/photo", "", nil).Code != http.StatusUnauthorized {
		t.Error("the photo is public")
	}
	if !strings.Contains(e.account("GET", "/me", "", acct).Body.String(), `"hasPhoto":true`) {
		t.Error("the photo is not reported")
	}
	if w := e.account("DELETE", "/photo", "", acct); w.Code != http.StatusNoContent {
		t.Errorf("remove the photo: %d", w.Code)
	}
	if e.account("GET", "/photo", "", acct).Code != http.StatusNotFound {
		t.Error("the photo is still there")
	}

	// Deleting the account ends it; the shop's link stays, without the account.
	if w := e.account("DELETE", "", e.withCode(acct, `{"currentPassword":""}`), acct); w.Code != http.StatusNoContent {
		t.Fatalf("delete: %d %s", w.Code, w.Body)
	}
	if w := e.account("GET", "/me", "", acct); w.Code != http.StatusUnauthorized {
		t.Errorf("the session of a deleted account: %d", w.Code)
	}
	if code, _, _ := e.open(token); code != http.StatusOK {
		t.Errorf("the shop's link died with the account: %d", code)
	}
	_ = fmt.Sprint
}

// withCode asks for the code of the account and adds it to the body of a request.
func (e *env) withCode(c *http.Cookie, body string) string {
	e.t.Helper()
	e.wa.online = true
	e.exec(`DELETE FROM phone_code`) // no waiting between codes in the test
	w := e.account("POST", "/code", "", c)
	var sent struct{ Shop string }
	if w.Code != 200 || json.Unmarshal(w.Body.Bytes(), &sent) != nil {
		e.t.Fatalf("code: %d %s", w.Code, w.Body)
	}
	code := regexp.MustCompile(`é (\d{6})`).FindStringSubmatch(e.wa.sent[len(e.wa.sent)-1])[1]
	return strings.TrimSuffix(body, "}") + `,"code":"` + code + `","codeShop":"` + sent.Shop + `"}`
}

// A link can be forwarded: by itself it neither takes the account nor ends it.
func TestALinkAloneCannotTakeAnAccount(t *testing.T) {
	e := setup(t)
	_, token := e.askLink("a", ana)
	acct, _ := e.enter(token)
	const thief = `{"email":"ladrao@exemplo.test","password":"segredo-do-ladrao-7"`
	for name, body := range map[string]string{"no code": thief + `}`, "wrong code": thief + `,"code":"000000","codeShop":"loja-a"}`} {
		if w := e.account("PUT", "/credentials", body, acct); w.Code != http.StatusForbidden {
			t.Errorf("%s: %d %s", name, w.Code, w.Body)
		}
	}
	if w := e.account("DELETE", "", `{}`, acct); w.Code != http.StatusForbidden {
		t.Errorf("deletion with a link alone: %d %s", w.Code, w.Body)
	}
	// The code that lets a visitor order does not serve here, nor the other way round.
	if w := e.account("PUT", "/credentials", e.withCode(acct, thief+`}`), acct); w.Code != http.StatusNoContent {
		t.Errorf("with the code of the phone: %d %s", w.Code, w.Body)
	}
}
