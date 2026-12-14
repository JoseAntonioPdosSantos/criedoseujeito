package httpapi_test

import (
	"encoding/json"
	"fmt"
	"slices"
	"strings"
	"testing"

	"criedoseujeito/api/internal/product"
)

// tarte is a product the shop built itself: one required question, one optional
// per-unit one. Its prices are odd numbers so a leak into a page is easy to see.
func tarte() product.Type {
	price := func(v int64) *int64 { return &v }
	return product.Type{
		ID: "tarte", Name: "Torta de limão", Active: true, BaseCents: price(3137),
		Quantity: product.Quantity{Min: 1, Max: 5, Step: 1},
		Groups:   []product.Group{{ID: "g", Name: "Torta", Position: 1}},
		Attributes: []product.Attribute{
			{ID: "tam", GroupID: "g", Name: "Tamanho", Active: true, Position: 1, Interaction: product.Single, Required: true,
				Options: []product.Option{
					{ID: "p", Name: "Pequena", Active: true, Position: 1, Charge: product.Fixed, PriceCents: price(0)},
					{ID: "g", Name: "Grande", Active: true, Position: 2, Charge: product.Fixed, PriceCents: price(1291)},
				}},
			{ID: "vela", GroupID: "g", Name: "Velas", Active: true, Position: 2, Interaction: product.Multi, Max: 1,
				Options: []product.Option{
					{ID: "v", Name: "Vela de número", Active: true, Position: 1, Charge: product.PerUnit, PriceCents: price(473), MaxQuantity: 4},
				}},
		},
	}
}

func TestOrderOfAProductTheShopBuilt(t *testing.T) {
	e := setup(t)
	a := e.login("a@exemplo.test")
	d := bakery(t)
	d.ProductTypes = []product.Type{tarte()}
	e.catalog("PUT", "", map[string]any{"revision": 0, "document": d}, a, 200)
	e.catalog("POST", "/publish", map[string]any{"revision": 1}, a, 200)
	if w := e.do("PUT", "/api/v1/shop/schedule", `{"capacity":[9,9,9,9,9,9,9],"windows":["09:00-12:00"],"horizonDays":30,"holdHours":48}`, a); w.Code != 200 {
		t.Fatalf("schedule: %d %s", w.Code, w.Body)
	}
	customer := e.customerOf("a", ana)

	// Customers get the questions and the choices, never the prices.
	w := e.do("GET", "/api/v1/public/catalog", "", customer)
	body := w.Body.String()
	if w.Code != 200 || !strings.Contains(body, "Torta de limão") || !strings.Contains(body, "Vela de número") {
		t.Fatalf("public catalogue: %d %s", w.Code, body)
	}
	for _, leak := range []string{"3137", "1291", "473"} {
		if strings.Contains(body, leak) {
			t.Errorf("price %s leaked to the customer", leak)
		}
	}

	line := func(config string) string {
		return `{"extras":[{"kind":"configured","productId":"tarte","config":` + config + `}]}`
	}
	good := `{"quantity":2,"answers":[{"attr":"tam","options":[{"id":"g"}]},{"attr":"vela","options":[{"id":"v","quantity":3}]}]}`
	var priced struct {
		Cart struct {
			TotalCents int64
			Complete   bool
			Extras     []struct {
				Title   string
				Details []struct{ Label, Value string }
			}
		}
	}
	w = e.do("POST", "/api/v1/public/price-preview", line(good), customer)
	if w.Code != 200 || json.Unmarshal(w.Body.Bytes(), &priced) != nil {
		t.Fatalf("price: %d %s", w.Code, w.Body)
	}
	// Each of the 2 tortas costs 31,37 base + 12,91 grande + 3 velas de 4,73.
	want := int64(2 * (3137 + 1291 + 3*473))
	if priced.Cart.TotalCents != want || !priced.Cart.Complete || len(priced.Cart.Extras) != 1 {
		t.Fatalf("cart: %+v, want total %d", priced.Cart, want)
	}

	// Missing the required answer is incomplete; an option that does not exist is refused.
	w = e.do("POST", "/api/v1/public/price-preview", line(`{"quantity":1,"answers":[]}`), customer)
	var inc struct{ Cart struct{ Complete bool } }
	_ = json.Unmarshal(w.Body.Bytes(), &inc)
	if w.Code != 200 || inc.Cart.Complete {
		t.Errorf("an unanswered required question must be incomplete: %d %s", w.Code, w.Body)
	}
	if w := e.do("POST", "/api/v1/public/price-preview", line(`{"quantity":1,"answers":[{"attr":"tam","options":[{"id":"gigante"}]}]}`), customer); w.Code != 422 {
		t.Errorf("unknown option: %d %s", w.Code, w.Body)
	}
	if w := e.do("POST", "/api/v1/public/price-preview", `{"extras":[{"kind":"configured","productId":"outra","config":{"quantity":1}}]}`, customer); w.Code != 422 {
		t.Errorf("unknown product: %d %s", w.Code, w.Body)
	}

	days := e.days(customer, line(good)).Days
	if len(days) == 0 {
		t.Fatal("no days for the order")
	}
	order := func(total int64) string {
		return fmt.Sprintf(`{"selection":{"delivery":false},"extras":[{"kind":"configured","productId":"tarte","config":%s}],"catalogVersion":1,
			"day":"%s","window":"09:00-12:00","name":"Ana","totalCents":%d,"ceilingCents":%d,"accepted":true}`, good, days[0], total, total)
	}
	if code, out := e.submit(customer, key1, order(1)); code != 409 || out.Code != "PRICE_CHANGED" {
		t.Errorf("wrong price: %d %+v", code, out)
	}
	if code, out := e.submit(customer, key2, order(want)); code != 201 || out.TotalCents != want {
		t.Fatalf("submit: %d %+v", code, out)
	}
	// A product with no production points still takes a place in the day.
	if w := e.do("PUT", "/api/v1/shop/schedule", `{"capacity":[1,1,1,1,1,1,1],"windows":["09:00-12:00"],"horizonDays":30,"holdHours":48}`, a); w.Code != 200 {
		t.Fatalf("schedule: %d %s", w.Code, w.Body)
	}
	if left := e.days(customer, line(good)).Days; slices.Contains(left, days[0]) {
		t.Errorf("a full day is still offered: %v", left)
	}
	if code, out := e.submit(customer, "chave-de-envio-0003", order(want)); code != 409 || out.Code != "SLOT_UNAVAILABLE" {
		t.Errorf("an order over the day's limit: %d %+v", code, out)
	}

	// The shop keeps what was chosen, in words and with the prices of that day.
	var list struct {
		Orders []struct {
			Snapshot struct {
				Items  []struct{ Label, Value string }
				Extras []struct {
					Snapshot struct{ Product string }
				}
			}
		}
	}
	w = e.do("GET", "/api/v1/shop/orders", "", a)
	if w.Code != 200 || json.Unmarshal(w.Body.Bytes(), &list) != nil || len(list.Orders) != 1 {
		t.Fatalf("orders: %d %s", w.Code, w.Body)
	}
	s := list.Orders[0].Snapshot
	if len(s.Extras) != 1 || s.Extras[0].Snapshot.Product != "Torta de limão" || len(s.Items) < 3 {
		t.Errorf("snapshot: %+v", s)
	}
}

