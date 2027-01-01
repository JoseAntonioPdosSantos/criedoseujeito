package httpapi_test

import (
	"encoding/json"
	"fmt"
	"net/http"
	"testing"
	"time"

	"criedoseujeito/api/internal/product"
)

type overviewView struct {
	Orders struct {
		Confirmed, Complete, Partial, Unavailable, WithoutRecord int
	}
	RevenueCents int64
	Totals       *struct {
		Orders                                         int
		PriceCents, CostCents, CMVBps, VariableCents   int64
		ContributionCents, ContributionBps, FixedCents int64
		ResultCents, ResultBps                         int64
	}
	Products []struct {
		ProductID, Name                    string
		Units, Lines, LinesKnown           int
		PriceCents, CostCents, CMVBps      int64
		ContributionCents, ContributionBps int64
	}
	Alerts []string
}

func (e *env) overview(c *http.Cookie, want int) overviewView {
	e.t.Helper()
	q := fmt.Sprintf("?from=%s&to=%s", time.Now().AddDate(0, 0, -1).Format("2006-01-02"), time.Now().AddDate(0, 0, 60).Format("2006-01-02"))
	w := e.do("GET", "/api/v1/shop/costs/overview"+q, "", c)
	if w.Code != want {
		e.t.Fatalf("overview: %d %s", w.Code, w.Body)
	}
	var out overviewView
	_ = json.Unmarshal(w.Body.Bytes(), &out)
	return out
}

