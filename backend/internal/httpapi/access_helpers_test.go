package httpapi_test

import (
	"net/http"
	"os"
	"regexp"

	"criedoseujeito/api/internal/mailer"
)

const ownPassword = "senha-de-teste-7k2"

// create makes the account from the session of a link, with the code sent to the phone, and returns the session
// that making it opens.
func (e *env) create(link *http.Cookie, email string) *http.Cookie {
	e.t.Helper()
	body := e.withCode(link, `{"email":"`+email+`","password":"`+ownPassword+`"}`)
	w := e.account("PUT", "/credentials", body, link)
	if w.Code != 204 {
		e.t.Fatalf("create the account: %d %s", w.Code, w.Body)
	}
	c := cookieNamed(w.Result().Cookies(), accountCookie)
	if c == nil {
		e.t.Fatalf("no session from making the account: %v", w.Result().Cookies())
	}
	return c
}

// emailToken is the token of the last link of a kind sent to an address.
func (e *env) emailToken(to, kind string) string {
	e.t.Helper()
	raw, err := os.ReadFile(mailer.Path(e.mail, to))
	if err != nil {
		e.t.Fatalf("no e-mail to %s: %v", to, err)
	}
	found := regexp.MustCompile(`https://criedoseujeito\.test/conta#` + kind + `=([\w-]+)`).FindStringSubmatch(string(raw))
	if found == nil {
		e.t.Fatalf("no link of %s in: %s", kind, raw)
	}
	return found[1]
}

func (e *env) confirmEmail(to string) {
	e.t.Helper()
	if w := e.account("POST", "/email/confirm", `{"token":"`+e.emailToken(to, "confirmar")+`"}`, nil); w.Code != 204 {
		e.t.Fatalf("confirm the e-mail: %d %s", w.Code, w.Body)
	}
}