// A price list by flavour and size, saved in the panel, prices the order and
// never reaches the customer.
func TestOrderPricedByFlavourAndSize(t *testing.T) {
	e := setup(t)
	a := e.login("a@exemplo.test")
	v := func(c int64) *int64 { return &c }
	size := func(id, name string, grams int, byWeight bool) product.Option {
		return product.Option{ID: id, Name: name, Active: true, Charge: product.Fixed, PriceCents: v(0), WeightG: grams, ByWeight: byWeight}
	}
	ty := product.Type{ID: "trad", Name: "Bolo da casa", Active: true,
		Groups: []product.Group{{ID: "g", Name: "Bolo"}},
		Attributes: []product.Attribute{
			{ID: "tam", GroupID: "g", Name: "Tamanho", Active: true, Position: 1, Interaction: product.Size, Required: true,
				Options: []product.Option{size("p", "Pequeno", 0, false), size("kg2", "2 kg", 2000, true)}},
			{ID: "sabor", GroupID: "g", Name: "Sabor", Active: true, Position: 2, Interaction: product.Single, Required: true,
				Options: []product.Option{{ID: "coco", Name: "Coco", Active: true, Charge: product.BySize,
					Prices: map[string]product.Price{"p": {Cents: v(3137)}, product.ByKilo: {Cents: v(4111)}}}}},
		}}
	d := bakery(t)
	d.ProductTypes = []product.Type{ty}
	e.catalog("PUT", "", map[string]any{"revision": 0, "document": d}, a, 200)
	e.catalog("POST", "/publish", map[string]any{"revision": 1}, a, 200)
	customer := e.customerOf("a", ana)

	w := e.do("GET", "/api/v1/public/catalog", "", customer)
	if body := w.Body.String(); w.Code != 200 || !strings.Contains(body, "Coco") || strings.Contains(body, "3137") || strings.Contains(body, "4111") {
		t.Fatalf("public catalogue: %d %s", w.Code, body)
	}
	for size, want := range map[string]int64{"p": 3137, "kg2": 8222} {
		w = e.do("POST", "/api/v1/public/price-preview", `{"extras":[{"kind":"configured","productId":"trad","config":{"quantity":1,"answers":[{"attr":"tam","options":[{"id":"`+
			size+`"}]},{"attr":"sabor","options":[{"id":"coco"}]}]}}]}`, customer)
		var out struct {
			Cart struct {
				TotalCents int64
				Complete   bool
			}
		}
		if w.Code != 200 || json.Unmarshal(w.Body.Bytes(), &out) != nil || out.Cart.TotalCents != want || !out.Cart.Complete {
			t.Errorf("%s: %d %s", size, w.Code, w.Body)
		}
	}
}