// An order keeps what it cost when the shop confirmed it; the overview only reads that.
func TestConfirmingAnOrderKeepsItsCost(t *testing.T) {
	e := setup(t)
	a, b, desk := e.login("a@exemplo.test"), e.login("b@exemplo.test"), e.login("atendente@exemplo.test")
	if w := e.do("GET", "/api/v1/shop/costs/overview", "", desk); w.Code != http.StatusForbidden {
		t.Errorf("attendant: %d", w.Code)
	}
	if w := e.do("GET", "/api/v1/shop/costs/overview", "", nil); w.Code != http.StatusUnauthorized {
		t.Errorf("no session: %d", w.Code)
	}
	if w := e.do("GET", "/api/v1/shop/costs/overview?from=2026-02-01&to=2026-01-01", "", a); w.Code != 400 {
		t.Errorf("backwards period: %d", w.Code)
	}
	if w := e.do("GET", "/api/v1/shop/costs/overview?from=ontem", "", a); w.Code != 400 {
		t.Errorf("bad date: %d", w.Code)
	}

	d := bakery(t)
	d.ProductTypes = []product.Type{tarte()}
	e.catalog("PUT", "", map[string]any{"revision": 0, "document": d}, a, 200)
	e.catalog("POST", "/publish", map[string]any{"revision": 1}, a, 200)
	if w := e.do("PUT", "/api/v1/shop/schedule", `{"capacity":[9,9,9,9,9,9,9],"windows":["09:00-12:00"],"horizonDays":30,"holdHours":48}`, a); w.Code != 200 {
		t.Fatalf("schedule: %d %s", w.Code, w.Body)
	}
	customer := e.customerOf("a", ana)
	good := `{"quantity":2,"answers":[{"attr":"tam","options":[{"id":"g"}]},{"attr":"vela","options":[{"id":"v","quantity":3}]}]}`
	line := `{"extras":[{"kind":"configured","productId":"tarte","config":` + good + `}]}`
	days := e.days(customer, line).Days
	want := int64(2 * (3137 + 1291 + 3*473))
	order := fmt.Sprintf(`{"selection":{"delivery":false},"extras":[{"kind":"configured","productId":"tarte","config":%s}],"catalogVersion":1,
		"day":"%s","window":"09:00-12:00","name":"Ana","totalCents":%d,"ceilingCents":%d,"accepted":true}`, good, days[0], want, want)
	for i := 0; i < 2; i++ {
		if code, out := e.submit(customer, fmt.Sprintf("chave-de-custo-%04d", i), order); code != 201 {
			t.Fatalf("submit %d: %d %+v", i, code, out)
		}
	}
	var list struct{ Orders []struct{ ID string } }
	if w := e.do("GET", "/api/v1/shop/orders", "", a); json.Unmarshal(w.Body.Bytes(), &list) != nil || len(list.Orders) != 2 {
		t.Fatalf("orders: %s", w.Body)
	}
	ids := []string{list.Orders[0].ID, list.Orders[1].ID}
	decide := func(id, action string) {
		t.Helper()
		if w := e.do("POST", "/api/v1/shop/orders/"+id+"/decision", `{"action":"`+action+`"}`, a); w.Code != 200 {
			t.Fatalf("%s: %d %s", action, w.Code, w.Body)
		}
	}
	snapshots := func() (n int) {
		e.admin.QueryRow(t.Context(), `SELECT count(*) FROM order_cost_snapshot`).Scan(&n)
		return n
	}

	// The first order is confirmed before any sheet exists: its cost is unknown, and unknown is not zero.
	decide(ids[0], "confirm")
	var state string
	var cost *int64
	if err := e.admin.QueryRow(t.Context(), `SELECT state, cost_micro FROM order_cost_snapshot WHERE order_id::text = $1`, ids[0]).Scan(&state, &cost); err != nil {
		t.Fatalf("snapshot of the first order: %v", err)
	}
	if state != "unavailable" || cost != nil {
		t.Errorf("no sheets: state %s cost %v", state, cost)
	}

	e.declare(a, "tarte", "", "included")
	// Sheets appear, and the second order is confirmed with them: per tart 15,00 + 4,00 + 3 x 1,00 = 22,00, twice.
	mk := func(attr, option string, cents int) {
		body := fmt.Sprintf(`{"kind":"target","target":{"productId":"tarte","attrId":"%s","optionId":"%s"},"outputQty":"1","outputUnit":"un","manualCostCents":%d,"note":"sem custo nesta opção"}`, attr, option, cents)
		e.sheet("POST", "", body, a, http.StatusCreated)
	}
	e.sheet("POST", "", `{"kind":"target","target":{"productId":"tarte"},"outputQty":"1","outputUnit":"un","manualCostCents":1500}`, a, http.StatusCreated)
	mk("tam", "p", 0)
	mk("tam", "g", 400)
	mk("vela", "v", 100)
	decide(ids[1], "confirm")
	if err := e.admin.QueryRow(t.Context(), `SELECT state, cost_micro FROM order_cost_snapshot WHERE order_id::text = $1`, ids[1]).Scan(&state, &cost); err != nil {
		t.Fatalf("snapshot of the second order: %v", err)
	}
	if state != "complete" || cost == nil || *cost != 44_000_000 {
		t.Fatalf("with sheets: state %s cost %v", state, cost)
	}
	var price, delivery int64
	e.admin.QueryRow(t.Context(), `SELECT price_cents, delivery_cents FROM order_cost_snapshot WHERE order_id::text = $1`, ids[1]).Scan(&price, &delivery)
	if price != want || delivery != 0 {
		t.Errorf("price %d delivery %d, want %d", price, delivery, want)
	}

	// The record is written once: nothing can change or erase it, not even the app's own role.
	var upd, del bool
	e.admin.QueryRow(t.Context(), `SELECT has_table_privilege('mc_app', 'order_cost_snapshot', 'UPDATE'), has_table_privilege('mc_app', 'order_cost_snapshot', 'DELETE')`).Scan(&upd, &del)
	if upd || del {
		t.Errorf("the record can be changed: update %v delete %v", upd, del)
	}
	if snapshots() != 2 {
		t.Errorf("snapshots: %d", snapshots())
	}

	// The overview: two confirmed, one with a complete cost. The margin is told only for that one.
	v := e.overview(a, 200)
	if v.Orders.Confirmed != 2 || v.Orders.Complete != 1 || v.Orders.Unavailable != 1 || v.Orders.WithoutRecord != 0 || v.RevenueCents != 2*want {
		t.Errorf("orders: %+v revenue %d", v.Orders, v.RevenueCents)
	}
	if v.Totals == nil || v.Totals.Orders != 1 || v.Totals.PriceCents != want || v.Totals.CostCents != 4400 {
		t.Fatalf("totals: %+v", v.Totals)
	}
	// Policy of the shop was not saved at the time: no fees, no fixed share. Contribution = result = price - cost.
	if v.Totals.ContributionCents != want-4400 || v.Totals.ResultCents != want-4400 || v.Totals.CMVBps != (4400*10000+want/2)/want {
		t.Errorf("totals: %+v", v.Totals)
	}
	if len(v.Products) != 1 || v.Products[0].ProductID != "tarte" || v.Products[0].Units != 4 || v.Products[0].Lines != 2 || v.Products[0].LinesKnown != 1 || v.Products[0].CostCents != 4400 {
		t.Errorf("products: %+v", v.Products)
	}

	// Saving the policy now changes nothing already kept, and a cancelled order leaves the overview.
	if w := e.do("PUT", "/api/v1/shop/costs/policy", `{"variableRate":"10","fixedCents":500,"revision":0}`, a); w.Code != 200 {
		t.Fatalf("policy: %d %s", w.Code, w.Body)
	}
	var vb int
	e.admin.QueryRow(t.Context(), `SELECT variable_bps FROM order_cost_snapshot WHERE order_id::text = $1`, ids[1]).Scan(&vb)
	if vb != 0 {
		t.Errorf("policy rewrote a kept record: %d", vb)
	}
	decide(ids[1], "cancel")
	if v = e.overview(a, 200); v.Orders.Confirmed != 1 || v.Totals != nil {
		t.Errorf("after cancelling: %+v %+v", v.Orders, v.Totals)
	}

	// Another shop sees none of it.
	if v = e.overview(b, 200); v.Orders.Confirmed != 0 || v.Totals != nil || len(v.Products) != 0 {
		t.Errorf("other shop: %+v", v)
	}
}
