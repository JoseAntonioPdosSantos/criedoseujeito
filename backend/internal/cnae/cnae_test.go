package cnae

import (
	"slices"
	"testing"
)

func TestTheOfficialList(t *testing.T) {
	if len(subclasses) != 1332 {
		t.Fatalf("%d subclasses", len(subclasses))
	}
	if Normalize("4721-1/02") != "4721102" || Normalize("111301") != "0111301" || Normalize("abc") != "" || Normalize("123") != "" {
		t.Fatal("normalize")
	}
	for _, c := range Categories {
		for _, code := range append(slices.Clone(c.Direct), c.Related...) {
			if _, ok := Description(code); !ok {
				t.Errorf("%s: %s is not an official code", c.ID, code)
			}
		}
	}
}

func TestCompatibility(t *testing.T) {
	cake := []string{"confeitaria"}
	for name, c := range map[string]struct {
		primary    string
		secondary  []string
		categories []string
		want       Compatibility
	}{
		"direct":                 {"4721102", nil, cake, Direct},
		"secondary":              {"6204000", []string{"1091102"}, cake, Secondary},
		"related":                {"5620104", nil, cake, Related},
		"divergent":              {"6204000", nil, cake, Divergent},
		"unclassified":           {"6204000", nil, nil, Indeterminate},
		"unknown code":           {"9999999", nil, cake, Indeterminate},
		"no code (a person)":     {"", nil, cake, Indeterminate},
		"one category is enough": {"4789002", nil, []string{"confeitaria", "flores"}, Direct},
	} {
		if got := Compare(c.primary, c.secondary, c.categories, nil).Compatibility; got != c.want {
			t.Errorf("%s: %s, want %s", name, got, c.want)
		}
	}
	if Compare("6204000", nil, cake, []Override{{"6204000", "confeitaria", true}}).Compatibility != Direct {
		t.Error("an override counts")
	}
}

func TestClassify(t *testing.T) {
	if got := Classify([]string{"Bolos de festa", "Camisetas", "Coisa nenhuma"}); !slices.Equal(got, []string{"confeitaria", "festas", "vestuario"}) {
		t.Errorf("%v", got)
	}
	if got := Classify([]string{"Floresta", "Xyz"}); slices.Contains(got, "confeitaria") {
		t.Errorf("%v", got)
	}
}
