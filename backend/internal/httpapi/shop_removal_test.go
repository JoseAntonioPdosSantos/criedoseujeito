package httpapi_test

import (
	"net/http"
	"strings"
	"testing"

	"criedoseujeito/api/internal/shoplife"
)

// The platform removes a shop (decision 0049).
func TestPlatformRemovesAShop(t *testing.T) {
	d := openOrder(t)
	d.newUser("chefe@exemplo.test")
	d.exec(`INSERT INTO platform_admin (user_id, role) SELECT id, 'ADMIN' FROM app_user WHERE email = 'chefe@exemplo.test'`)
	chief := adminCookie(t, d.env, "chefe@exemplo.test")
	path := "/api/v1/admin/shops/" + d.ids["a"] + "/removal"
	ask := func(body string) (int, string) {
		w := d.do("POST", path, body, chief)
		return w.Code, w.Body.String()
	}
	body := func(when, name, pass, extra string) string {
		return `{"when":"` + when + `","reason":"criada por engano","name":"` + name + `","password":"` + pass + `"` + extra + `}`
	}

	// Without what proves the intention, nothing happens.
	for why, b := range map[string]string{
		"wrong password":       body("grace", "Loja A", "errada-7x!", ""),
		"wrong name":           body("grace", "Outra loja", password, ""),
		"no reason":            `{"when":"grace","reason":" ","name":"Loja A","password":"` + password + `"}`,
		"now without accept":   body("now", "Loja A", password, ""),
		"now while not paused": body("now", "Loja A", password, `,"acceptLoss":true`),
	} {
		if code, out := ask(b); code != http.StatusBadRequest {
			t.Errorf("%s: %d %s", why, code, out)
		}
	}
	if w := d.do("POST", path, body("grace", "Loja A", password, ""), d.owner); w.Code != http.StatusUnauthorized {
		t.Errorf("the owner's session on the platform: %d", w.Code)
	}
	if v := d.state(); v.Mode != shoplife.Active {
		t.Fatalf("something happened: %+v", v)
	}

	// With time to give up: off the air at once, and the owner cannot undo it.
	if code, out := ask(body("grace", "Loja A", password, "")); code != http.StatusOK || !strings.Contains(out, `"byPlatform":true`) {
		t.Fatalf("schedule: %d %s", code, out)
	}
	if d.public() != http.StatusNotFound {
		t.Error("still on the air")
	}
	if w := d.do("POST", "/api/v1/shop/lifecycle", `{"action":"cancel-delete"}`, d.owner); w.Code != http.StatusConflict {
		t.Errorf("the owner gave it up: %d %s", w.Code, w.Body)
	}
	d.sweep(1)
	if d.erased() {
		t.Fatal("erased before the date")
	}
	if w := d.do("DELETE", path, "", chief); w.Code != http.StatusOK || d.public() != http.StatusOK {
		t.Fatalf("cancel: %d, public %d", w.Code, d.public())
	}
	if w := d.do("DELETE", path, "", chief); w.Code != http.StatusConflict {
		t.Errorf("cancel twice: %d", w.Code)
	}

	// At once: the shop is suspended first, and the next sweep erases it, orders and all.
	if w := d.do("POST", "/api/v1/admin/shops/"+d.ids["a"]+"/status", `{"status":"SUSPENSA"}`, chief); w.Code != http.StatusNoContent {
		t.Fatalf("suspend: %d", w.Code)
	}
	if code, out := ask(body("now", "Loja A", password, `,"acceptLoss":true`)); code != http.StatusOK {
		t.Fatalf("now: %d %s", code, out)
	}
	d.sweep(0.001)
	if !d.erased() {
		t.Fatal("not erased at once")
	}
	if n := d.count(`SELECT count(*) FROM customer_order`); n != 0 {
		t.Errorf("orders left: %d", n)
	}
	if n := d.count(`SELECT count(*) FROM trust_audit WHERE action LIKE 'SHOP_REMOVAL%' AND actor_id IS NOT NULL`); n != 3 {
		t.Errorf("audit lines: %d", n)
	}
	// Gone from the list, unless removed shops are asked for.
	if out := d.do("GET", "/api/v1/admin/shops", "", chief).Body.String(); strings.Contains(out, d.ids["a"]) {
		t.Error("the removed shop is still listed")
	}
	if out := d.do("GET", "/api/v1/admin/shops?status=ENCERRADA", "", chief).Body.String(); !strings.Contains(out, d.ids["a"]) {
		t.Error("the removed shop cannot be found")
	}
	if code, _ := ask(body("grace", "Loja removida", password, "")); code != http.StatusGone {
		t.Errorf("removing what is gone: %d", code)
	}
}
