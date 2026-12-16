package httpapi_test

import (
	"encoding/json"
	"fmt"
	"net/http"
	"net/url"
	"strings"
	"testing"

	"criedoseujeito/api/internal/product"
)

// item is what the catalogue endpoint sends of a product.
type item struct {
	ID        string `json:"id"`
	Name      string `json:"name"`
	Category  string `json:"category"`
	BaseCents int64  `json:"baseCents"`
}

type page struct {
	Items   []item `json:"items"`
	Total   int    `json:"total"`
	Page    int    `json:"page"`
	HasMore bool   `json:"hasMore"`
}

func (e *env) products(slug string, q url.Values) page {
	e.t.Helper()
	w := e.do("GET", "/api/v1/public/shops/"+slug+"/products?"+q.Encode(), "", nil)
	var out page
	if w.Code != 200 || json.Unmarshal(w.Body.Bytes(), &out) != nil {
		e.t.Fatalf("products: %d %s", w.Code, w.Body)
	}
	return out
}

// bigShop publishes thirty products under three headings, some without a base
// price, some highlighted, one off.
func (e *env) bigShop(owner *http.Cookie) {
	e.t.Helper()
	// The shop's own products, as the draft first shows them, are the pattern.
	first := e.catalog("PUT", "", map[string]any{"revision": 0, "document": bakery(e.t)}, owner, 200)
	d := first.Draft.Document
	if len(d.ProductTypes) == 0 {
		e.t.Fatal("the draft has no products")
	}
	base := d.ProductTypes[0]
	raw, _ := json.Marshal(base)
	d.ProductTypes = nil
	heading := func(i int) string {
		switch {
		case i < 12:
			return "Bolos"
		case i < 22:
			return "Salgados"
		case i < 29:
			return "Doces"
		}
		return "" // the last one has none
	}
	for i := 0; i < 30; i++ {
		var t product.Type
		_ = json.Unmarshal(raw, &t)
		t.ID, t.Name, t.Position = fmt.Sprintf("item-%02d", i), fmt.Sprintf("Produto %02d", i), i
		t.Category, t.Active = heading(i), true
		t.Summary = "Feito na hora"
		t.BaseCents = nil
		if i%3 != 0 { // every third one has no base price: its price follows the choices
			t.BaseCents = cents(int64(1000 + i*100))
		}
		t.PriceOnRequest = i == 6 // priced with each customer: published with no price at all
		d.ProductTypes = append(d.ProductTypes, t)
	}
	d.ProductTypes[2].Name = "Pão de queijo"
	d.ProductTypes[2].Category = "Salgados"
	// Highlights: four marked, one of them off; only three on offer can show.
	for _, i := range []int{4, 5, 7, 9} {
		d.ProductTypes[i].Featured = true
	}
	d.ProductTypes[5].Active = false
	saved := e.catalog("PUT", "", map[string]any{"revision": first.Draft.Revision, "document": d}, owner, 200)
	e.catalog("POST", "/publish", map[string]any{"revision": saved.Draft.Revision}, owner, 200)
}

