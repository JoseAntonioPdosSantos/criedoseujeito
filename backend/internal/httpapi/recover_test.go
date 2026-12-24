package httpapi_test

import (
	"net/http"
	"os"
	"regexp"
	"strings"
	"sync"
	"testing"
	"time"

	"criedoseujeito/api/internal/mailer"
)

// waitMail waits for the message to an address: it is sent after the answer.
func (e *env) waitMail(email string) string {
	e.t.Helper()
	for range 300 {
		if raw, err := os.ReadFile(mailer.Path(e.mail, email)); err == nil {
			return string(raw)
		}
		time.Sleep(10 * time.Millisecond)
	}
	e.t.Fatalf("no e-mail to %s", email)
	return ""
}

var resetLink = regexp.MustCompile(`(https?://\S+)/painel/redefinir#(\S+)`)

func (e *env) recover(email string, headers ...string) (int, string) {
	w := e.do("POST", "/api/v1/shop/auth/recover", `{"email":"`+email+`"}`, nil, headers...)
	body := w.Body.String()
	return w.Code, body
}

func (e *env) token(email string) string {
	e.t.Helper()
	_ = os.Remove(mailer.Path(e.mail, email))
	if code, body := e.recover(email); code != http.StatusAccepted {
		e.t.Fatalf("recover: %d %s", code, body)
	}
	found := resetLink.FindStringSubmatch(e.waitMail(email))
	if found == nil {
		e.t.Fatal("the message has no link")
	}
	return found[2]
}

func (e *env) reset(token, newPassword string) int {
	return e.do("POST", "/api/v1/shop/auth/reset", `{"token":"`+token+`","password":"`+newPassword+`"}`, nil).Code
}

func (e *env) signIn(email, pass string) (int, *http.Cookie) {
	w := e.do("POST", "/api/v1/shop/auth/login", `{"email":"`+email+`","password":"`+pass+`"}`, nil)
	for _, c := range w.Result().Cookies() {
		return w.Code, c
	}
	return w.Code, nil
}

func TestANewPasswordByEmail(t *testing.T) {
	e := setup(t)
	_, before := e.signIn("a@exemplo.test", password)
	_, other := e.signIn("b@exemplo.test", password)

	// The answer is the same with and without an account, and only the account gets a message.
	code, known := e.recover("a@exemplo.test")
	noCode, unknown := e.recover("ninguem@exemplo.test")
	strip := regexp.MustCompile(`"requestId":"[^"]*"`)
	if code != http.StatusAccepted || noCode != code || strip.ReplaceAllString(known, "") != strip.ReplaceAllString(unknown, "") {
		t.Fatalf("answers differ: %d %s / %d %s", code, known, noCode, unknown)
	}
	message := e.waitMail("a@exemplo.test")
	if !strings.Contains(message, "Redefina sua senha") || strings.Contains(message, password) || strings.Contains(message, "Loja A") {
		t.Fatalf("message: %s", message)
	}
	if _, err := os.Stat(mailer.Path(e.mail, "ninguem@exemplo.test")); err == nil {
		t.Fatal("a message went to an address with no account")
	}

	// The host of the request never goes into the link.
	_ = os.Remove(mailer.Path(e.mail, "b@exemplo.test"))
	e.recover("b@exemplo.test", "Host", "mal.example", "X-Forwarded-Host", "mal.example")
	if strings.Contains(e.waitMail("b@exemplo.test"), "mal.example") {
		t.Fatal("the link follows the request's host")
	}

	first := e.token("a@exemplo.test")
	check := func(token string) int {
		return e.do("POST", "/api/v1/shop/auth/reset/check", `{"token":"`+token+`"}`, nil).Code
	}
	// Looking a link up does not spend it, however often.
	if check(first) != http.StatusNoContent || check(first) != http.StatusNoContent || check("inventado") != http.StatusBadRequest || check("") != http.StatusBadRequest {
		t.Fatal("checking a link")
	}
	second := e.token("a@exemplo.test") // a new one ends the one before
	const fresh = "outra-senha-bem-longa-7"
	if got := e.reset(first, fresh); got != http.StatusBadRequest {
		t.Fatalf("an older link: %d", got)
	}
	if got := e.reset(second, strings.Repeat("abcd-", 41)); got != http.StatusBadRequest {
		t.Fatalf("a password over the limit: %d", got)
	}
	if got := e.reset(second, "curta"); got != http.StatusBadRequest {
		t.Fatalf("a weak password: %d", got)
	}
	// Twice at once: only one wins.
	var wg sync.WaitGroup
	codes := [2]int{}
	for i := range codes {
		wg.Go(func() { codes[i] = e.reset(second, fresh) })
	}
	wg.Wait()
	if codes[0]+codes[1] != http.StatusNoContent+http.StatusBadRequest {
		t.Fatalf("two at once: %v", codes)
	}
	if got := e.reset(second, "mais-uma-senha-longa"); got != http.StatusBadRequest {
		t.Fatalf("a used link: %d", got)
	}
	if got, _ := e.signIn("a@exemplo.test", password); got != http.StatusUnauthorized {
		t.Fatalf("the old password still works: %d", got)
	}
	if got, _ := e.signIn("a@exemplo.test", fresh); got != http.StatusOK {
		t.Fatalf("the new password: %d", got)
	}
	if w := e.do("GET", "/api/v1/shop/me", "", before); w.Code != http.StatusUnauthorized {
		t.Fatalf("a session from before survived: %d", w.Code)
	}
	if w := e.do("GET", "/api/v1/shop/me", "", other); w.Code != http.StatusOK {
		t.Fatalf("another shop's session was ended: %d", w.Code)
	}
}

func TestAnOldResetLinkIsRefused(t *testing.T) {
	e := setup(t)
	token := e.token("a@exemplo.test")
	e.exec(`UPDATE password_reset SET expires_at = now() - interval '1 second'`)
	if got := e.reset(token, "outra-senha-bem-longa-7"); got != http.StatusBadRequest {
		t.Fatalf("expired: %d", got)
	}
}

func TestRecoveryIsLimitedForAnyAddress(t *testing.T) {
	e := setup(t)
	for _, email := range []string{"a@exemplo.test", "ninguem@exemplo.test"} {
		for range 3 {
			if code, _ := e.recover(email); code != http.StatusAccepted {
				t.Fatalf("%s: %d", email, code)
			}
		}
		if code, _ := e.recover(email); code != http.StatusTooManyRequests {
			t.Fatalf("%s was not limited: %d", email, code)
		}
	}
	e.waitMail("a@exemplo.test")
}
