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
}

// deletion is a shop A with one order waiting, and what the tests of deletion need.
type deletion struct {
	*env
	owner    *http.Cookie
	unlinked []string
}

func openOrder(t *testing.T) *deletion {
	e := setup(t)
	d := &deletion{env: e, owner: e.login("a@exemplo.test")}
	e.publish(d.owner, 10)
	customer := e.customerOf("a", "+5581911112222")
	day := e.days(customer, cakeQuery(oneTier)).Days[0]
	total, _ := e.price(customer)
	if code, _ := e.submit(customer, "chave-da-primeira-encomenda", orderBody(day, total, "")); code != http.StatusCreated {
		t.Fatalf("order: %d", code)
	}
	return d
}

func (d *deletion) ask(extra string) (int, string) {
	w := d.do("POST", "/api/v1/shop/lifecycle", `{"action":"delete","name":"Loja A","password":"`+password+`"`+extra+`}`, d.owner)
	return w.Code, w.Body.String()
}

func (d *deletion) state() (v struct {
	Mode          string
	PendingOrders int
}) {
	w := d.do("GET", "/api/v1/shop/lifecycle", "", d.owner)
	if w.Code != http.StatusOK || json.Unmarshal(w.Body.Bytes(), &v) != nil {
		d.t.Fatalf("state: %d %s", w.Code, w.Body)
	}
	return v
}

func (d *deletion) public() int {
	return d.do("GET", "/api/v1/public/shops/loja-a", "", nil).Code
}

func (d *deletion) sweep(days float64) {
	d.t.Helper()
	err := shoplife.Sweep(context.Background(), d.pool, d.store, func(_ context.Context, id string) error {
		d.unlinked = append(d.unlinked, id)
		return nil
	}, slog.New(slog.NewTextHandler(io.Discard, nil)), time.Now().Add(time.Duration(days*24)*time.Hour))
	if err != nil {
		d.t.Fatal(err)
	}
}

func (d *deletion) erased() bool {
	return d.count(`SELECT count(*) FROM tenant WHERE erased_at IS NOT NULL`) == 1
}

func (d *deletion) decide(action string) {
	d.t.Helper()
	var order string
	if err := d.admin.QueryRow(context.Background(), `SELECT id::text FROM customer_order WHERE tenant_id = $1`, d.ids["a"]).Scan(&order); err != nil {
		d.t.Fatal(err)
	}
	if w := d.do("POST", "/api/v1/shop/orders/"+order+"/decision", `{"action":"`+action+`"}`, d.owner); w.Code != http.StatusOK {
		d.t.Fatalf("%s: %d %s", action, w.Code, w.Body)
	}
}

// Waiting for the orders: erased as soon as the last one is settled, without another grace period.
func TestDeletionWaitsForTheOpenOrders(t *testing.T) {
	d := openOrder(t)
	if code, body := d.ask(""); code != http.StatusConflict || !strings.Contains(body, "ORDERS_PENDING") {
		t.Fatalf("with an open order and no choice: %d %s", code, body)
	}
	if code, body := d.ask(`,"orders":"wait"`); code != http.StatusOK {
		t.Fatalf("wait: %d %s", code, body)
	}
	if v := d.state(); v.Mode != shoplife.Waiting || v.PendingOrders != 1 || d.public() != http.StatusOK {
		t.Fatalf("waiting, the shop is frozen and seen: %+v %d", v, d.public())
	}
	if w := d.do("POST", "/api/v1/shop/lifecycle", `{"action":"resume"}`, d.owner); w.Code != http.StatusConflict {
		t.Fatalf("resumed a shop being deleted: %d", w.Code)
	}
	// Only the role of the erasure may erase.
	if _, err := d.pool.Exec(context.Background(), `DELETE FROM customer_order`); err == nil {
		t.Error("the API role can delete orders")
	}
	d.decide("confirm")
	d.sweep(0)
	if d.erased() {
		t.Fatal("erased with an accepted order open")
	}
	d.decide("cancel")
	d.sweep(0)
	if !d.erased() || len(d.unlinked) != 1 || d.unlinked[0] != d.ids["a"] {
		t.Fatalf("settled: erased %v, unlinked %v", d.erased(), d.unlinked)
	}
	for _, table := range []string{"customer_order", "customer_link", "catalog", "membership", "schedule", "store_profile"} {
		if n := d.count(`SELECT count(*) FROM ` + table + ` WHERE tenant_id = '` + d.ids["a"] + `'`); n != 0 {
			t.Errorf("%s keeps %d rows", table, n)
		}
	}
	// What stays: the row without a name, its address, the audit. The other shop is untouched.
	if d.count(`SELECT count(*) FROM tenant WHERE slug = 'loja-a' AND display_name = 'Loja removida' AND status = 'ENCERRADA'`) != 1 {
		t.Error("the row of the erased shop")
	}
	if d.count(`SELECT count(*) FROM audit_log WHERE action = 'SHOP_ERASED'`) != 1 {
		t.Error("no trace of the erasure")
	}
	if d.count(`SELECT count(*) FROM membership WHERE tenant_id = '`+d.ids["b"]+`'`) != 1 {
		t.Error("the other shop lost its owner")
	}
	if code := d.public(); code != http.StatusNotFound {
		t.Errorf("the erased shop answers: %d", code)
	}
	if w := d.do("GET", "/api/v1/shop/lifecycle", "", d.owner); w.Code != http.StatusUnauthorized {
		t.Errorf("the session of an erased shop: %d", w.Code)
	}
	d.sweep(1) // nothing left to do
}

