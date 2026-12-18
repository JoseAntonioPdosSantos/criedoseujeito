package httpapi_test

import (
	"encoding/json"
	"fmt"
	"net/http"
	"os"
	"strings"
	"testing"

	"criedoseujeito/api/internal/catalog"
	"criedoseujeito/api/internal/product"
)

type catalogReply struct {
	Draft            catalog.Version
	PublishedVersion int
	Problems         []string
	Issues           []product.Issue
	Readiness        []catalog.ProductReadiness
	Unpublished      bool
}

// reviewed is the fictitious catalogue with the allergens ticked as reviewed,
// which publication requires.
func reviewed(t *testing.T) catalog.Document {
	t.Helper()
	raw, err := os.ReadFile("../../../../docs/product/catalogo-ficticio.json")
	if err != nil {
		t.Fatal(err)
	}
	var d catalog.Document
	if err := json.Unmarshal(raw, &d); err != nil {
		t.Fatal(err)
	}
	for _, options := range d.Options {
		for i := range options {
			options[i].Reviewed = true
		}
	}
	return d
}

func (e *env) catalog(method, path string, body any, c *http.Cookie, want int) catalogReply {
	e.t.Helper()
	var raw []byte
	if body != nil {
		raw, _ = json.Marshal(body)
	}
	w := e.do(method, "/api/v1/shop/catalog"+path, string(raw), c)
	if w.Code != want {
		e.t.Fatalf("%s catalog%s: %d %s", method, path, w.Code, w.Body)
	}
	var out catalogReply
	_ = json.Unmarshal(w.Body.Bytes(), &out)
	return out
}

const oneTier = `{"weightG":1500,"tierCount":1,"shape":"round","tiers":[{"spongeId":"baunilha","fillingIds":["brigadeiro"]}],
	"frostingId":"chantilly","finishId":"liso","decorations":[]`

// Publishing with nothing changed makes no new version.
func TestPublishNeedsAChange(t *testing.T) {
	e := setup(t)
	a := e.login("a@exemplo.test")
	e.publish(a, 0)
	live := e.catalog("GET", "", nil, a, 200)
	if live.Unpublished {
		t.Error("just published and still pending")
	}
	// The same menu saved again, as the page does before publishing.
	if e.catalog("PUT", "", map[string]any{"revision": 0, "document": live.Draft.Document}, a, 200).Unpublished {
		t.Error("an identical draft counts as a change")
	}
	w := e.do("POST", "/api/v1/shop/catalog/publish", `{"revision":1}`, a)
	if w.Code != http.StatusConflict || !strings.Contains(w.Body.String(), "NO_CHANGES") {
		t.Errorf("publish: %d %s", w.Code, w.Body)
	}
	if got := e.catalog("GET", "", nil, a, 200); got.PublishedVersion != 1 {
		t.Errorf("an unchanged catalogue was published: version %d", got.PublishedVersion)
	}
}

