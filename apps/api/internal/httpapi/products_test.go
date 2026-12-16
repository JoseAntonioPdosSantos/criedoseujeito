package httpapi_test

import (
	"encoding/json"
	"fmt"
	"strings"
	"testing"

	"criedoseujeito/api/internal/catalog"
	"criedoseujeito/api/internal/product"
)

func cents(v int64) *int64 { return &v }

// bakery is the festive catalogue of the tests plus the other products.
func bakery(t *testing.T) catalog.Document {
	d := reviewed(t)
	d.Products.Enabled = []string{catalog.FestiveCake, catalog.SimpleCake, catalog.SavoryPack, catalog.Item}
	d.Simple.Flavors = []catalog.Entry{{ID: "fuba", Name: "Fubá", Active: true, Edible: true, Reviewed: true, Contains: []string{"gluten", "ovos"}}}
	d.Simple.Sizes = []catalog.Entry{{ID: "p", Name: "Pequeno", Active: true, PriceCents: cents(2500), Slices: 8}}
	d.Simple.Toppings = []catalog.Entry{{ID: "choc", Name: "Chocolate", Active: true, PriceCents: cents(500), Edible: true, Reviewed: true, Contains: []string{"leite"}}}
	d.Savory.PriceCents = cents(12000)
	d.Savory.StepPerKind = 25
	d.Savory.Kinds = []catalog.Entry{
		{ID: "coxinha", Name: "Coxinha", Active: true, Edible: true, Reviewed: true, Contains: []string{"gluten"}},
		{ID: "empada", Name: "Empada", Active: true, Edible: true, Reviewed: true, Contains: []string{"gluten", "leite"}},
	}
	d.Shelf.Items = []catalog.Entry{{ID: "pao", Name: "Pão", Active: true, PriceCents: cents(150), Min: 6, Step: 6, Max: 60}}
	return d
}

const hundred = `{"kind":"configured","productId":"cento-de-salgados","config":{"quantity":100,"answers":[{"attr":"salgados","options":[{"id":"coxinha","quantity":50},{"id":"empada","quantity":50}]}]}}`
const simple = `{"kind":"configured","productId":"bolo-simples","config":{"quantity":1,"answers":[{"attr":"sabor","options":[{"id":"fuba"}]},{"attr":"tamanho","options":[{"id":"p"}]},{"attr":"cobertura","options":[{"id":"choc"}]}]}}`

