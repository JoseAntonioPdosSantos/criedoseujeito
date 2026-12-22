package catalog

import (
	"encoding/json"
	"slices"

	"criedoseujeito/api/internal/product"
)

// ProductReadiness is how ready one product of the draft is, on or off: a shop
// prepares a product before turning it on.
type ProductReadiness struct {
	ProductID string `json:"productId"`
	Name      string `json:"name"`
	Active    bool   `json:"active"`
	// State is configuring, attention, ready or published (on, ready and
	// equal to what customers see).
	State  string          `json:"state"`
	Total  int             `json:"total"`
	Passed int             `json:"passed"`
	Issues []product.Issue `json:"issues"`
}

// Readiness reports every product of the draft. live is the published catalogue,
// nil when nothing was published.
func (d *Document) Readiness(live *Document) []ProductReadiness {
	out := make([]ProductReadiness, 0, len(d.ProductTypes))
	types := slices.Clone(d.ProductTypes)
	slices.SortStableFunc(types, func(a, b product.Type) int { return a.Position - b.Position })
	for _, t := range types {
		rep := product.Readiness(t, Vocab)
		pr := ProductReadiness{ProductID: t.ID, Name: t.Name, Active: t.Active, State: rep.State, Total: rep.Total, Passed: rep.Passed, Issues: rep.Issues}
		if pr.State == "ready" && t.Active && live != nil && sameProduct(live, t) {
			pr.State = "published"
		}
		out = append(out, pr)
	}
	return out
}

func sameProduct(live *Document, t product.Type) bool {
	i := slices.IndexFunc(live.ProductTypes, func(x product.Type) bool { return x.ID == t.ID })
	if i < 0 {
		return false
	}
	a, _ := json.Marshal(live.ProductTypes[i])
	b, _ := json.Marshal(t)
	return string(a) == string(b)
}
