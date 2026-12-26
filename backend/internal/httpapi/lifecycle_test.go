package httpapi_test

import (
	"context"
	"encoding/json"
	"io"
	"log/slog"
	"net/http"
	"strings"
	"testing"
	"time"

	"criedoseujeito/api/internal/shoplife"
)

// Freeze, turn off and delete (decision 0047).
func TestFreezeTurnOffAndDeleteAShop(t *testing.T) {
	e := setup(t)
	owner, staff := e.login("a@exemplo.test"), e.login("atendente@exemplo.test")
	e.publish(owner, 10)
	customer := e.customerOf("a", "+5581911112222")
	day := e.days(customer, cakeQuery(oneTier)).Days[0]
	total, _ := e.price(customer)
	code, _ := e.submit(customer, "chave-da-primeira-encomenda", orderBody(day, total, ""))
	if code != http.StatusCreated {
		t.Fatalf("order: %d", code)
	}

	type view struct {
		Mode          string
		Owner         bool
		PendingOrders int
	}
	read := func(c *http.Cookie) (v view) {
		w := e.do("GET", "/api/v1/shop/lifecycle", "", c)
		if w.Code != http.StatusOK || json.Unmarshal(w.Body.Bytes(), &v) != nil {
			t.Fatalf("state: %d %s", w.Code, w.Body)
		}
		return v
	}
	act := func(c *http.Cookie, action, extra string) int {
		return e.do("POST", "/api/v1/shop/lifecycle", `{"action":"`+action+`"`+extra+`}`, c).Code
	}
	public := func() (int, string) {
		w := e.do("GET", "/api/v1/public/shops/loja-a", "", nil)
		return w.Code, w.Body.String()
	}
	newOrder := func(key string) int { c, _ := e.submit(customer, key, orderBody(day, total, "")); return c }

	if v := read(staff); v.Mode != shoplife.Active || v.Owner {
		t.Fatalf("staff sees: %+v", v)
	}
	if code := act(staff, "freeze", ""); code != http.StatusForbidden {
		t.Fatalf("staff froze the shop: %d", code)
	}

	if act(owner, "freeze", "") != http.StatusOK {
		t.Fatal("freeze")
	}
	if code, body := public(); code != http.StatusOK || !strings.Contains(body, `"paused"`) {
		t.Fatalf("frozen storefront: %d %s", code, body)
	}
	if code := newOrder("chave-com-a-loja-congelada"); code != http.StatusConflict {
		t.Fatalf("a frozen shop took an order: %d", code)
	}
	if code := newOrder("chave-da-primeira-encomenda"); code != http.StatusOK {
		t.Fatalf("sending the same order again: %d", code)
	}
	if w := e.do("GET", "/api/v1/public/me", "", customer); !strings.Contains(w.Body.String(), `"paused"`) {
		t.Fatalf("the customer was not told: %s", w.Body)
	}

	if act(owner, "deactivate", "") != http.StatusOK {
		t.Fatal("deactivate")
	}
	if code, _ := public(); code != http.StatusNotFound {
		t.Fatalf("a shop off the air is seen: %d", code)
	}
	if act(owner, "resume", "") != http.StatusOK {
		t.Fatal("resume")
	}
	if code, body := public(); code != http.StatusOK || strings.Contains(body, `"paused"`) {
		t.Fatalf("after resuming: %d %s", code, body)
	}

	// Deleting asks for the password and the name.
	name := `,"name":"Loja A"`
	for extra, want := range map[string]int{
		`,"password":"errada-7x!"` + name:                    http.StatusBadRequest,
		`,"password":"` + password + `","name":"Outra loja"`: http.StatusBadRequest,
	} {
		if code := act(owner, "delete", extra); code < 400 || code >= 500 {
			t.Fatalf("delete with %s: %d, wanted %d", extra, code, want)
		}
	}
	if act(owner, "delete", `,"password":"`+password+`"`+name) != http.StatusOK {
		t.Fatal("delete")
	}
	if v := read(owner); v.Mode != shoplife.Waiting || v.PendingOrders != 1 {
		t.Fatalf("with an open order: %+v", v)
	}
	if code, body := public(); code != http.StatusOK || !strings.Contains(body, `"paused"`) {
		t.Fatalf("waiting, the shop is frozen: %d", code)
	}
	if code := act(owner, "resume", ""); code != http.StatusConflict {
		t.Fatalf("resumed a shop being deleted: %d", code)
	}

	// Only the role of the erasure may erase.
	if _, err := e.pool.Exec(context.Background(), `DELETE FROM customer_order`); err == nil {
		t.Error("the API role can delete orders")
	}
	var unlinked []string
	sweep := func(after time.Duration) {
		t.Helper()
		err := shoplife.Sweep(context.Background(), e.pool, e.store, func(_ context.Context, id string) error {
			unlinked = append(unlinked, id)
			return nil
		}, slog.New(slog.NewTextHandler(io.Discard, nil)), time.Now().Add(after))
		if err != nil {
			t.Fatal(err)
		}
	}
	orders := func(shop string) int {
		return e.count(`SELECT count(*) FROM customer_order WHERE tenant_id = '` + e.ids[shop] + `'`)
	}
	erased := func() int { return e.count(`SELECT count(*) FROM tenant WHERE erased_at IS NOT NULL`) }

	var order string
	if err := e.admin.QueryRow(context.Background(), `SELECT id::text FROM customer_order WHERE tenant_id = $1`, e.ids["a"]).Scan(&order); err != nil {
		t.Fatal(err)
	}
	// Accepted, the order is still owed. Cancelled, nothing is, and the shop goes off the air, still within the grace.
	decide := func(action string) {
		t.Helper()
		if w := e.do("POST", "/api/v1/shop/orders/"+order+"/decision", `{"action":"`+action+`"}`, owner); w.Code != http.StatusOK {
			t.Fatalf("%s: %d %s", action, w.Code, w.Body)
		}
	}
	decide("confirm")
	sweep(0)
	if v := read(owner); v.Mode != shoplife.Waiting || v.PendingOrders != 1 {
		t.Fatalf("with an accepted order: %+v", v)
	}
	decide("cancel")
	sweep(0)
	if v := read(owner); v.Mode != shoplife.Scheduled {
		t.Fatalf("nothing pending: %+v", v)
	}
	if code, _ := public(); code != http.StatusNotFound {
		t.Fatalf("scheduled, the shop is off: %d", code)
	}
	if erased() != 0 || orders("a") != 1 {
		t.Fatal("erased before the grace ended")
	}

	// Giving up brings it back; asking again starts over.
	if act(owner, "cancel-delete", "") != http.StatusOK {
		t.Fatal("cancel")
	}
	if code, _ := public(); code != http.StatusOK {
		t.Fatalf("after giving up: %d", code)
	}
	if act(owner, "delete", `,"password":"`+password+`"`+name) != http.StatusOK {
		t.Fatal("delete again")
	}

	sweep(shoplife.Grace + time.Hour)
	if erased() != 1 || len(unlinked) != 1 || unlinked[0] != e.ids["a"] {
		t.Fatalf("erased %d, unlinked %v", erased(), unlinked)
	}
	for _, table := range []string{"customer_order", "customer_link", "catalog", "membership", "schedule", "store_profile"} {
		if n := e.count(`SELECT count(*) FROM ` + table + ` WHERE tenant_id = '` + e.ids["a"] + `'`); n != 0 {
			t.Errorf("%s keeps %d rows", table, n)
		}
	}
	// What stays: the row without a name, its address, the audit. The other shop is untouched.
	if e.count(`SELECT count(*) FROM tenant WHERE slug = 'loja-a' AND display_name = 'Loja removida' AND status = 'ENCERRADA'`) != 1 {
		t.Error("the row of the erased shop")
	}
	if e.count(`SELECT count(*) FROM audit_log WHERE action = 'SHOP_ERASED'`) != 1 {
		t.Error("no trace of the erasure")
	}
	if e.count(`SELECT count(*) FROM membership WHERE tenant_id = '`+e.ids["b"]+`'`) != 1 {
		t.Error("the other shop lost its owner")
	}
	if code, _ := public(); code != http.StatusNotFound {
		t.Errorf("the erased shop answers: %d", code)
	}
	if w := e.do("GET", "/api/v1/shop/lifecycle", "", owner); w.Code != http.StatusUnauthorized {
		t.Errorf("the session of an erased shop: %d", w.Code)
	}
	sweep(shoplife.Grace + 2*time.Hour) // nothing left to do
}
