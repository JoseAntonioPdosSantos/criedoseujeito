package intelligence

import "testing"

func TestNothingTypedIsKept(t *testing.T) {
	for text, want := range map[string]string{"Bolo de cenoura da Ana": "bolo", "meu telefone 79 99999-0000": "outras", "": "sem_categoria", "Brigadeiros": "doce"} {
		if got := Category("", text); got != want {
			t.Errorf("%q: %s", text, got)
		}
	}
}
