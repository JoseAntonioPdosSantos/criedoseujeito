package identity

import "testing"

func TestWeakPasswordsAreRefused(t *testing.T) {
	for _, weak := range []string{
		"", "123456", "12345678", "1234567890", "0123456789", "senha123", "Senha-123", "SENHA 1234", "password123", "qwertyuiop",
		"aaaaaaaaaaaa", "1212121212", "abcdefghijkl", "9876543210", "meucake123", "123456789012345678901234567890"[:9],
		"a1", string(make([]byte, MaxPasswordLen+1)),
		"1234567891", "abcdef", "so-letras", "12-34-56", "semsimbolo7", "Ab1!", "xaaa-7k", "k123-m", "k-cba-7", "qwer-7k", "Senha@123", "senha@1",
	} {
		if err := CheckStrength(weak); err == nil {
			t.Errorf("accepted %q", weak)
		}
		if _, err := HashPassword(NewUserID(), weak); err == nil {
			t.Errorf("hashed %q", weak)
		}
	}
	for _, fine := range []string{"a7-k9z", "senha-de-teste-7k2", "bolo de cenoura 2026!", "Quero-um-Bolo!7", "doce-7lua", "Ção#91x", Generate(), Generate()} {
		if err := CheckStrength(fine); err != nil {
			t.Errorf("refused %q: %v", fine, err)
		}
	}
}