func TestStorefrontCatalogue(t *testing.T) {
	e := setup(t)
	a := e.login("a@exemplo.test")
	e.bigShop(a)

	var shop struct {
		ProductCount int `json:"productCount"`
		Categories   []struct {
			Name  string
			Count int
		}
		Featured []item
		Price    *struct{ MinCents, MaxCents int64 }
	}
	body := e.do("GET", "/api/v1/public/shops/loja-a", "", nil).Body.Bytes()
	if err := json.Unmarshal(body, &shop); err != nil {
		t.Fatal(err)
	}
	if shop.ProductCount != 29 { // thirty, one off
		t.Errorf("count = %d", shop.ProductCount)
	}
	// A product priced with each customer says so on the page, and only that one.
	list := e.do("GET", "/api/v1/public/shops/loja-a/products?por=60", "", nil).Body.String()
	if strings.Count(list, `"onRequest":true`) != 1 || !strings.Contains(list, `"id":"item-06"`) {
		t.Errorf("the product priced with the customer: %s", list)
	}
	// Headings in the order they first appear, with what is really on offer.
	got := []string{}
	for _, c := range shop.Categories {
		got = append(got, fmt.Sprintf("%s:%d", c.Name, c.Count))
	}
	if strings.Join(got, ",") != "Bolos:10,Salgados:11,Doces:7" {
		t.Errorf("categories = %v", got)
	}
	// Three highlights, in the shop's order, never the one that is off.
	names := []string{}
	for _, f := range shop.Featured {
		names = append(names, f.ID)
	}
	if strings.Join(names, ",") != "item-04,item-07,item-09" {
		t.Errorf("featured = %v", names)
	}
	if shop.Price == nil || shop.Price.MinCents != 1100 || shop.Price.MaxCents != 3900 {
		t.Errorf("price span = %+v", shop.Price)
	}
	if strings.Contains(string(body), "tenant") || strings.Contains(string(body), "priceCents") {
		t.Errorf("shop data leaks: %s", body)
	}

	// Pages: 24 and then the rest, with the filtered total each time.
	first := e.products("loja-a", url.Values{})
	if len(first.Items) != 24 || first.Total != 29 || !first.HasMore || first.Items[0].ID != "item-00" {
		t.Errorf("first page: %d items, total %d, more %v, first %s", len(first.Items), first.Total, first.HasMore, first.Items[0].ID)
	}
	second := e.products("loja-a", url.Values{"pagina": {"2"}})
	if len(second.Items) != 5 || second.HasMore || second.Items[0].ID == first.Items[23].ID {
		t.Errorf("second page: %+v", second)
	}
	if far := e.products("loja-a", url.Values{"pagina": {"9"}}); len(far.Items) != 0 || far.Total != 29 {
		t.Errorf("past the end: %+v", far)
	}

	// Category, search (any accents) and their sum.
	if c := e.products("loja-a", url.Values{"categoria": {"salgados"}}); c.Total != 11 {
		t.Errorf("category total = %d", c.Total)
	}
	if c := e.products("loja-a", url.Values{"q": {"PAO DE QUEIJO"}}); c.Total != 1 || c.Items[0].Name != "Pão de queijo" {
		t.Errorf("search: %+v", c)
	}
	if c := e.products("loja-a", url.Values{"q": {"queijo"}, "categoria": {"Bolos"}}); c.Total != 0 {
		t.Errorf("search in another category: %+v", c)
	}
	if c := e.products("loja-a", url.Values{"q": {"feito"}}); c.Total != 29 {
		t.Errorf("search in the summary: %d", c.Total)
	}

	// Price: only products with a base price take part, and none is read as zero.
	if c := e.products("loja-a", url.Values{"min": {"2000"}, "max": {"2500"}}); c.Total == 0 {
		t.Error("no product in the price range")
	} else {
		for _, it := range c.Items {
			if it.BaseCents < 2000 || it.BaseCents > 2500 {
				t.Errorf("%s at %d is outside the range", it.ID, it.BaseCents)
			}
		}
	}
	low := e.products("loja-a", url.Values{"ordem": {"menor-preco"}, "por": {"60"}})
	var last int64
	seenNoPrice := false
	for _, it := range low.Items {
		switch {
		case it.BaseCents == 0:
			seenNoPrice = true
		case seenNoPrice:
			t.Fatalf("a priced product after one without a price: %s", it.ID)
		case it.BaseCents < last:
			t.Fatalf("not ascending at %s", it.ID)
		default:
			last = it.BaseCents
		}
	}
	if high := e.products("loja-a", url.Values{"ordem": {"maior-preco"}}); high.Items[0].BaseCents != 3900 {
		t.Errorf("highest first: %+v", high.Items[0])
	}
	if byName := e.products("loja-a", url.Values{"ordem": {"nome"}}); byName.Items[0].Name != "Pão de queijo" && byName.Items[0].Name != "Produto 00" {
		t.Errorf("by name: %+v", byName.Items[0])
	}

	// Never a request past what the server allows, and another shop never mixes in.
	if big := e.products("loja-a", url.Values{"por": {"100000"}}); len(big.Items) > 60 {
		t.Errorf("page of %d", len(big.Items))
	}
	if other := e.products("loja-b", url.Values{}); other.Total != 0 {
		t.Errorf("shop B shows %d products of shop A", other.Total)
	}
}

// The query on its own: empty and odd input.
func TestCatalogueQueryEdges(t *testing.T) {
	e := setup(t)
	if e.products("loja-a", url.Values{"q": {"qualquer coisa"}, "min": {"abc"}, "pagina": {"-3"}}).Total != 0 {
		t.Error("an unpublished shop shows products")
	}
}