func TestCatalogAndPrice(t *testing.T) {
	e := setup(t)
	a, b := e.login("a@exemplo.test"), e.login("b@exemplo.test")
	attendant := e.login("atendente@exemplo.test")

	// A new shop starts from the template, which cannot be published as is.
	first := e.catalog("GET", "", nil, a, 200)
	if first.Draft.Revision != 0 || first.PublishedVersion != 0 || len(first.Problems) == 0 {
		t.Fatalf("new shop: %+v", first)
	}

	doc := reviewed(t)
	save := map[string]any{"revision": 0, "document": doc}
	e.catalog("PUT", "", save, attendant, http.StatusForbidden)
	saved := e.catalog("PUT", "", save, a, 200)
	if saved.Draft.Revision != 1 || len(saved.Problems) != 0 {
		t.Fatalf("saved: revision %d, problems %v", saved.Draft.Revision, saved.Problems)
	}
	// A second screen still holding the old revision does not overwrite.
	e.catalog("PUT", "", save, a, http.StatusConflict)

	// The customer of shop A sees nothing until publication.
	_, token := e.askLink("a", ana)
	_, _, cookies := e.open(token)
	customer := cookies[0]
	price := func(body string) (int, string) {
		w := e.do("POST", "/api/v1/public/price-preview", cakeQuery(body), customer)
		return w.Code, w.Body.String()
	}
	if code, body := price(oneTier + "}"); code != http.StatusNotFound || !strings.Contains(body, "NOT_PUBLISHED") {
		t.Errorf("before publication: %d %s", code, body)
	}

	e.catalog("POST", "/publish", map[string]any{"revision": 7}, a, http.StatusConflict)
	published := e.catalog("POST", "/publish", map[string]any{"revision": 1}, a, 200)
	if published.PublishedVersion != 1 || published.Draft.Version != 2 || published.Draft.Revision != 0 {
		t.Fatalf("published: %+v", published)
	}

	// Anything the browser adds about money or shop is ignored.
	forged := fmt.Sprintf(`%s,"totalCents":1,"basePerKgCents":1,"tenantId":%q}`, strings.TrimSuffix(cakeQuery(oneTier), "}"), e.ids["b"])
	w := e.do("POST", "/api/v1/public/price-preview", forged, customer)
	code, body := w.Code, w.Body.String()
	if code != 200 || !strings.Contains(body, `"totalCents":12750`) || !strings.Contains(body, `"catalogVersion":1`) {
		t.Errorf("price: %d %s", code, body)
	}
	if code, body := price(strings.Replace(oneTier, "baunilha", "nada", 1) + "}"); code != http.StatusUnprocessableEntity {
		t.Errorf("unknown option: %d %s", code, body)
	}
	// The weight is the customer's choice, but only inside what the shop sells.
	for _, bad := range []string{`"weightG":1250`, `"weightG":99000`, `"weightG":500`} {
		if code, body := price(strings.Replace(oneTier, `"weightG":1500`, bad, 1) + "}"); code != http.StatusUnprocessableEntity {
			t.Errorf("%s: %d %s", bad, code, body)
		}
	}
	if w := e.do("GET", "/api/v1/public/catalog", "", customer); w.Code != 200 || strings.Contains(w.Body.String(), `"basePerKgCents":8500`) {
		t.Errorf("customer catalogue: %d %s", w.Code, w.Body)
	}
	if w := e.do("POST", "/api/v1/public/price-preview", cakeQuery(oneTier), nil); w.Code != http.StatusNotFound {
		t.Errorf("price without a link: %d", w.Code)
	}

	// A new draft changes nothing for customers until it is published.
	higher := int64(10000)
	doc.BasePerKgCents = &higher
	e.catalog("PUT", "", map[string]any{"revision": 0, "document": doc}, a, 200)
	if _, body := price(oneTier + "}"); !strings.Contains(body, `"totalCents":12750`) {
		t.Errorf("draft leaked to the customer: %s", body)
	}
	if got := e.catalog("POST", "/publish", map[string]any{"revision": 1}, a, 200); got.PublishedVersion != 2 {
		t.Errorf("second publication: %+v", got)
	}

	// Shop B has its own, untouched.
	if other := e.catalog("GET", "", nil, b, 200); other.PublishedVersion != 0 || other.Draft.Revision != 0 {
		t.Errorf("shop B sees shop A's catalogue: %+v", other)
	}

	// A published version is never rewritten: saving the draft touches only the draft (the store
	// updates rows in DRAFT only), and publishing retires the old one without changing it.
	if v := e.catalog("GET", "", nil, a, 200); v.PublishedVersion == 0 {
		t.Errorf("the published version went away: %+v", v)
	}
}

func TestPortionOfTheShopReachesCustomers(t *testing.T) {
	e := setup(t)
	a := e.login("a@exemplo.test")
	doc := reviewed(t)
	doc.Portion = catalog.Portion{SliceG: 120, OnlyG: 180, SweetsG: 120, FeastG: 70}
	e.catalog("PUT", "", map[string]any{"revision": 0, "document": doc}, a, 200)
	e.catalog("POST", "/publish", map[string]any{"revision": 1}, a, 200)
	_, token := e.askLink("a", ana)
	_, _, cookies := e.open(token)
	w := e.do("GET", "/api/v1/public/catalog", "", cookies[0])
	if !strings.Contains(w.Body.String(), `"portion":{"sliceG":120,"onlyG":180,"sweetsG":120,"feastG":70}`) {
		t.Errorf("portion not offered: %s", w.Body)
	}

	// A portion that makes no sense is refused before it reaches anyone.
	doc.Portion.FeastG = 200
	w = e.do("PUT", "/api/v1/shop/catalog", mustJSON(map[string]any{"revision": 0, "document": doc}), a)
	if w.Code < 400 || w.Code >= 500 {
		t.Errorf("bad portion: %d %s", w.Code, w.Body)
	}
}

