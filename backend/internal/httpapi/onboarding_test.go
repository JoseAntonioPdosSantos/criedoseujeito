package httpapi_test

import (
	"net/http"
	"strings"
	"testing"
)

// The review is optional, only the owner of the shop leaves it aside, and it stays in that shop.
func TestSkippingTheReviewIsOfTheShopAlone(t *testing.T) {
	e := setup(t)
	a, b := e.login("a@exemplo.test"), e.login("b@exemplo.test")
	if w := e.do("POST", "/api/v1/shop/onboarding/review/skip", "{}", nil); w.Code != http.StatusUnauthorized {
		t.Fatalf("without a session: %d", w.Code)
	}
	if w := e.do("POST", "/api/v1/shop/onboarding/review/skip", "{}", a); w.Code != http.StatusNoContent {
		t.Fatalf("skip: %d %s", w.Code, w.Body)
	}
	for cookie, want := range map[*http.Cookie]string{a: `"reviewSkipped":true`, b: `"reviewSkipped":false`} {
		if w := e.do("GET", "/api/v1/shop/onboarding", "", cookie); !strings.Contains(w.Body.String(), want) {
			t.Fatalf("want %s: %s", want, w.Body)
		}
	}
}
