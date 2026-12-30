package plans

import (
	"strings"
	"testing"
)

func TestOnlyWhatGetsTighterHasToBeGivenUp(t *testing.T) {
	n := func(v int) *int { return &v }
	big := Limits{MaxProducts: 20, MaxProductPhotos: 20, MaxUsers: n(2), MaxWhatsApp: n(3), Features: &Features{Sheets: true, Supplies: true}}
	small := Limits{MaxProducts: 3, MaxProductPhotos: 3, MaxUsers: n(1), MaxWhatsApp: n(1), Features: &Features{}}
	used := Usage{Products: 5, ProductPhotos: 2, Users: 2, WhatsApp: 2, Sheets: 4}

	got := strings.Join(Excess(big, small, used), "|")
	for _, want := range []string{"produtos ativos de 5 para 3", "usuários de 2 para 1", "WhatsApp de 2 para 1", "fichas técnicas (4 em uso)"} {
		if !strings.Contains(got, want) {
			t.Errorf("missing %q in %q", want, got)
		}
	}
	if strings.Contains(got, "foto") || strings.Contains(got, "insumos") {
		t.Errorf("asked for what fits: %q", got)
	}
	if todo := Excess(small, big, used); len(todo) != 0 {
		t.Errorf("going up asks nothing: %v", todo)
	}
	if todo := Excess(big, small, Usage{Products: 3, Users: 1, WhatsApp: 1}); len(todo) != 0 {
		t.Errorf("a shop that fits: %v", todo)
	}
	// Connections that could not be counted do not pass for none.
	if todo := Excess(big, small, Usage{WhatsApp: -1}); len(todo) != 1 {
		t.Errorf("unknown connections: %v", todo)
	}
}
