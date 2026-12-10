package httpapi_test

import (
	"encoding/json"
	"fmt"
	"meucake/api/internal/ordering"
	"net/http"
	"strings"
	"sync"
	"testing"
)

type orderReply struct {
	Protocol, Status, Day, Code string
	TotalCents                  int64
}

type availabilityReply struct {
	Open          bool
	Days, Windows []string
}

// publish puts shop A's catalogue on sale and, with points, opens its agenda
// with that capacity on every day.
func (e *env) publish(owner *http.Cookie, points int) {
	e.t.Helper()
	e.catalog("PUT", "", map[string]any{"revision": 0, "document": reviewed(e.t)}, owner, 200)
	e.catalog("POST", "/publish", map[string]any{"revision": 1}, owner, 200)
	if points > 0 {
		body := fmt.Sprintf(`{"capacity":[%d,%d,%d,%d,%d,%d,%d],"windows":["09:00-12:00"],"horizonDays":30,"holdHours":48}`,
			points, points, points, points, points, points, points)
		if w := e.do("PUT", "/api/v1/shop/schedule", body, owner); w.Code != 200 {
			e.t.Fatalf("schedule: %d %s", w.Code, w.Body)
		}
	}
}

func (e *env) customerOf(shop, phone string) *http.Cookie {
	e.t.Helper()
	_, token := e.askLink(shop, phone)
	_, _, cookies := e.open(token)
	return cookies[0]
}

func (e *env) days(c *http.Cookie, selection string) availabilityReply {
	e.t.Helper()
	w := e.do("POST", "/api/v1/public/availability", selection, c)
	var out availabilityReply
	if w.Code != 200 || json.Unmarshal(w.Body.Bytes(), &out) != nil {
		e.t.Fatalf("availability: %d %s", w.Code, w.Body)
	}
	return out
}

// orderBody is a complete one-tier order; total is what the customer saw.
func orderBody(day string, total int64, extra string) string {
	return fmt.Sprintf(`{"selection":%s},"catalogVersion":1,"day":"%s","window":"09:00-12:00","name":"Ana",
		"cakeMessage":"Parabéns","totalCents":%d,"ceilingCents":%d,"accepted":true%s}`,
		oneTier, day, total, total*11/10, extra)
}

func (e *env) submit(c *http.Cookie, key, body string) (int, orderReply) {
	w := e.do("POST", "/api/v1/public/orders", body, c, "Idempotency-Key", key)
	var out orderReply
	_ = json.Unmarshal(w.Body.Bytes(), &out)
	return w.Code, out
}

// price asks the server, as the page does, so the tests do not repeat it.
func (e *env) price(c *http.Cookie) (total, ceiling int64) {
	e.t.Helper()
	w := e.do("POST", "/api/v1/public/price-preview", oneTier+"}", c)
	var out struct {
		TotalCents int64
		Terms      struct{ CeilingCents int64 }
	}
	if w.Code != 200 || json.Unmarshal(w.Body.Bytes(), &out) != nil {
		e.t.Fatalf("price: %d %s", w.Code, w.Body)
	}
	return out.TotalCents, out.Terms.CeilingCents
}

const key1, key2 = "chave-de-envio-0001", "chave-de-envio-0002"

