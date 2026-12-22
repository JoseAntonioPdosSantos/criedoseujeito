package httpapi_test

import (
	"encoding/json"
	"slices"
	"strings"
	"testing"

	"criedoseujeito/api/internal/importer"
	"criedoseujeito/api/internal/product"
)

// What an agent is told so it can report back (decision 0037): where each product came from, what is still pending,
// which categories the shop already uses and how close a theme has to be to be reused.

type statusReply struct {
	Products []struct {
		Ref, State, Origem string
		Pendencias         []product.Issue
	}
}

func (e *env) importState(key string) statusReply {
	e.t.Helper()
	code, body := e.agent(key, "GET", "/status", "")
	var s statusReply
	if code != 200 || json.Unmarshal([]byte(body), &s) != nil {
		e.t.Fatalf("status: %d %s", code, body)
	}
	return s
}

func TestStatusTellsWhereEachProductCameFromAndWhatIsPending(t *testing.T) {
	e := setup(t)
	key := e.issueKey(e.templateAdmin(t), "a", "", 201)
	batch := func(source string) string {
		return `{"produtos":[{"ref":"red-velvet","nome":"Bolo Red Velvet"` + source +
			`,"opcoes":{"massa":[{"nome":"Red velvet","contem":["gluten"]}]}}]}`
	}
	has := func(issues []product.Issue, code string) bool {
		return slices.ContainsFunc(issues, func(i product.Issue) bool { return i.Code == code })
	}

	e.importProducts(key, "PUT", "/products", batch(""), 200)
	got := e.importState(key).Products[0]
	if got.Origem != "" || !has(got.Pendencias, "photo.missing") || !slices.ContainsFunc(got.Pendencias, func(i product.Issue) bool {
		return i.Category == product.CatAllergens
	}) {
		t.Fatalf("first status = %+v", got)
	}

	// Saying only where it came from is recorded, and sending it again without does not erase it.
	const post = "https://www.instagram.com/p/abc123/"
	r := e.importProducts(key, "PUT", "/products", batch(`,"origem":"`+post+`"`), 200)
	if r.Summary["unchanged"] != 1 || r.BatchID == "" {
		t.Fatalf("source only = %+v", r)
	}
	e.importProducts(key, "PUT", "/products", batch(""), 200)
	if got := e.importState(key).Products[0]; got.Origem != post {
		t.Fatalf("source = %q", got.Origem)
	}

	long := e.importProducts(key, "PUT", "/products", batch(`,"origem":"`+strings.Repeat("a", 501)+`"`), 200)
	if long.Products[0].Action != "refuse" {
		t.Errorf("a source too long = %+v", long)
	}
}

func TestCapabilitiesTellTheCategoriesAndTheThemeThreshold(t *testing.T) {
	e := setup(t)
	key := e.issueKey(e.templateAdmin(t), "a", "", 201)
	read := func() (c struct {
		Categories    []string
		NearThreshold float64
	}) {
		code, body := e.agent(key, "GET", "/capabilities", "")
		if code != 200 || json.Unmarshal([]byte(body), &c) != nil {
			t.Fatalf("%d %s", code, body)
		}
		return c
	}
	if c := read(); c.Categories == nil || len(c.Categories) != 0 || c.NearThreshold != importer.NearThreshold {
		t.Fatalf("empty shop = %+v", c)
	}
	e.importProducts(key, "PUT", "/products", `{"produtos":[{"nome":"Coxinha","categoria":"Salgados"},
		{"nome":"Bolo de Ninho","categoria":"Bolos"},{"nome":"Bolo de Coco","categoria":"bolos"}]}`, 200)
	if c := read(); !slices.Equal(c.Categories, []string{"Bolos", "Salgados"}) {
		t.Errorf("categories = %q", c.Categories)
	}
}
