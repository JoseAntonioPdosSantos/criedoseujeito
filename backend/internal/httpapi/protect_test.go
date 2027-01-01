package httpapi_test

import (
	"context"
	"strings"
	"testing"
)

// What a confirmed present asks of the kitchen when something changes (E-V2-10).

func TestAConfirmedPresentIsHeldWhenSomethingChanges(t *testing.T) {
	e := newGiftEnv(t, true, true)
	anaP, biaP, grant := e.friends()
	if code, body := e.order(biaP, grant, "chave-do-presente-010", "brigadeiro"); code != 201 {
		t.Fatalf("order: %d %s", code, body)
	}
	var id string
	if err := e.admin.QueryRow(context.Background(), `SELECT order_id::text FROM order_gift`).Scan(&id); err != nil {
		t.Fatal(err)
	}
	if w := e.do("POST", "/api/v1/shop/orders/"+id+"/decision", `{"action":"confirm","agreed":true,"giftChecked":true}`, e.owner); w.Code != 200 {
		t.Fatalf("confirm: %d %s", w.Code, w.Body)
	}
	held := func() bool {
		t.Helper()
		list := e.do("GET", "/api/v1/shop/orders", "", e.owner).Body.String()
		for _, never := range []string{"amendoim", grant, anaP.id} {
			if strings.Contains(list, never) {
				t.Fatalf("the shop is told %q: %s", never, list)
			}
		}
		if !strings.Contains(list, `"gift":true`) {
			t.Fatalf("the kitchen lost its warning: %s", list)
		}
		return strings.Contains(list, `"giftReview":true`)
	}
	check := func(body string, who int) {
		t.Helper()
		if w := e.do("POST", "/api/v1/shop/orders/"+id+"/gift-check", body, e.owner); w.Code != who {
			t.Fatalf("check %s: %d %s, want %d", body, w.Code, w.Body, who)
		}
	}
	publish := func(peanut ...string) {
		t.Helper()
		live := e.catalog("GET", "", nil, e.owner, 200)
		v := e.catalog("PUT", "", map[string]any{"revision": live.Draft.Revision, "document": giftMenu(t, peanut...)}, e.owner, 200)
		e.catalog("POST", "/publish", map[string]any{"revision": v.Draft.Revision}, e.owner, 200)
	}
	if held() {
		t.Fatal("held with nothing changed")
	}

	// A new menu: held, not handed over, checked again by a person.
	publish("ninho", "morango")
	if !held() {
		t.Fatal("a published change did not hold it")
	}
	if w := e.do("POST", "/api/v1/shop/orders/"+id+"/delivered", "", e.owner); w.Code != 409 || !strings.Contains(w.Body.String(), "GIFT_REVIEW") {
		t.Errorf("handed over while held: %d %s", w.Code, w.Body)
	}
	check(`{}`, 409)
	if w := e.do("POST", "/api/v1/shop/orders/"+id+"/gift-check", `{"giftChecked":true}`, e.login("b@exemplo.test")); w.Code != 404 {
		t.Errorf("another shop: %d", w.Code)
	}
	check(`{"giftChecked":true}`, 204)
	if held() {
		t.Fatal("still held after the check")
	}

	// A new supplier is recorded on the ingredient.
	e.exec(`INSERT INTO cost_ingredient (tenant_id, name, kind, purchase_unit, pack_qty_milli, price_cents, unit_cost_micro, source, valid_from)
		VALUES ($1, 'Chocolate', 'mass', 'kg', 1000, 100, 100, 'Fornecedor novo', current_date)`, e.ids["a"])
	if !held() {
		t.Fatal("a change of ingredient did not hold it")
	}
	check(`{"giftChecked":true}`, 204)

	// A new risk in what was chosen: it cannot be confirmed again, and nothing is substituted.
	publish("ninho", "brigadeiro")
	if w := e.do("POST", "/api/v1/shop/orders/"+id+"/gift-check", `{"giftChecked":true}`, e.owner); w.Code != 409 || !strings.Contains(w.Body.String(), "GIFT_STALE") || strings.Contains(w.Body.String(), "amendoim") {
		t.Errorf("new risk: %d %s", w.Code, w.Body)
	}
	publish("ninho")
	check(`{"giftChecked":true}`, 204)

	// What the person declares changed.
	e.want("PUT", "/health", `{"allergens":["amendoim","soja"]}`, anaP.account, 204)
	if !held() {
		t.Fatal("a new declaration did not hold it")
	}
	// The permission ends: held for good, and with the functions off the warning stays.
	e.want("DELETE", "/gifts/grants/"+grant, "", anaP.account, 204)
	e.switchOff("gifts", true)
	if !held() {
		t.Fatal("revoked and not held")
	}
	check(`{"giftChecked":true}`, 409)
	if w := e.do("POST", "/api/v1/shop/orders/"+id+"/decision", `{"action":"cancel"}`, e.owner); w.Code != 200 {
		t.Errorf("cancelling is always possible: %d %s", w.Code, w.Body)
	}
}