func TestOrderWithSeveralProducts(t *testing.T) {
	e := setup(t)
	a := e.login("a@exemplo.test")
	e.catalog("PUT", "", map[string]any{"revision": 0, "document": bakery(t)}, a, 200)
	e.catalog("POST", "/publish", map[string]any{"revision": 1}, a, 200)
	if w := e.do("PUT", "/api/v1/shop/schedule", `{"capacity":[9,9,9,9,9,9,9],"windows":["09:00-12:00"],"horizonDays":30,"holdHours":48}`, a); w.Code != 200 {
		t.Fatalf("schedule: %d %s", w.Code, w.Body)
	}
	customer := e.customerOf("a", ana)

	// The public catalogue offers the products without their prices.
	w := e.do("GET", "/api/v1/public/catalog", "", customer)
	if w.Code != 200 || strings.Contains(w.Body.String(), "12000") || !strings.Contains(w.Body.String(), `"cento-de-salgados"`) {
		t.Fatalf("public catalogue: %d %s", w.Code, w.Body)
	}

	// Savoury pack and a simple cake, no festive cake: the server prices it.
	body := `{"extras":[` + hundred + `,` + simple + `]}`
	var priced struct {
		CatalogVersion int
		Cart           struct {
			TotalCents int64
			Complete   bool
			Points     int
			Extras     []struct{ TotalCents int64 }
		}
	}
	w = e.do("POST", "/api/v1/public/price-preview", body, customer)
	if w.Code != 200 || json.Unmarshal(w.Body.Bytes(), &priced) != nil {
		t.Fatalf("price: %d %s", w.Code, w.Body)
	}
	if priced.Cart.TotalCents != 12000+3000 || !priced.Cart.Complete || len(priced.Cart.Extras) != 2 {
		t.Fatalf("cart: %+v", priced.Cart)
	}

	// Half a pack is refused by the server, whatever the page says.
	half := `{"extras":[{"kind":"configured","productId":"cento-de-salgados","config":{"quantity":100,"answers":[{"attr":"salgados","options":[{"id":"coxinha","quantity":50}]}]}}]}`
	w = e.do("POST", "/api/v1/public/price-preview", half, customer)
	var inc struct{ Cart struct{ Complete bool } }
	_ = json.Unmarshal(w.Body.Bytes(), &inc)
	if w.Code != 200 || inc.Cart.Complete {
		t.Fatalf("half pack must be incomplete: %d %s", w.Code, w.Body)
	}

	days := e.days(customer, body).Days
	if len(days) == 0 {
		t.Fatal("no days for the cart")
	}
	order := func(total int64, extras string) string {
		return fmt.Sprintf(`{"selection":{"delivery":false},"extras":%s,"catalogVersion":1,"day":"%s","window":"09:00-12:00",
			"name":"Ana","totalCents":%d,"ceilingCents":%d,"accepted":true}`, extras, days[0], total, total)
	}
	extras := `[` + hundred + `,` + simple + `]`

	if code, out := e.submit(customer, key1, order(1, extras)); code != 409 || out.Code != "PRICE_CHANGED" {
		t.Errorf("wrong price: %d %+v", code, out)
	}
	if code, out := e.submit(customer, key1, order(12000, `[`+strings.Replace(hundred, `"quantity":50},{"id":"empada","quantity":50`, `"quantity":50},{"id":"empada","quantity":25`, 1)+`]`)); code != 422 {
		t.Errorf("an incomplete pack must not be sent: %d %+v", code, out)
	}
	code, out := e.submit(customer, key2, order(15000, extras))
	if code != 201 || out.TotalCents != 15000 {
		t.Fatalf("submit: %d %+v", code, out)
	}

	// An order of other products has no tiers: the catalogue still opens for everyone.
	if w := e.do("GET", "/api/v1/public/catalog", "", customer); w.Code != 200 {
		t.Fatalf("public catalogue after an order of other products: %d %s", w.Code, w.Body)
	}

	// The owner sees the lines and the allergens of everything in the order.
	var list struct {
		Orders []struct {
			Snapshot struct {
				Items []struct{ Label, Value string }
				Quote struct {
					Allergens struct{ Contains []string }
				}
				Extras []json.RawMessage
			}
		}
	}
	w = e.do("GET", "/api/v1/shop/orders", "", a)
	if w.Code != 200 || json.Unmarshal(w.Body.Bytes(), &list) != nil || len(list.Orders) != 1 {
		t.Fatalf("orders: %d %s", w.Code, w.Body)
	}
	o := list.Orders[0].Snapshot
	if len(o.Extras) != 2 || len(o.Items) < 4 {
		t.Errorf("snapshot lines: %+v", o)
	}
	if got := strings.Join(o.Quote.Allergens.Contains, ","); !strings.Contains(got, "gluten") || !strings.Contains(got, "leite") || !strings.Contains(got, "ovos") {
		t.Errorf("allergens of the whole order: %q", got)
	}
}

func TestCatalogueOfOtherProductsMustBeComplete(t *testing.T) {
	e := setup(t)
	a := e.login("a@exemplo.test")
	d := bakery(t)
	d.Savory.PriceCents = nil
	d.Simple.Flavors[0].Reviewed = false
	e.catalog("PUT", "", map[string]any{"revision": 0, "document": d}, a, 200)
	w := e.do("POST", "/api/v1/shop/catalog/publish", `{"revision":1}`, a)
	if w.Code != 400 || !strings.Contains(w.Body.String(), "defina de onde vem o preço") || !strings.Contains(w.Body.String(), "revise os alergênicos") {
		t.Fatalf("publish: %d %s", w.Code, w.Body)
	}
}

// The same product twice, even in other case or with other spaces, never
// reaches the draft: the shop is told which name is repeated.
func TestTheSameProductTwiceNeverReachesTheDraft(t *testing.T) {
	e := setup(t)
	a := e.login("a@exemplo.test")
	d := bakery(t)
	list, err := product.Templates()
	if err != nil {
		t.Fatal(err)
	}
	d.AddModel(catalog.Model{Key: list[0].Key, Name: list[0].Name, Version: list[0].Version, Type: list[0].Type})
	twin := d.ProductTypes[0]
	twin.ID, twin.Name = twin.ID+"-copia", "  "+strings.ToUpper(twin.Name)+" "
	d.ProductTypes = append(d.ProductTypes, twin)
	w := e.do("PUT", "/api/v1/shop/catalog", mustJSON(map[string]any{"revision": 0, "document": d}), a)
	if w.Code != 400 || !strings.Contains(w.Body.String(), "produto repetido") {
		t.Fatalf("a repeated product was accepted: %d %s", w.Code, w.Body)
	}
	d.ProductTypes = d.ProductTypes[:len(d.ProductTypes)-1]
	e.catalog("PUT", "", map[string]any{"revision": 0, "document": d}, a, 200)
}
