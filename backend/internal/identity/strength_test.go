package identity

import "testing"

func TestWeakPasswordsAreRefused(t *testing.T) {
	for _, weak := range []string{
		"", "123456", "12345678", "1234567890", "0123456789", "senha123", "Senha-123", "SENHA 1234", "password123", "qwertyuiop",
		"aaaaaaaaaaaa", "1212121212", "abcdefghijkl", "9876543210", "meucake123", "123456789012345678901234567890"[:9],
		"a1", string(make([]byte, MaxPasswordLen+1)),
	} {
		if err := CheckStrength(weak); err == nil {
			t.Errorf("accepted %q", weak)
		}
		if _, err := HashPassword(weak); err == nil {
			t.Errorf("hashed %q", weak)
		}
	}
	for _, fine := range []string{"senha-de-teste-123", "bolo de cenoura 2026", "Quero-um-Bolo!7", "correct horse battery"} {
		if err := CheckStrength(fine); err != nil {
			t.Errorf("refused %q: %v", fine, err)
		}
	}
}
