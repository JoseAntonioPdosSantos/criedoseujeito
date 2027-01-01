package httpapi_test

import (
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"testing"
	"time"

	"criedoseujeito/api/internal/product"
)

type closingView struct {
	ID                                         string
	From, To                                   string
	OpeningCents, PurchasesCents, ClosingCents int64
	Revision                                   int
	AboveTarget                                bool
	Period                                     struct{ Confirmed, Complete, WithoutRecord int }
	Result                                     struct {
		RealCostCents, RevenueCents      int64
		RealBps, TheoreticalBps, DiffBps *int64
		TheoreticalCostCents, DiffCents  *int64
		Comparable                       bool
		NotComparableReason              string
	}
}

func (e *env) closing(method, path, body string, c *http.Cookie, want int) closingView {
	e.t.Helper()
	w := e.do(method, "/api/v1/shop/costs/closings"+path, body, c)
	if w.Code != want {
		e.t.Fatalf("%s closings%s %s: %d %s", method, path, body, w.Code, w.Body)
	}
	var out closingView
	_ = json.Unmarshal(w.Body.Bytes(), &out)
	return out
}

// The real CMV comes from what the shop typed; the theoretical one from the cost each order kept.
func TestClosingComparesRealAndTheoreticalCMV(t *testing.T) {
	e := setup(t)
	a, b, desk := e.login("a@exemplo.test"), e.login("b@exemplo.test"), e.login("atendente@exemplo.test")
	for _, call := range [][2]string{{"GET", "/closings"}, {"POST", "/closings"}, {"POST", "/closings/preview"}, {"PUT", "/closings/x"}} {
		if w := e.do(call[0], "/api/v1/shop/costs"+call[1], "{}", desk); w.Code != http.StatusForbidden {
			t.Errorf("attendant %v: %d", call, w.Code)
		}
		if w := e.do(call[0], "/api/v1/shop/costs"+call[1], "{}", nil); w.Code != http.StatusUnauthorized {
			t.Errorf("no session %v: %d", call, w.Code)
		}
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
	days := e.days(customer, `{"extras":[{"kind":"configured","productId":"tarte","config":`+good+`}]}`).Days
	want := int64(2 * (3137 + 1291 + 3*473))
	order := fmt.Sprintf(`{"selection":{"delivery":false},"extras":[{"kind":"configured","productId":"tarte","config":%s}],"catalogVersion":1,
		"day":"%s","window":"09:00-12:00","name":"Ana","totalCents":%d,"ceilingCents":%d,"accepted":true}`, good, days[0], want, want)
	for i := 0; i < 2; i++ {
		if code, out := e.submit(customer, fmt.Sprintf("chave-de-fecho-%04d", i), order); code != 201 {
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
	// The first order is confirmed with no sheets (cost unknown); the second after the sheets exist (R$ 44,00).
	decide(ids[0], "confirm")
	e.declare(a, "tarte", "", "included")
	e.sheet("POST", "", `{"kind":"target","target":{"productId":"tarte"},"outputQty":"1","outputUnit":"un","manualCostCents":1500}`, a, http.StatusCreated)
	for _, s := range [][3]any{{"tam", "p", 0}, {"tam", "g", 400}, {"vela", "v", 100}} {
		e.sheet("POST", "", fmt.Sprintf(`{"kind":"target","target":{"productId":"tarte","attrId":"%s","optionId":"%s"},"outputQty":"1","outputUnit":"un","manualCostCents":%d,"note":"sem custo nesta opção"}`, s[0], s[1], s[2]), a, http.StatusCreated)
	}
	decide(ids[1], "confirm")
	// A closing covers days already lived: the orders' day is moved to the past, as the test cannot wait for it.
	if _, err := e.admin.Exec(t.Context(), `ALTER TABLE customer_order DISABLE TRIGGER USER`); err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { _, _ = e.admin.Exec(context.Background(), `ALTER TABLE customer_order ENABLE TRIGGER USER`) })
	if _, err := e.admin.Exec(t.Context(), `UPDATE customer_order SET day = current_date - 3`); err != nil {
		t.Fatal(err)
	}
	from, to := time.Now().AddDate(0, 0, -10).Format("2006-01-02"), time.Now().Format("2006-01-02")
	body := func(opening, purchases, closing int64, rev int) string {
		return fmt.Sprintf(`{"from":"%s","to":"%s","openingCents":%d,"purchasesCents":%d,"closingCents":%d,"note":"semana","reason":"contagem refeita","revision":%d}`, from, to, opening, purchases, closing, rev)
	}

	// Validation is told in words, and nothing is saved by a preview.
	e.closing("POST", "/preview", body(1000, 500, 1600, 0), a, 400) // more stock left than there was
	e.closing("POST", "/preview", `{"from":"2999-01-01","to":"2999-01-02"}`, a, 400)
	// One order has unknown cost: each side shows its own figure, and no difference is claimed.
	v := e.closing("POST", "/preview", body(10000, 5000, 6000, 0), a, 200)
	if v.Period.Confirmed != 2 || v.Period.Complete != 1 || v.Result.Comparable || v.Result.DiffCents != nil || v.Result.NotComparableReason == "" {
		t.Fatalf("partial coverage: %+v", v)
	}
	if v.Result.RealCostCents != 9000 || v.Result.RevenueCents != 2*want || v.Result.TheoreticalCostCents == nil || *v.Result.TheoreticalCostCents != 4400 {
		t.Errorf("figures: %+v", v.Result)
	}
	var n int
	e.admin.QueryRow(t.Context(), `SELECT count(*) FROM cost_closing`).Scan(&n)
	if n != 0 {
		t.Errorf("a preview saved %d closings", n)
	}

	// With the unknown order cancelled, every order left is complete and the two CMVs are comparable.
	decide(ids[0], "cancel")
	v = e.closing("POST", "", body(10000, 5000, 6000, 0), a, 201)
	if v.ID == "" || v.Revision != 1 || !v.Result.Comparable {
		t.Fatalf("saved: %+v", v)
	}
	// R$ 90,00 spent against a revenue of R$ 116,94 is 76,96%; the orders say R$ 44,00, 37,63%; the gap is R$ 46,00.
	if *v.Result.RealBps != 7696 || *v.Result.TheoreticalBps != 3763 || *v.Result.DiffCents != 4600 || *v.Result.DiffBps != 3934 {
		t.Errorf("result: real %d theoretical %d diff %d/%d", *v.Result.RealBps, *v.Result.TheoreticalBps, *v.Result.DiffCents, *v.Result.DiffBps)
	}

	// No overlapping closings; a stale revision is a conflict; an edit raises the revision and keeps history.
	e.closing("POST", "", body(1, 1, 1, 0), a, 400)
	e.closing("PUT", "/"+v.ID, body(10000, 5000, 5000, 0), a, http.StatusConflict)
	e.closing("PUT", "/"+v.ID, body(10000, 5000, 6000, 1)+"", a, 200)
	up := e.closing("PUT", "/"+v.ID, body(10000, 5000, 7000, 2), a, 200)
	if up.Revision != 3 || up.Result.RealCostCents != 8000 {
		t.Errorf("edit: %+v", up)
	}
	var hist, audit int
	e.admin.QueryRow(t.Context(), `SELECT count(*) FROM cost_closing_history`).Scan(&hist)
	e.admin.QueryRow(t.Context(), `SELECT count(*) FROM audit_log WHERE action = 'COST_CLOSING_SAVED'`).Scan(&audit)
	if hist != 3 || audit != 3 {
		t.Errorf("history %d audit %d", hist, audit)
	}
	var listed struct{ Closings []closingView }
	if w := e.do("GET", "/api/v1/shop/costs/closings", "", a); json.Unmarshal(w.Body.Bytes(), &listed) != nil || len(listed.Closings) != 1 || listed.Closings[0].Revision != 3 {
		t.Errorf("list: %d %s", w.Code, w.Body)
	}

	// Another shop sees none of it and cannot touch it.
	if w := e.do("GET", "/api/v1/shop/costs/closings", "", b); w.Code != 200 || json.Unmarshal(w.Body.Bytes(), &listed) != nil || len(listed.Closings) != 0 {
		t.Errorf("other shop: %d %s", w.Code, w.Body)
	}
	e.closing("PUT", "/"+v.ID, body(1, 1, 1, 3), b, http.StatusNotFound)
}
