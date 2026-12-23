package web

import (
	"encoding/json"
	"slices"
	"strings"
	"testing"

	"criedoseujeito/api/internal/catalog"
)

// The allergen guide only suggests values the catalog accepts, for sponges that exist.
func TestLibraryAllergenSuggestionsAreValid(t *testing.T) {
	raw, err := assets.ReadFile("assets/comum/biblioteca.json")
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

// Two library types of the same kind must not be the same item written twice
// (singular/plural, with or without an accent or a case difference), and an
// alias must not be the name of another type.
func TestLibraryHasNoDuplicateTypes(t *testing.T) {
	raw, err := assets.ReadFile("assets/comum/biblioteca.json")
	if err != nil {
		t.Fatal(err)
	}
	var lib map[string][]struct {
		Items []struct {
			ID    string   `json:"id"`
			Name  string   `json:"name"`
			Igual []string `json:"igual"`
		} `json:"items"`
	}
	if err := json.Unmarshal(raw, &lib); err != nil {
		t.Fatal(err)
	}
	key := func(s string) string {
		s = strings.ToLower(strings.TrimSpace(s))
		s = strings.NewReplacer("á", "a", "à", "a", "â", "a", "ã", "a", "é", "e", "ê", "e", "í", "i", "ó", "o", "ô", "o", "õ", "o", "ú", "u", "ç", "c").Replace(s)
		words := strings.Fields(s)
		for i, w := range words {
			if len(w) > 3 && strings.HasSuffix(w, "s") {
				words[i] = w[:len(w)-1]
			}
		}
		return strings.Join(words, " ")
	}
	for kind, sections := range lib {
		owner := map[string]string{}
		for _, section := range sections {
			for _, item := range section.Items {
				for _, n := range append([]string{item.Name}, item.Igual...) {
					if other, ok := owner[key(n)]; ok && other != item.ID {
						t.Errorf("%s: %q (%s) repeats %s", kind, n, item.ID, other)
					}
					owner[key(n)] = item.ID
				}
			}
		}
	}
}