func TestOrderJourney(t *testing.T) {
	e := setup(t)
	a, b := e.login("a@exemplo.test"), e.login("b@exemplo.test")
	e.publish(a, 0)
	customer := e.customerOf("a", ana)
	total, ceiling := e.price(customer)
	body := func(day string) string {
		return strings.Replace(orderBody(day, total, ""), fmt.Sprintf(`"ceilingCents":%d`, total*11/10),
			fmt.Sprintf(`"ceilingCents":%d`, ceiling), 1)
	}

	// Without an agenda the shop takes no orders.
	if got := e.days(customer, oneTier+"}"); got.Open || len(got.Days) != 0 {
		t.Fatalf("no agenda: %+v", got)
	}
	if code, out := e.submit(customer, key1, body("2030-01-01")); code != 409 || out.Code != "SLOT_UNAVAILABLE" {
		t.Errorf("order without agenda: %d %+v", code, out)
	}
	if w := e.do("PUT", "/api/v1/shop/schedule", `{"capacity":[6,6,6,6,6,6,6],"windows":["09:00-12:00"],"horizonDays":30,"holdHours":48}`, a); w.Code != 200 {
		t.Fatalf("schedule: %d %s", w.Code, w.Body)
	}
	days := e.days(customer, oneTier+"}").Days
	if len(days) != 28 { // 30 days ahead, 3 days of notice
		t.Fatalf("%d days: %v", len(days), days)
	}
	day := days[0]

	// What the browser says about price, date or shop is never taken as true.
	for name, c := range map[string]struct{ body, code string }{
		"cheaper":         {strings.Replace(body(day), fmt.Sprintf(`"totalCents":%d`, total), `"totalCents":1`, 1), "PRICE_CHANGED"},
		"old catalogue":   {strings.Replace(body(day), `"catalogVersion":1`, `"catalogVersion":7`, 1), "CATALOG_CHANGED"},
		"too soon":        {body("2020-01-01"), "SLOT_UNAVAILABLE"},
		"unknown time":    {strings.Replace(body(day), "09:00-12:00", "03:00-04:00", 1), "SLOT_UNAVAILABLE"},
		"not accepted":    {strings.Replace(body(day), `"accepted":true`, `"accepted":false`, 1), "VALIDATION_ERROR"},
		"no name":         {strings.Replace(body(day), `"name":"Ana"`, `"name":"  "`, 1), "VALIDATION_ERROR"},
		"incomplete cake": {strings.Replace(body(day), `"frostingId":"chantilly",`, ``, 1), "VALIDATION_ERROR"},
	} {
		if _, out := e.submit(customer, key1, c.body); out.Code != c.code {
			t.Errorf("%s: %q, want %s", name, out.Code, c.code)
		}
	}

	code, first := e.submit(customer, key1, body(day))
	if code != http.StatusCreated || first.Status != "ENVIADO" || len(first.Protocol) != 6 || first.TotalCents != total {
		t.Fatalf("submit: %d %+v", code, first)
	}
	// The second tap of the same button is the same order.
	if code, again := e.submit(customer, key1, body(day)); code != http.StatusOK || again.Protocol != first.Protocol {
		t.Errorf("repeat: %d %+v", code, again)
	}
	if _, out := e.submit(customer, key1, body(days[1])); out.Code != "IDEMPOTENCY_KEY_REUSED" {
		t.Errorf("same key, other order: %+v", out)
	}
	// The owner of the number was told once.
	if len(e.wa.sent) != 1 || !strings.Contains(e.wa.sent[0], ana) || !strings.Contains(e.wa.sent[0], first.Protocol) ||
		strings.Contains(e.wa.sent[0], "Parabéns") {
		t.Errorf("notices: %q", e.wa.sent)
	}

	// Another customer and another shop see nothing of it.
	other := e.customerOf("a", "+5581911112222")
	if w := e.do("GET", "/api/v1/public/orders", "", other); strings.Contains(w.Body.String(), first.Protocol) {
		t.Errorf("another customer sees the order: %s", w.Body)
	}
	if w := e.do("GET", "/api/v1/shop/orders", "", b); w.Code != 200 || strings.Contains(w.Body.String(), first.Protocol) {
		t.Errorf("shop B sees shop A's orders: %d %s", w.Code, w.Body)
	}
	var list struct {
		Orders []struct {
			ID, Protocol, Status string
			Contact              struct{ Name, Phone, CakeMessage string }
			Snapshot             struct {
				Items []struct{ Label, Value string }
				Quote struct{ Allergens struct{ Contains []string } }
			}
		}
	}
	w := e.do("GET", "/api/v1/shop/orders", "", a)
	if json.Unmarshal(w.Body.Bytes(), &list) != nil || len(list.Orders) != 1 {
		t.Fatalf("orders: %s", w.Body)
	}
	got := list.Orders[0]
	if got.Contact.Name != "Ana" || got.Contact.Phone != ana || got.Contact.CakeMessage != "Parabéns" || len(got.Snapshot.Items) < 4 {
		t.Errorf("order in the panel: %s", w.Body)
	}

	decide := func(c *http.Cookie, action string) int {
		return e.do("POST", "/api/v1/shop/orders/"+got.ID+"/decision", `{"action":"`+action+`"}`, c).Code
	}
	if code := decide(b, "confirm"); code != http.StatusNotFound {
		t.Errorf("shop B confirming: %d", code)
	}
	if code := decide(a, "cancel"); code != http.StatusConflict {
		t.Errorf("cancelling what was not confirmed: %d", code)
	}
	if code := decide(a, "confirm"); code != 200 {
		t.Fatalf("confirm: %d", code)
	}
	if code := decide(a, "refuse"); code != http.StatusConflict {
		t.Errorf("refusing a confirmed order: %d", code)
	}
	if len(e.wa.sent) != 2 || !strings.Contains(e.wa.sent[1], "confirmado") {
		t.Errorf("notices: %q", e.wa.sent)
	}

	// What was ordered cannot be rewritten, even by the application's role.
	if _, err := e.admin.Exec(t.Context(), `UPDATE customer_order SET total_cents = 1`); err == nil {
		t.Error("the order's value could be changed")
	}
}