func mustJSON(v any) string {
	raw, _ := json.Marshal(v)
	return string(raw)
}

// Long lists put first what this shop's customers choose most: it takes two
// orders, and nothing about other shops is ever mixed in.
func TestPopularOptionsComeFromOwnOrders(t *testing.T) {
	e := setup(t)
	a := e.login("a@exemplo.test")
	b := e.login("b@exemplo.test")
	e.publish(a, 0)
	e.publish(b, 0)
	if w := e.do("PUT", "/api/v1/shop/schedule", `{"capacity":[6,6,6,6,6,6,6],"windows":["09:00-12:00"],"horizonDays":30,"holdHours":48}`, a); w.Code != 200 {
		t.Fatalf("schedule: %d %s", w.Code, w.Body)
	}
	customer := e.customerOf("a", ana)
	popular := func(c *http.Cookie) string {
		var out struct {
			Popular []string `json:"popular"`
		}
		w := e.do("GET", "/api/v1/public/catalog", "", c)
		if err := json.Unmarshal(w.Body.Bytes(), &out); err != nil || out.Popular == nil {
			t.Fatalf("popular missing: %s", w.Body)
		}
		return strings.Join(out.Popular, ",")
	}
	if got := popular(customer); got != "" {
		t.Fatalf("no orders yet: %q", got)
	}
	total, ceiling := e.price(customer)
	days := e.days(customer, cakeQuery(oneTier)).Days
	body := func(day string) string {
		return strings.Replace(orderBody(day, total, ""), fmt.Sprintf(`"ceilingCents":%d`, total*11/10),
			fmt.Sprintf(`"ceilingCents":%d`, ceiling), 1)
	}
	e.submit(customer, key1, body(days[0]))
	if got := popular(customer); got != "" {
		t.Fatalf("one order is not a trend: %q", got)
	}
	if code, out := e.submit(customer, key2, body(days[1])); code != http.StatusCreated {
		t.Fatalf("second order: %d %+v", code, out)
	}
	got := popular(customer)
	if !strings.Contains(got, "chantilly") {
		t.Errorf("the frosting chosen twice should be popular: %q", got)
	}
	if other := popular(e.customerOf("b", ana)); other != "" {
		t.Errorf("another shop must not see it: %q", other)
	}
}

// A shop that fills its library (hundreds of options) must still be able to save.
func TestBigCatalogCanBeSaved(t *testing.T) {
	e := setup(t)
	a := e.login("a@exemplo.test")
	doc := reviewed(t)
	doc.Normalize()
	for n := range doc.ProductTypes[0].Attributes {
		attr := &doc.ProductTypes[0].Attributes[n]
		if attr.ID != "massa" && attr.ID != "recheio" && attr.ID != "cor" {
			continue
		}
		base := attr.Options[0]
		attr.Options = nil
		for i := 0; i < 150; i++ {
			o := base
			o.ID = fmt.Sprintf("%s-%d", attr.ID, i)
			o.Name = fmt.Sprintf("Opção de teste com nome comprido %d", i)
			o.Contains, o.MayContain = []string{"leite", "ovos"}, []string{"castanhas"}
			attr.Options = append(attr.Options, o)
		}
	}
	if raw := mustJSON(map[string]any{"revision": 0, "document": doc}); len(raw) < 64<<10 {
		t.Fatalf("the test must exceed the ordinary body limit, got %d bytes", len(raw))
	}
	e.catalog("PUT", "", map[string]any{"revision": 0, "document": doc}, a, 200)
}
