package textguard

import "testing"

func TestScreen(t *testing.T) {
	for _, s := range []string{"fale em https://x.y", "meu @doce", "a@b.com", "(81) 99999-0000", "chama no zap", "loja.com.br"} {
		if !Contact(s) {
			t.Errorf("contact not seen: %q", s)
		}
	}
	for _, s := range []string{"tenho alergia a nozes", "sem glúten por favor", "é diabética"} {
		if !Health(s) {
			t.Errorf("health not seen: %q", s)
		}
	}
	for _, s := range []string{"Bolo para 30 pessoas, tema jardim, dia 12/03", "Até R$ 250,00"} {
		if Contact(s) || Health(s) {
			t.Errorf("refused: %q", s)
		}
	}
}
