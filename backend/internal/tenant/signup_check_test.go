package tenant

import "testing"

func TestSignupCheck(t *testing.T) {
	check := func(shop, email string) bool {
		in := Signup{ShopName: shop, Email: email}
		return in.Check() == nil
	}
	for _, name := range []string{"     .", ".", ". a", "..a", "!!!", "  ", "1234", "- Doces", "a."} {
		if check(name, "ana@exemplo.com.br") {
			t.Errorf("name %q was taken", name)
		}
	}
	for _, name := range []string{"Doces da Ana", "Zé", "7 Sabores", "D'Ana & Filhos", "  Bolos   Bia  "} {
		if !check(name, "ana@exemplo.com.br") {
			t.Errorf("name %q was refused", name)
		}
	}
	for _, email := range []string{"  mm", "mm", "a@b", "a@b.c", "a@.com", "a@x..com", "a..b@x.com", "a@-x.com", "Ana <a@x.com>", "a@x.com\nBcc: z@x.com"} {
		if check("Doces", email) {
			t.Errorf("e-mail %q was taken", email)
		}
	}
	for _, email := range []string{" Ana@Exemplo.com.br ", "a.b+c@sub.dominio.io", "o'neil@x.co"} {
		if !check("Doces", email) {
			t.Errorf("e-mail %q was refused", email)
		}
	}
}
