package httpapi_test

import (
	"context"
	"encoding/json"
	"net/http"
	"strings"
	"testing"
)

type libraryEntry struct {
	Key, Name, State string
	Active           bool
	ShopVersion      int
	LatestVersion    int
}

func (e *env) library(c *http.Cookie) map[string]libraryEntry {
	e.t.Helper()
	var out struct{ Models []libraryEntry }
	w := e.do("GET", "/api/v1/shop/library", "", c)
	if w.Code != 200 || json.Unmarshal(w.Body.Bytes(), &out) != nil {
		e.t.Fatalf("library: %d %s", w.Code, w.Body)
	}
	m := map[string]libraryEntry{}
	for _, x := range out.Models {
		m[x.Key] = x
	}
	return m
}

func TestANewShopReceivesACopyOfEveryModel(t *testing.T) {
	e := setup(t)
	w := e.signup(`{"shopName":"Doces da Ana","ownerName":"Ana Souza","kind":"PF","phone":"(67) 99999-0000","email":"ana@exemplo.test","password":"segredo-da-ana-1","acceptTerms":true}`)
	if w.Code != http.StatusCreated {
		t.Fatalf("signup: %d %s", w.Code, w.Body)
	}
	c := w.Result().Cookies()[0]
	lib := e.library(c)
	if len(lib) != 7 {
		t.Fatalf("models: %d", len(lib))
	}
	for k, m := range lib {
		if m.State != "current" || m.Active || m.ShopVersion != m.LatestVersion {
			t.Errorf("%s: %+v (a copy starts off, at the latest version)", k, m)
		}
	}
	// The copy lives in the shop's catalogue, off: customers and publishing are untouched.
	var doc struct {
		Draft struct {
			Revision int
			Document struct {
				ProductTypes []struct {
					ID     string
					Active bool
				}
			}
		}
		Problems []string
	}
	w = e.do("GET", "/api/v1/shop/catalog", "", c)
	if json.Unmarshal(w.Body.Bytes(), &doc) != nil || len(doc.Draft.Document.ProductTypes) != 7 || doc.Draft.Revision != 1 {
		t.Fatalf("catalog: %s", w.Body)
	}
	for _, p := range doc.Problems {
		if strings.Contains(p, "falta o preço") && strings.Contains(p, "Bolo ") {
			t.Errorf("an inactive copy blocks publishing: %s", p)
		}
	}
	// The first draft does not count as "catalogue saved" in the guide.
	var onboarding struct{ Products bool }
	if w := e.do("GET", "/api/v1/shop/onboarding", "", c); json.Unmarshal(w.Body.Bytes(), &onboarding) != nil || onboarding.Products {
		t.Errorf("onboarding: %s", w.Body)
	}
	// A shop never reads another's copy, and the library is the same for all.
	other := e.login("a@exemplo.test")
	if got := e.library(other); got["bolo-caseiro"].State != "new" {
		t.Errorf("another shop sees %+v", got["bolo-caseiro"])
	}
}

func TestACopyIsIndependentAndUpdatesAreChosen(t *testing.T) {
	e := setup(t)
	a, b := e.login("a@exemplo.test"), e.login("b@exemplo.test")
	for _, c := range []*http.Cookie{a, b} {
		if w := e.do("POST", "/api/v1/shop/library/bolo-caseiro/add", "", c); w.Code != http.StatusCreated {
			t.Fatalf("add: %d %s", w.Code, w.Body)
		}
	}
	if w := e.do("POST", "/api/v1/shop/library/bolo-caseiro/add", "", a); w.Code != http.StatusConflict {
		t.Errorf("adding twice: %d", w.Code)
	}
	if w := e.do("POST", "/api/v1/shop/library/nao-existe/add", "", a); w.Code != http.StatusNotFound {
		t.Errorf("unknown model: %d", w.Code)
	}
	if w := e.do("POST", "/api/v1/shop/library/bolo-caseiro/add", "", e.login("atendente@exemplo.test")); w.Code != http.StatusForbidden {
		t.Errorf("a desk user adding models: %d", w.Code)
	}

	// The administration publishes version 2 of the model: a new option and a new step.
	admin := e.templateAdmin(t)
	d := e.template(t, admin, "bolo-caseiro")
	def := strings.Replace(string(d.Template.Definition), `"options":[{"id":"fuba"`, `"options":[{"id":"banana","name":"Banana","active":true,"position":9,"charge":"fixed","priceCents":null,"edible":true,"allergensReviewed":false,"contains":[],"mayContain":[]},{"id":"fuba"`, 1)
	if def == string(d.Template.Definition) {
		t.Fatal("test edit did not apply")
	}
	if w := e.do("PUT", "/api/v1/admin/templates/bolo-caseiro", `{"name":"Bolo Caseiro","summary":"s","commercial":"c","position":4,"active":true,"version":1,"definition":`+def+`}`, admin); w.Code != 200 {
		t.Fatalf("library save: %d %s", w.Code, w.Body)
	}

	// Nothing changed by itself: both shops are at version 1, and are told there is an update.
	if got := e.library(a)["bolo-caseiro"]; got.State != "update" || got.ShopVersion != 1 || got.LatestVersion != 2 {
		t.Fatalf("shop A: %+v", got)
	}
	var changes struct {
		Changes []struct {
			ID       string
			Conflict bool
		}
		LatestVersion int
	}
	w := e.do("GET", "/api/v1/shop/library/bolo-caseiro/changes", "", a)
	if json.Unmarshal(w.Body.Bytes(), &changes) != nil || len(changes.Changes) != 1 || changes.Changes[0].ID != "opt+sabor/banana" || changes.Changes[0].Conflict {
		t.Fatalf("changes: %s", w.Body)
	}
	// Shop A takes it; shop B does not, and keeps its copy as it was.
	if w := e.do("POST", "/api/v1/shop/library/bolo-caseiro/apply", `{"ids":["opt+sabor/banana"]}`, a); w.Code != 200 || !strings.Contains(w.Body.String(), "banana") {
		t.Fatalf("apply: %d %s", w.Code, w.Body)
	}
	if got := e.library(a)["bolo-caseiro"]; got.State != "current" || got.ShopVersion != 2 {
		t.Errorf("shop A after: %+v", got)
	}
	if got := e.library(b)["bolo-caseiro"]; got.State != "update" || got.ShopVersion != 1 {
		t.Errorf("shop B changed on its own: %+v", got)
	}
	has := func(c *http.Cookie) bool {
		w := e.do("GET", "/api/v1/shop/catalog", "", c)
		return strings.Contains(w.Body.String(), `"id":"banana"`)
	}
	if !has(a) || has(b) {
		t.Error("a library update must reach only the shop that chose it")
	}
	// Nothing left to offer, and a model the shop does not have is not found.
	w = e.do("GET", "/api/v1/shop/library/bolo-caseiro/changes", "", a)
	if json.Unmarshal(w.Body.Bytes(), &changes) != nil || len(changes.Changes) != 0 {
		t.Errorf("changes after: %s", w.Body)
	}
	if w := e.do("GET", "/api/v1/shop/library/bolo-baby/changes", "", a); w.Code != http.StatusNotFound {
		t.Errorf("model the shop does not have: %d", w.Code)
	}

	// Editing the library never rewrote the stored copies of other shops.
	var n int
	if err := e.admin.QueryRow(context.Background(), `SELECT count(*) FROM catalog WHERE document::text LIKE '%"banana"%'`).Scan(&n); err != nil || n != 1 {
		t.Errorf("copies with the new option: %d %v", n, err)
	}
}
