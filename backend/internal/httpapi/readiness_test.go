package httpapi_test

import (
	"strings"
	"testing"

	"criedoseujeito/api/internal/catalog"
	"criedoseujeito/api/internal/product"
)

func copies(t *testing.T) catalog.Document {
	t.Helper()
	d := catalog.NewDocument(catalog.Policy{Mode: catalog.ByWeight, ToleranceBps: 1000})
	list, err := product.Templates()
	if err != nil {
		t.Fatal(err)
	}
	for _, m := range list {
		d.AddModel(catalog.Model{Key: m.Key, Name: m.Name, Version: m.Version, Type: m.Type})
	}
	return d
}

// The catalogue view carries what blocks publishing as structured issues, the
// readiness of every product, and still the plain list for old consumers.
func TestCatalogViewCarriesIssuesAndReadiness(t *testing.T) {
	e := setup(t)
	a := e.login("a@exemplo.test")
	d := copies(t)
	d.ProductTypes[0].Active = true
	got := e.catalog("PUT", "", map[string]any{"revision": 0, "document": d}, a, 200)
	if len(got.Problems) == 0 || len(got.Issues) != len(got.Problems) || len(got.Readiness) != len(d.ProductTypes) {
		t.Fatalf("problems %d, issues %d, readiness %d", len(got.Problems), len(got.Issues), len(got.Readiness))
	}
	first := got.Readiness[0]
	if first.State != "configuring" || first.Total == 0 || first.Passed >= first.Total {
		t.Errorf("the product being prepared: %+v", first)
	}
	photo := false
	for _, i := range first.Issues {
		photo = photo || (i.Code == "photo.missing" && i.Severity == product.Suggestion)
	}
	if !photo {
		t.Errorf("a product without a photo gets a suggestion, never a block: %+v", first.Issues)
	}
	for _, i := range got.Issues {
		if i.Severity != product.Blocking || strings.TrimSpace(i.Code) == "" {
			t.Errorf("what blocks publishing is blocking and has a code: %+v", i)
		}
	}
	// The server, not the browser, says who reviewed the allergens and when.
	o := &d.ProductTypes[0].Attributes[2].Options[0]
	o.Reviewed, o.ReviewedBy, o.ReviewedAt = true, "outra@pessoa", "2001-01-01T00:00:00Z"
	got = e.catalog("PUT", "", map[string]any{"revision": got.Draft.Revision, "document": d}, a, 200)
	saved := got.Draft.Document.ProductTypes[0].Attributes[2].Options[0]
	if !saved.Reviewed || saved.ReviewedBy != "a@exemplo.test" || saved.ReviewedAt == "" || strings.HasPrefix(saved.ReviewedAt, "2001") {
		t.Errorf("the review is recorded by the server: %+v", saved)
	}
}
