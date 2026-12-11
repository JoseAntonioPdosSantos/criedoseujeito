package web

import (
	"encoding/json"
	"slices"
	"testing"

	"meucake/api/internal/catalog"
)

// The allergen guide only suggests values the catalog accepts, for sponges that exist.
func TestLibraryAllergenSuggestionsAreValid(t *testing.T) {
	raw, err := assets.ReadFile("assets/biblioteca.json")
	if err != nil {
		t.Fatal(err)
	}
	var lib map[string][]struct {
		Items []struct {
			ID     string   `json:"id"`
			Name   string   `json:"name"`
			Contem []string `json:"contem"`
		} `json:"items"`
	}
	if err := json.Unmarshal(raw, &lib); err != nil {
		t.Fatal(err)
	}
	suggested := 0
	for _, section := range append(append(lib["sponge"], lib["filling"]...), lib["frosting"]...) {
		for _, item := range section.Items {
			if item.Contem == nil {
				t.Errorf("%s has no allergen suggestion from the guide", item.Name)
			}
			suggested++
			for _, a := range item.Contem {
				if !slices.Contains(catalog.Allergens, a) {
					t.Errorf("%s suggests unknown allergen %q", item.Name, a)
				}
			}
		}
	}
	if suggested < 150 {
		t.Fatalf("expected the guide to cover the sponges, got %d", suggested)
	}
}
