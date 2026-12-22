package catalog

import (
	"strings"
	"testing"

	"criedoseujeito/api/internal/product"
)

func TestPendingNamesWhatCustomersDoNotSeeYet(t *testing.T) {
	published := NewDocument(Policy{Mode: ByWeight, ToleranceBps: 1000})
	published.Zones = []Zone{{ID: "a", Name: "Centro", Active: true}, {ID: "b", Name: "Norte", Active: true}}
	published.ProductTypes = []product.Type{{ID: "t", Name: "Torta", Active: true}}
	draft := NewDocument(Policy{Mode: ByWeight, ToleranceBps: 1000})
	draft.Zones = []Zone{{ID: "a", Name: "Centro", Active: true}, {ID: "b", Name: "Norte"}, {ID: "c", Name: "Sul", Active: true}}
	draft.ProductTypes = []product.Type{{ID: "t", Name: "Torta", Active: true, Summary: "De limão"}, {ID: "p", Name: "Pudim", Active: true}}

	got := Pending(&published, &draft)
	if len(got) != 2 || got[0].Group != "zones" || got[1].Group != "products" {
		t.Fatalf("zones and products changed: %+v", got)
	}
	text := strings.Join(append(got[0].Lines, got[1].Lines...), " | ")
	for _, want := range []string{"1 novas: Sul", "1 retiradas: Norte", "1 novos: Pudim", "1 alterados: Torta"} {
		if !strings.Contains(text, want) {
			t.Errorf("missing %q in %q", want, text)
		}
	}
	if same := Pending(&published, &published); len(same) != 0 {
		t.Fatalf("equal documents have no pending changes: %+v", same)
	}
}

func TestPendingReportsRuleChanges(t *testing.T) {
	live, next := NewDocument(Policy{Mode: ByWeight, ToleranceBps: 1000}), NewDocument(Policy{Mode: ByWeight, ToleranceBps: 1000})
	next.Policy.ToleranceBps += 100
	got := Pending(&live, &next)
	if len(got) != 1 || got[0].Group != "rules" {
		t.Fatalf("a rule change is reported as such: %+v", got)
	}
}
