package catalog

import (
	"testing"
	"time"

	"criedoseujeito/api/internal/product"
)

func TestSizeOptionsCarryNoAllergens(t *testing.T) {
	doc := Document{ProductTypes: []product.Type{{ID: "p", Attributes: []product.Attribute{
		{ID: "tam", Interaction: product.Size, Active: true, Options: []product.Option{{ID: "m", Active: true, Edible: true, Reviewed: true, Contains: []string{"gluten"}}}},
		{ID: "massa", Interaction: product.Single, Active: true, Options: []product.Option{{ID: "b", Active: true, Edible: true, Reviewed: true}}},
	}}}}
	StampReviews(&doc, "a@b.c", time.Now())
	size, food := doc.ProductTypes[0].Attributes[0].Options[0], doc.ProductTypes[0].Attributes[1].Options[0]
	if size.Edible || size.Reviewed || len(size.Contains) != 0 || size.ReviewedAt != "" {
		t.Fatalf("a size must not be food: %+v", size)
	}
	if !food.Edible || !food.Reviewed {
		t.Fatalf("food must be left alone: %+v", food)
	}
	if got := product.AllergenIssues(doc.ProductTypes[0]); len(got) != 0 {
		t.Fatalf("no allergen issue expected: %v", got)
	}
}
