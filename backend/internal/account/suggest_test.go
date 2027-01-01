package account

import (
	"slices"
	"testing"
)

func TestSuggestionsComeFromTheNameAndFitTheRules(t *testing.T) {
	got := candidates("  Ána Maria da Conceição ")
	if !slices.Equal(got[:3], []string{"ana.conceicao", "ana.c", "a.conceicao"}) {
		t.Errorf("first candidates: %v", got[:3])
	}
	for _, name := range []string{"", "   ", "123", "💐", "Я"} {
		if c := candidates(name); len(c) != 0 {
			t.Errorf("%q gave %v", name, c)
		}
	}
	for _, c := range candidates("Maximiliano Wolfeschlegelsteinhausen")[5:] {
		if len(c) > handleMax {
			t.Errorf("a numbered candidate is too long: %q", c)
		}
	}
}
