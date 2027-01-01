package catalog

import (
	"testing"

	"criedoseujeito/api/internal/product"
)

// What customers receive says nothing of who reviewed the allergens.
func TestOfferedTellsNothingOfTheReviewer(t *testing.T) {
	one := product.Option{ID: "a", ReviewedBy: "dona@exemplo.test", ReviewedAt: "2027-01-01T00:00:00Z", Reviewed: true}
	got := withoutPrices(product.Type{Attributes: []product.Attribute{{Options: []product.Option{one}}}}).Attributes[0].Options[0]
	if got.ReviewedBy != "" || got.ReviewedAt != "" || !got.Reviewed {
		t.Errorf("customer sees %+v", got)
	}
}
