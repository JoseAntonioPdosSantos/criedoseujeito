package httpapi_test

import (
	"encoding/json"
	"net/http"
	"strings"
	"testing"
	"time"
)

type billingShop struct {
	Slug, Billing, PeriodEnd string
	Orders30                 int
	SoldCents30              int64
}

func (e *env) adminShops(c *http.Cookie, query string) map[string]billingShop {
	e.t.Helper()
	var list struct{ Shops []billingShop }
	w := e.do("GET", "/api/v1/admin/shops"+query, "", c)
	if w.Code != 200 || json.Unmarshal(w.Body.Bytes(), &list) != nil {
		e.t.Fatalf("shops: %d %s", w.Code, w.Body)
	}
	out := map[string]billingShop{}
	for _, s := range list.Shops {
		out[s.Slug] = s
	}
	return out
}

func TestBillingAndSalesForThePlatform(t *testing.T) {
	e := setup(t)
	e.newUser("chefe@exemplo.test")
	e.exec(`INSERT INTO platform_admin (user_id) SELECT id FROM app_user WHERE email = 'chefe@exemplo.test'`)
	c := adminCookie(t, e, "chefe@exemplo.test")
	id := e.ids["a"]

	// A free subscription has nothing to try or to owe (decision 0050).
	if got := e.adminShops(c, "")["loja-a"].Billing; got != "EM_DIA" {
		t.Errorf("a free shop: %s", got)
	}
	// A paid one starts on a 14-day trial.
	e.exec(`UPDATE subscription SET price_cents = 4900`)
	shops := e.adminShops(c, "")
	if shops["loja-a"].Billing != "TESTE" || shops["loja-b"].Billing != "TESTE" {
		t.Fatalf("new shops: %+v", shops)
	}
	want := time.Now().AddDate(0, 0, 14).Format("2006-01-02")
	if got := shops["loja-a"].PeriodEnd; got != want && got != time.Now().AddDate(0, 0, 13).Format("2006-01-02") && got != time.Now().AddDate(0, 0, 15).Format("2006-01-02") {
		t.Errorf("trial ends %s, want about %s", got, want)
	}

	// A payment pays the period and moves the due date by months.
	w := e.do("POST", "/api/v1/admin/shops/"+id+"/payments", `{"amountCents":4900,"months":2,"note":"pix"}`, c)
	var paid struct{ PeriodEnd string }
	if w.Code != 200 || json.Unmarshal(w.Body.Bytes(), &paid) != nil || paid.PeriodEnd == "" {
		t.Fatalf("payment: %d %s", w.Code, w.Body)
	}
	if got := e.adminShops(c, "")["loja-a"]; got.Billing != "EM_DIA" || got.PeriodEnd != paid.PeriodEnd {
		t.Errorf("after the payment: %+v", got)
	}
	for _, bad := range []string{`{"amountCents":100,"months":0}`, `{"amountCents":-1,"months":1}`, `{"amountCents":1,"months":99}`} {
		if w := e.do("POST", "/api/v1/admin/shops/"+id+"/payments", bad, c); w.Code != http.StatusBadRequest {
			t.Errorf("payment %s: %d", bad, w.Code)
		}
	}

	// Past due: inside the grace days it is late; beyond them, in default.
	set := func(end string, grace int) {
		body := `{"planCode":"inicial","priceCents":4900,"state":"PAGA","periodEnd":"` + end + `","graceDays":` + string(rune('0'+grace)) + `}`
		if w := e.do("PUT", "/api/v1/admin/shops/"+id+"/subscription", body, c); w.Code != http.StatusNoContent {
			t.Fatalf("subscription: %d %s", w.Code, w.Body)
		}
	}
	day := func(n int) string { return time.Now().AddDate(0, 0, n).Format("2006-01-02") }
	set(day(-2), 5)
	if got := e.adminShops(c, "")["loja-a"].Billing; got != "EM_ATRASO" {
		t.Errorf("2 days late with 5 of grace: %s", got)
	}
	set(day(-9), 5)
	if got := e.adminShops(c, "")["loja-a"].Billing; got != "INADIMPLENTE" {
		t.Errorf("9 days late with 5 of grace: %s", got)
	}
	if got := e.adminShops(c, "?billing=EM_DEBITO"); len(got) != 1 || got["loja-a"].Slug == "" {
		t.Errorf("filter in default: %+v", got)
	}
	// A payment after the due date counts from today.
	w = e.do("POST", "/api/v1/admin/shops/"+id+"/payments", `{"amountCents":4900,"months":1}`, c)
	if w.Code != 200 || e.adminShops(c, "")["loja-a"].Billing != "EM_DIA" {
		t.Errorf("paying a late shop: %d %s", w.Code, w.Body)
	}
	for _, bad := range []string{`{"planCode":"","priceCents":1,"state":"PAGA","periodEnd":"2030-01-01","graceDays":1}`,
		`{"planCode":"inicial","priceCents":1,"state":"VIP","periodEnd":"2030-01-01","graceDays":1}`,
		`{"planCode":"inicial","priceCents":1,"state":"PAGA","periodEnd":"ontem","graceDays":1}`,
		`{"planCode":"inicial","priceCents":1,"state":"PAGA","periodEnd":"2030-01-01","graceDays":999}`} {
		if w := e.do("PUT", "/api/v1/admin/shops/"+id+"/subscription", bad, c); w.Code != http.StatusBadRequest {
			t.Errorf("subscription %s: %d", bad, w.Code)
		}
	}
	if w := e.do("POST", "/api/v1/admin/shops/00000000-0000-0000-0000-000000000000/payments", `{"amountCents":1,"months":1}`, c); w.Code != http.StatusNotFound {
		t.Errorf("payment to nobody: %d", w.Code)
	}
	if w := e.do("GET", "/api/v1/admin/shops/nao-e-id", "", c); w.Code != http.StatusNotFound {
		t.Errorf("detail of nobody: %d", w.Code)
	}

	// Sales: an order counts when sent, and its value when confirmed; a
	// cancellation takes it back. The platform reads totals only.
	owner := e.login("a@exemplo.test")
	e.publish(owner, 6)
	customer := e.customerOf("a", ana)
	days := e.days(customer, cakeQuery(oneTier)).Days
	sent := e.place(customer, key1, days[0])
	if got := e.adminShops(c, "")["loja-a"]; got.Orders30 != 1 || got.SoldCents30 != 0 {
		t.Errorf("a sent order: %+v", got)
	}
	var orderID string
	for _, o := range e.orders(owner) {
		orderID = o.ID
	}
	decide := func(action string) {
		if w := e.do("POST", "/api/v1/shop/orders/"+orderID+"/decision", `{"action":"`+action+`"}`, owner); w.Code != 200 {
			t.Fatalf("%s: %d %s", action, w.Code, w.Body)
		}
	}
	decide("confirm")
	if got := e.adminShops(c, "")["loja-a"]; got.Orders30 != 1 || got.SoldCents30 != sent.TotalCents || got.SoldCents30 == 0 {
		t.Errorf("a confirmed order: %+v (order %+v)", got, sent)
	}
	decide("cancel")
	if got := e.adminShops(c, "")["loja-a"]; got.Orders30 != 1 || got.SoldCents30 != 0 {
		t.Errorf("a cancelled order: %+v", got)
	}
	if got := e.adminShops(c, "")["loja-b"]; got.Orders30 != 0 {
		t.Errorf("shop B has no orders: %+v", got)
	}

	var sum struct {
		Billing    map[string]int
		MonthlyCts int64 `json:"monthlyCents"`
		Orders30   int
		Days       []struct{ Day string }
	}
	w = e.do("GET", "/api/v1/admin/summary", "", c)
	if w.Code != 200 || json.Unmarshal(w.Body.Bytes(), &sum) != nil || sum.Billing["EM_DIA"] != 1 || sum.Billing["TESTE"] != 1 ||
		sum.MonthlyCts != 4900 || sum.Orders30 != 1 || len(sum.Days) != 30 {
		t.Errorf("summary: %d %s", w.Code, w.Body)
	}
	var detail struct {
		Billing  string
		Payments []struct{ AmountCents int64 }
		Days     []struct{ Orders int }
	}
	w = e.do("GET", "/api/v1/admin/shops/"+id, "", c)
	if w.Code != 200 || json.Unmarshal(w.Body.Bytes(), &detail) != nil || len(detail.Payments) != 2 || len(detail.Days) != 30 {
		t.Errorf("detail: %d %s", w.Code, w.Body)
	}

	// A shop's own session and the app role cannot touch any of it.
	for _, p := range []string{"/api/v1/admin/summary", "/api/v1/admin/shops/" + id} {
		if w := e.do("GET", p, "", owner); w.Code != http.StatusUnauthorized {
			t.Errorf("shop session on %s: %d", p, w.Code)
		}
	}
	if w := e.do("POST", "/api/v1/admin/shops/"+id+"/payments", `{"amountCents":1,"months":1}`, owner); w.Code != http.StatusUnauthorized {
		t.Errorf("shop paying itself: %d", w.Code)
	}
	for _, q := range []string{
		`INSERT INTO payment (tenant_id, amount_cents, months, paid_until) VALUES ($1, 1, 1, now())`,
		`UPDATE subscription SET state = 'PAGA'`,
		`INSERT INTO shop_daily (tenant_id, day) VALUES ($1, now())`,
	} {
		args := []any{}
		if strings.Contains(q, "$1") {
			args = append(args, id)
		}
		if _, err := e.pool.Exec(t.Context(), q, args...); err == nil {
			t.Errorf("the app role wrote directly: %s", q)
		}
	}
}
