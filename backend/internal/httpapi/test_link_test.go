package httpapi_test

import (
	"encoding/json"
	"net/http"
	"strings"
	"testing"
)

// Decision 0055: a temporary address shows the private shop to whoever has it, to look only, until it ends.
func TestTheTestLinkShowsThePrivateShopOnlyToLook(t *testing.T) {
	e := setup(t)
	owner := e.login("a@exemplo.test")
	e.exec(`UPDATE tenant SET published = false WHERE id = $1::uuid`, e.ids["a"])
	var slug string
	if err := e.admin.QueryRow(t.Context(), `SELECT slug FROM tenant WHERE id = $1::uuid`, e.ids["a"]).Scan(&slug); err != nil {
		t.Fatal(err)
	}
	shop := "/api/v1/public/shops/" + slug
	make := func(days string) string {
		t.Helper()
		w := e.do("POST", "/api/v1/shop/test-link", `{"days":`+days+`}`, owner)
		var out struct{ URL string }
		if w.Code != http.StatusCreated || json.Unmarshal(w.Body.Bytes(), &out) != nil {
			t.Fatalf("make: %d %s", w.Code, w.Body)
		}
		_, token, ok := strings.Cut(out.URL, "/"+slug+"#teste=")
		if !ok {
			t.Fatalf("url: %s", out.URL)
		}
		return token
	}
	if w := e.do("POST", "/api/v1/shop/test-link", `{"days":365}`, owner); w.Code != http.StatusBadRequest {
		t.Errorf("a year: %d", w.Code)
	}
	if w := e.do("GET", shop, "", nil); w.Code != http.StatusNotFound {
		t.Fatalf("private shop to anyone: %d", w.Code)
	}
	token := make("7")
	w := e.do("POST", shop+"/test-access", `{"token":"`+token+`"}`, nil)
	if w.Code != http.StatusNoContent {
		t.Fatalf("access: %d %s", w.Code, w.Body)
	}
	cookie := w.Result().Cookies()[0]
	if !cookie.HttpOnly || !cookie.Secure || cookie.Path != shop {
		t.Errorf("cookie: %+v", cookie)
	}
	if w := e.do("GET", shop, "", cookie); w.Code != http.StatusOK || !strings.Contains(w.Body.String(), `"testView":true`) {
		t.Fatalf("seen through the link: %d %s", w.Code, w.Body)
	}
	// Looking only.
	for path, body := range map[string]string{"/code": `{"phone":"+5511999990000","name":"Ana"}`, "/complaints": `{}`, "/reviews/code": `{}`} {
		if w := e.do("POST", shop+path, body, cookie); w.Code != http.StatusNotFound {
			t.Errorf("POST %s through a test link: %d", path, w.Code)
		}
	}
	// It opens one shop only, and another link ends this one.
	if w := e.do("POST", "/api/v1/public/shops/nao-existe/test-access", `{"token":"`+token+`"}`, nil); w.Code != http.StatusNotFound {
		t.Errorf("another shop: %d", w.Code)
	}
	second := make("1")
	if w := e.do("GET", shop, "", cookie); w.Code != http.StatusNotFound {
		t.Errorf("the replaced link: %d", w.Code)
	}
	cookie = e.do("POST", shop+"/test-access", `{"token":"`+second+`"}`, nil).Result().Cookies()[0]
	e.exec(`UPDATE tenant SET blocked = true WHERE id = $1::uuid`, e.ids["a"])
	if w := e.do("GET", shop, "", cookie); w.Code != http.StatusNotFound {
		t.Errorf("a shop taken down: %d", w.Code)
	}
	e.exec(`UPDATE tenant SET blocked = false WHERE id = $1::uuid`, e.ids["a"])
	e.exec(`UPDATE test_link SET expires_at = now() - interval '1 minute'`)
	if w := e.do("GET", shop, "", cookie); w.Code != http.StatusNotFound {
		t.Errorf("an expired link: %d", w.Code)
	}
	make("1")
	if w := e.do("DELETE", "/api/v1/shop/test-link", "", owner); w.Code != http.StatusNoContent {
		t.Fatalf("cancel: %d", w.Code)
	}
	if w := e.do("GET", "/api/v1/shop/test-link", "", owner); strings.Contains(w.Body.String(), "expiresAt") {
		t.Errorf("after cancelling: %s", w.Body)
	}
}
