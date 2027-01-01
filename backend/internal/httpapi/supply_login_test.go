package httpapi_test

import (
	"net/http"
	"strings"
	"testing"
)

// The attempts on one supplier are counted however the address is written, as the sign-in reads it.
func TestSupplierAttemptsIgnoreHowTheAddressIsWritten(t *testing.T) {
	t.Setenv("MC_FEATURE_SUPPLY", "on")
	e := setup(t)
	try := func(email string) int {
		return e.post("/fornecedor", map[string][]string{"action": {"login"}, "email": {email}, "password": {"errada-de-todo"}}, nil).Code
	}
	const email = "moinho@exemplo.test"
	code := 0
	for i := 0; i < 50 && code != http.StatusTooManyRequests; i++ {
		code = try(email)
	}
	if code != http.StatusTooManyRequests {
		t.Fatalf("never limited: %d", code)
	}
	for _, other := range []string{strings.ToUpper(email), " " + email + " "} {
		if got := try(other); got != http.StatusTooManyRequests {
			t.Errorf("%q: %d", other, got)
		}
	}
}