// Orders never settled do not hold the shop for ever: at the limit it goes anyway.
func TestDeletionStopsWaitingAtTheLimit(t *testing.T) {
	d := openOrder(t)
	d.decide("confirm")
	d.exec(`UPDATE customer_order SET day = current_date + 400`)
	if code, body := d.ask(`,"orders":"wait"`); code != http.StatusOK {
		t.Fatalf("wait: %d %s", code, body)
	}
	d.sweep(59)
	if d.erased() {
		t.Fatal("erased before the limit")
	}
	d.sweep(60.1)
	if !d.erased() {
		t.Fatal("not erased at the limit")
	}
}

// Deleting anyway takes the risk accepted, the platform's permission, and the grace period.
func TestDeletionWithOpenOrdersAtTheOwnersRisk(t *testing.T) {
	d := openOrder(t)
	d.decide("confirm")
	d.exec(`UPDATE customer_order SET day = current_date + 400`)
	admin := d.templateAdmin(t)
	policy := func(body string) int { return d.do("PUT", "/api/v1/admin/shop-deletion-policy", body, admin).Code }

	if code := d.do("PUT", "/api/v1/admin/shop-deletion-policy", `{"graceDays":1,"pendingDays":1,"allowForce":true}`, d.owner).Code; code != http.StatusUnauthorized {
		t.Fatalf("a shop owner changed the terms: %d", code)
	}
	if code := policy(`{"graceDays":0,"pendingDays":60,"allowForce":true}`); code != http.StatusBadRequest {
		t.Fatalf("no grace at all: %d", code)
	}
	if code := policy(`{"graceDays":10,"pendingDays":20,"allowForce":false}`); code != http.StatusOK {
		t.Fatalf("save: %d", code)
	}
	if code, _ := d.ask(`,"orders":"force"`); code != http.StatusBadRequest {
		t.Fatalf("forced without accepting the risk: %d", code)
	}
	if code, body := d.ask(`,"orders":"force","acceptRisk":true`); code != http.StatusConflict || !strings.Contains(body, "FORCE_NOT_ALLOWED") {
		t.Fatalf("forced while not allowed: %d %s", code, body)
	}
	policy(`{"graceDays":10,"pendingDays":20,"allowForce":true}`)
	if code, body := d.ask(`,"orders":"wait"`); code != http.StatusOK {
		t.Fatalf("wait: %d %s", code, body)
	}
	// Who waits may still give up waiting.
	if code, body := d.ask(`,"orders":"force","acceptRisk":true`); code != http.StatusOK {
		t.Fatalf("force: %d %s", code, body)
	}
	if v := d.state(); v.Mode != shoplife.Scheduled || d.public() != http.StatusNotFound {
		t.Fatalf("forced: %+v %d", v, d.public())
	}
	if d.count(`SELECT count(*) FROM audit_log WHERE action = 'SHOP_DELETION_FORCED' AND actor_id IS NOT NULL`) != 1 {
		t.Error("no record of who accepted the risk")
	}
	// A later change of the terms does not move the date told to the owner.
	policy(`{"graceDays":1,"pendingDays":1,"allowForce":true}`)
	d.sweep(9)
	if d.erased() {
		t.Fatal("erased before the date of the request")
	}
	d.sweep(10.1)
	if !d.erased() {
		t.Fatal("not erased on the date")
	}
}

// With nothing open there is a grace period, in which the owner may give up.
func TestDeletionWithNothingOpenHasAGracePeriod(t *testing.T) {
	d := openOrder(t)
	d.decide("refuse")
	if code, body := d.ask(""); code != http.StatusOK {
		t.Fatalf("delete: %d %s", code, body)
	}
	d.sweep(29)
	if v := d.state(); v.Mode != shoplife.Scheduled || d.public() != http.StatusNotFound || d.erased() {
		t.Fatalf("within the grace: %+v", v)
	}
	if w := d.do("POST", "/api/v1/shop/lifecycle", `{"action":"cancel-delete"}`, d.owner); w.Code != http.StatusOK {
		t.Fatalf("cancel: %d", w.Code)
	}
	d.sweep(400)
	if d.erased() || d.public() != http.StatusOK {
		t.Fatal("a deletion given up went on")
	}
	d.ask("")
	d.sweep(30.1)
	if !d.erased() {
		t.Fatal("not erased after the grace")
	}
}
