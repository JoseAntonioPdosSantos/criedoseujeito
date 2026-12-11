package catalog

import (
	"strings"
	"testing"
)

func option(id, name string, active bool) Option {
	return Option{ID: id, Name: name, Active: active, Look: "generic", Charge: PerKg, Contains: []string{}, MayContain: []string{}}
}

func TestPendingNamesWhatCustomersDoNotSeeYet(t *testing.T) {
	published := Template()
	published.Options[Sponge] = []Option{option("a", "Baunilha", true), option("b", "Chocolate", true), option("c", "Cenoura", true)}
	draft := Template()
	draft.Options[Sponge] = []Option{option("a", "Baunilha", true), option("b", "Chocolate", false), option("c", "Cenoura", true),
		option("d", "Matcha", true), option("e", "Escondida", false)}
	cents := int64(900)
	draft.Options[Sponge][2].PriceCents = &cents

	got := Pending(&published, &draft)
	if len(got) != 1 || got[0].Group != Sponge {
		t.Fatalf("only the sponge changed: %+v", got)
	}
	text := strings.Join(got[0].Lines, " | ")
	for _, want := range []string{"1 novas: Matcha", "1 retiradas: Chocolate", "1 alteradas: Cenoura"} {
		if !strings.Contains(text, want) {
			t.Errorf("missing %q in %q", want, text)
		}
	}
	if strings.Contains(text, "Escondida") {
		t.Errorf("an inactive new item changes nothing for customers: %q", text)
	}

	if same := Pending(&published, &published); len(same) != 0 {
		t.Fatalf("equal documents have no pending changes: %+v", same)
	}
}

func TestPendingWithNothingPublishedAndRuleChanges(t *testing.T) {
	draft := Template()
	draft.Options[Sponge] = []Option{option("a", "Baunilha", true)}
	got := Pending(nil, &draft)
	if len(got) == 0 || got[0].Group != Sponge || !strings.Contains(got[0].Lines[0], "1 novas: Baunilha") {
		t.Fatalf("with nothing published everything is new: %+v", got)
	}

	live := Template()
	next := Template()
	next.Policy.ToleranceBps += 100
	rules := Pending(&live, &next)
	if len(rules) != 1 || rules[0].Group != "rules" {
		t.Fatalf("a rule change is reported as such: %+v", rules)
	}
}
