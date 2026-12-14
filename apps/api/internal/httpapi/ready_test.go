package httpapi_test

import (
	"encoding/json"
	"fmt"
	"net/http"
	"strings"
	"testing"
)

type readyScreen struct {
	Open  bool
	Items []struct {
		ID                       string
		Name                     string
		PriceCents               int64
		Quantity, Reserved, Left int
	}
}

func (e *env) ready(method, path, body string, c *http.Cookie, want int) readyScreen {
	e.t.Helper()
	w := e.do(method, path, body, c)
	var out readyScreen
	if w.Code != want || (want == 200 && json.Unmarshal(w.Body.Bytes(), &out) != nil) {
		e.t.Fatalf("%s %s: %d %s", method, path, w.Code, w.Body)
	}
	return out
}

func (e *env) reserve(c *http.Cookie, key, item string, quantity int, total int64) (int, orderReply) {
	body := fmt.Sprintf(`{"items":[{"id":"%s","quantity":%d}],"name":"Ana","totalCents":%d,"accepted":true}`, item, quantity, total)
	w := e.do("POST", "/api/v1/public/ready/orders", body, c, "Idempotency-Key", key)
	var out orderReply
	_ = json.Unmarshal(w.Body.Bytes(), &out)
	return w.Code, out
}

func TestReadyMadeSales(t *testing.T) {
	e := setup(t)
	a, b := e.login("a@exemplo.test"), e.login("b@exemplo.test")
	e.publish(a, 1) // one order a day fits in the agenda
	ana, other := e.customerOf("a", ana), e.customerOf("a", "+5581911112222")

	// An item needs its allergens checked before it is sold.
	item := `{"name":"Bolo de chocolate (M)","priceCents":6000,"contains":["gluten","ovos"],"mayContain":["leite"]`
	e.ready("POST", "/api/v1/shop/ready/items", item+`}`, a, 422)
	screen := e.ready("POST", "/api/v1/shop/ready/items", item+`,"reviewed":true}`, a, 200)
	id := screen.Items[0].ID
	move := func(delta int) readyScreen {
		return e.ready("POST", "/api/v1/shop/ready/stock", fmt.Sprintf(`{"itemId":"%s","delta":%d}`, id, delta), a, 200)
	}
	if got := move(3).Items[0]; got.Quantity != 3 || got.Left != 3 {
		t.Fatalf("stock: %+v", got)
	}

	// Closed until the shop opens the day.
	if got := e.ready("GET", "/api/v1/public/ready", "", ana, 200); got.Open || len(got.Items) != 0 {
		t.Errorf("closed day: %+v", got)
	}
	if code, out := e.reserve(ana, key1, id, 1, 6000); code != 409 || out.Code != "SALES_CLOSED" {
		t.Errorf("reserve on a closed day: %d %+v", code, out)
	}
	e.ready("PUT", "/api/v1/shop/ready/day", `{"open":true,"closes":"23:59","holdMinutes":60}`, a, 200)
	if got := e.ready("GET", "/api/v1/public/ready", "", ana, 200); !got.Open || got.Items[0].Left != 3 || got.Items[0].Quantity != 0 {
		t.Errorf("open day: %+v", got)
	}

	// Neither the price nor the quantity is taken from the browser.
	if code, out := e.reserve(ana, key1, id, 2, 1); code != 409 || out.Code != "PRICE_CHANGED" {
		t.Errorf("cheaper: %d %+v", code, out)
	}
	if code, out := e.reserve(ana, key1, id, 4, 24000); code != 409 || out.Code != "SOLD_OUT" {
		t.Errorf("too many: %d %+v", code, out)
	}
	code, first := e.reserve(ana, key1, id, 2, 12000)
	if code != 201 || first.Status != "ENVIADO" || first.TotalCents != 12000 {
		t.Fatalf("reserve: %d %+v", code, first)
	}
	if code, again := e.reserve(ana, key1, id, 2, 12000); code != 200 || again.Protocol != first.Protocol {
		t.Errorf("repeat: %d %+v", code, again)
	}
	if code, out := e.reserve(other, key2, id, 2, 12000); code != 409 || out.Code != "SOLD_OUT" {
		t.Errorf("the reserved ones are not sold twice: %d %+v", code, out)
	}
	// A sale over the counter never eats into what is reserved.
	if got := move(-5).Items[0]; got.Quantity != 2 || got.Reserved != 2 || got.Left != 0 {
		t.Errorf("counter: %+v", got)
	}

	// The shop sees it with its other orders, and it takes nothing from the agenda.
	w := e.do("GET", "/api/v1/shop/orders", "", a)
	if body := w.Body.String(); !strings.Contains(body, `"kind":"PRONTA"`) || !strings.Contains(body, "Bolo de chocolate (M)") || !strings.Contains(body, "até 23:59") {
		t.Errorf("orders: %s", body)
	}
	if days := e.days(other, cakeQuery(oneTier)).Days; len(days) == 0 {
		t.Error("a ready-made reservation filled the production agenda")
	}
	// Refusing gives the stock back.
	var list struct{ Orders []struct{ ID string } }
	_ = json.Unmarshal(w.Body.Bytes(), &list)
	if w := e.do("POST", "/api/v1/shop/orders/"+list.Orders[0].ID+"/decision", `{"action":"refuse"}`, a); w.Code != 200 {
		t.Fatalf("refuse: %d %s", w.Code, w.Body)
	}
	if got := e.ready("GET", "/api/v1/shop/ready", "", a, 200).Items[0]; got.Reserved != 0 || got.Left != 2 {
		t.Errorf("after refusing: %+v", got)
	}

	// Another shop sees none of it and cannot touch it.
	if got := e.ready("GET", "/api/v1/shop/ready", "", b, 200); len(got.Items) != 0 {
		t.Errorf("shop B: %+v", got)
	}
	e.ready("POST", "/api/v1/shop/ready/stock", fmt.Sprintf(`{"itemId":"%s","delta":1}`, id), b, 404)
}
