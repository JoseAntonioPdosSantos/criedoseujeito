package tenant

import "testing"

// A signup asks only for the address of its name, or one of those offered for it.
func TestChosenSlug(t *testing.T) {
	for _, c := range []struct {
		name, slug string
		ok         bool
	}{
		{"Meu Pedaço", "meu-pedaco", true},
		{"Meu Pedaço", "meu-pedaco-2", true},
		{"Meu Pedaço", "meu-pedaco-x7k2q", true},
		{"Meu Pedaço", "outra-loja", false},
		{"Meu Pedaço", "meu-pedaco-da-vizinha", false},
		{"Meu Pedaço", "Meu-Pedaco", false},
		{"Painel", "painel", false}, // the system's own
		{"Painel", "painel-doces", true},
	} {
		if got := ChosenSlug(c.name, c.slug); got != c.ok {
			t.Errorf("ChosenSlug(%q, %q) = %v", c.name, c.slug, got)
		}
	}
	for name, want := range map[string]string{
		"Ateliê da Maria": "atelie-da-maria", "Casa & Estilo": "casa-estilo", "Espaço   Criativo": "espaco-criativo", "Studio 2027": "studio-2027",
	} {
		if got := SlugFor(name); got != want {
			t.Errorf("SlugFor(%q) = %q, want %q", name, got, want)
		}
	}
}