func TestLastPlaceIsSoldOnce(t *testing.T) {
	e := setup(t)
	a := e.login("a@exemplo.test")
	e.publish(a, 1) // one one-tier cake a day
	first, second := e.customerOf("a", ana), e.customerOf("a", "+5581911112222")
	total, ceiling := e.price(first)
	days := e.days(first, oneTier+"}").Days
	body := strings.Replace(orderBody(days[0], total, ""), fmt.Sprintf(`"ceilingCents":%d`, total*11/10),
		fmt.Sprintf(`"ceilingCents":%d`, ceiling), 1)

	var wg sync.WaitGroup
	codes := make([]int, 2)
	for i, c := range []*http.Cookie{first, second} {
		wg.Go(func() { codes[i], _ = e.submit(c, key1, body) })
	}
	wg.Wait()
	if codes[0]+codes[1] != http.StatusCreated+http.StatusConflict {
		t.Fatalf("codes = %v, want one order and one refusal", codes)
	}
	if got := e.days(first, oneTier+"}").Days; got[0] == days[0] {
		t.Errorf("a full day is still offered")
	}

	// A hold that ran out frees the day and can no longer be confirmed.
	e.exec(`UPDATE customer_order SET hold_expires_at = now() - interval '1 second'`)
	if got := e.days(first, oneTier+"}").Days; got[0] != days[0] {
		t.Errorf("the day of an expired hold is not offered")
	}
	var id string
	if err := e.admin.QueryRow(t.Context(), `SELECT id FROM customer_order`).Scan(&id); err != nil {
		t.Fatal(err)
	}
	if w := e.do("POST", "/api/v1/shop/orders/"+id+"/decision", `{"action":"confirm"}`, a); w.Code != http.StatusConflict {
		t.Errorf("confirming an expired order: %d", w.Code)
	}
}

func TestPendingValueNeedsAgreement(t *testing.T) {
	e := setup(t)
	a := e.login("a@exemplo.test")
	e.publish(a, 6)
	customer := e.customerOf("a", ana)
	e.wa.down = true // the order is kept even with WhatsApp off

	selection := oneTier + `,"delivery":true,"zoneId":"outras"}` // fee to be agreed
	w := e.do("POST", "/api/v1/public/price-preview", selection, customer)
	var quote struct {
		TotalCents int64
		Partial    bool
		Terms      struct{ CeilingCents int64 }
	}
	if json.Unmarshal(w.Body.Bytes(), &quote) != nil || !quote.Partial {
		t.Fatalf("quote: %s", w.Body)
	}
	body := fmt.Sprintf(`{"selection":%s,"catalogVersion":1,"day":"%s","window":"09:00-12:00","name":"Ana",
		"totalCents":%d,"ceilingCents":%d,"accepted":true`, selection, e.days(customer, selection).Days[0],
		quote.TotalCents, quote.Terms.CeilingCents)
	if _, out := e.submit(customer, key1, body+"}"); out.Code != "VALIDATION_ERROR" {
		t.Errorf("delivery without address: %+v", out)
	}
	if code, out := e.submit(customer, key2, body+`,"address":"Rua A, 1"}`); code != http.StatusCreated {
		t.Fatalf("submit: %d %+v", code, out)
	}
	var id string
	if err := e.admin.QueryRow(t.Context(), `SELECT id FROM customer_order`).Scan(&id); err != nil {
		t.Fatal(err)
	}
	decide := func(body string) string {
		return e.do("POST", "/api/v1/shop/orders/"+id+"/decision", body, a).Body.String()
	}
	if out := decide(`{"action":"confirm"}`); !strings.Contains(out, "VALUE_NOT_AGREED") {
		t.Errorf("confirm without agreeing: %s", out)
	}
	if out := decide(`{"action":"confirm","agreed":true}`); !strings.Contains(out, `"notified":false`) || !strings.Contains(out, "CONFIRMADO") {
		t.Errorf("confirm: %s", out)
	}
}

func TestWaitingLimitIsOptional(t *testing.T) {
	e := setup(t)
	a := e.login("a@exemplo.test")
	e.publish(a, 6)
	customer := e.customerOf("a", ana)
	total, ceiling := e.price(customer)
	days := e.days(customer, oneTier+"}").Days
	send := func(i int) orderReply {
		body := strings.Replace(orderBody(days[i], total, ""), fmt.Sprintf(`"ceilingCents":%d`, total*11/10),
			fmt.Sprintf(`"ceilingCents":%d`, ceiling), 1)
		_, out := e.submit(customer, fmt.Sprintf("chave-de-envio-%04d", i), body)
		return out
	}
	// Without a limit, any number of orders may wait.
	for i := 0; i < 5; i++ {
		if out := send(i); out.Protocol == "" {
			t.Fatalf("order %d refused without a limit: %+v", i, out)
		}
	}
	// With the limit on (the intended setting), the fourth one is refused.
	ordering.MaxWaiting = 3
	t.Cleanup(func() { ordering.MaxWaiting = 0 })
	w := e.do("POST", "/api/v1/public/orders", strings.Replace(orderBody(days[5], total, ""), fmt.Sprintf(`"ceilingCents":%d`, total*11/10), fmt.Sprintf(`"ceilingCents":%d`, ceiling), 1), customer, "Idempotency-Key", "chave-de-envio-0099")
	if !strings.Contains(w.Body.String(), "TOO_MANY_ORDERS") || !strings.Contains(w.Body.String(), "Você já tem 3 pedidos") {
		t.Errorf("limit on: %s", w.Body)
	}
	if out := send(5); out.Code != "TOO_MANY_ORDERS" {
		t.Errorf("limit on: %+v", out)
	}
}
