package httpapi_test

import (
	"context"
	"encoding/json"
	"net/http"
	"strings"
	"testing"
)

func withAddress(body, address string) string {
	return strings.TrimSuffix(body, "}") + `,"slug":"` + address + `"}`
}

// The page sends the address it showed as free. It is honoured or refused, never silently swapped.
func TestASignupGetsTheAddressItAskedForOrIsTold(t *testing.T) {
	e := setup(t)
	w := e.signup(withAddress(signupBody("Meu Pedaço", "um@exemplo.test"), "meu-pedaco-2"))
	var out struct{ Slug string }
	if w.Code != http.StatusCreated || json.Unmarshal(w.Body.Bytes(), &out) != nil || out.Slug != "meu-pedaco-2" {
		t.Fatalf("asked for: %d %s", w.Code, w.Body)
	}
	// Someone who was also shown it as free arrives second.
	w = e.signup(withAddress(signupBody("Meu Pedaço", "dois@exemplo.test"), "meu-pedaco-2"))
	if w.Code != http.StatusConflict || !strings.Contains(w.Body.String(), "SLUG_TAKEN") {
		t.Fatalf("taken meanwhile: %d %s", w.Code, w.Body)
	}
	var n int
	if err := e.admin.QueryRow(context.Background(), `SELECT count(*) FROM app_user WHERE email = 'dois@exemplo.test'`).Scan(&n); err != nil || n != 0 {
		t.Fatalf("a refused signup leaves no account: %d %v", n, err)
	}
	// Any address that is not of the name is refused: it is not a way to choose freely.
	w = e.signup(withAddress(signupBody("Meu Pedaço", "tres@exemplo.test"), "loja-da-vizinha"))
	if w.Code != http.StatusBadRequest {
		t.Fatalf("another address: %d %s", w.Code, w.Body)
	}
}

// A platform whose plan of new shops stopped taking them says so, instead of failing without a word.
func TestSignupSaysWhenNewShopsCannotBeOpened(t *testing.T) {
	e := setup(t)
	if _, err := e.admin.Exec(context.Background(), `UPDATE plan_version SET starts_on = date '2019-01-01', ends_on = date '2020-01-01'
		WHERE plan_id = (SELECT id FROM plan WHERE code = (SELECT value->>'defaultPlan' FROM platform_default WHERE key = 'shop'))`); err != nil {
		t.Fatal(err)
	}
	w := e.signup(signupBody("Loja sem plano", "plano@exemplo.test"))
	if w.Code != http.StatusServiceUnavailable || !strings.Contains(w.Body.String(), "indisponível") {
		t.Fatalf("closed: %d %s", w.Code, w.Body)
	}
}

// The address waits with the signup for the code of the e-mail.
func TestTheAskedAddressSurvivesTheEmailConfirmation(t *testing.T) {
	t.Setenv("MC_SIGNUP_CONFIRM_EMAIL", "on")
	e := setup(t)
	w := e.signup(withAddress(signupBody("Meu Pedaço", "um@exemplo.test"), "meu-pedaco-2"))
	if w.Code != http.StatusCreated || !strings.Contains(w.Body.String(), `"meu-pedaco-2"`) {
		t.Fatalf("confirmed: %d %s", w.Code, w.Body)
	}
}
