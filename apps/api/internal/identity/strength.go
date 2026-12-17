package identity

import (
	"errors"
	"strings"
	"unicode/utf8"
)

// A password that is easy to guess is refused wherever one is set (signup, account, the
// platform's staff, the command line). The rules are few and certain, not a score.

// ErrWeakPassword is a password that cannot be used. Its text is for the person.
var ErrWeakPassword = errors.New("Use uma senha de 10 a 200 caracteres, sem ser uma senha comum (como 123456 ou senha123) nem sequência ou repetição.")

// common are passwords everybody tries first. Compared without case and without anything
// but letters and digits, so "Senha-123" and "senha123" count as the same.
var common = map[string]bool{}

func init() {
	for _, p := range strings.Fields(`123456 1234567 12345678 123456789 1234567890 12345678910 0123456789 111111 11111111 1111111111
		123123 123123123 654321 987654321 000000 00000000 123321 112233 121212 159753 147258369
		password password1 password123 passw0rd senha senha1 senha12 senha123 senha1234 senha12345 senha123456 minhasenha mudar123 mudar@123
		admin admin123 admin1234 administrador root toor qwerty qwerty123 qwertyuiop qazwsx abc123 abcd1234 abcdefghij
		iloveyou letmein welcome welcome1 teste teste123 testando123 meucake meucake123 criedoseujeito bolo bolo123 doces doces123 confeitaria
		brasil brasil123 flamengo corinthians palmeiras saopaulo gabriel123 mariana123 camila123 lucas123 123mudar`) {
		common[p] = true
	}
}

func squash(s string) string {
	var b strings.Builder
	for _, r := range strings.ToLower(s) {
		if r >= 'a' && r <= 'z' || r >= '0' && r <= '9' {
			b.WriteRune(r)
		}
	}
	return b.String()
}

// CheckStrength refuses short, long, common, repeated and sequential passwords.
func CheckStrength(password string) error {
	n := utf8.RuneCountInString(password)
	if n < MinPasswordLen || len(password) > MaxPasswordLen {
		return ErrWeakPassword
	}
	if common[squash(password)] {
		return ErrWeakPassword
	}
	distinct := map[rune]bool{}
	for _, r := range password {
		distinct[r] = true
	}
	if len(distinct) < 4 {
		return ErrWeakPassword // "aaaaaaaaaa", "1212121212"
	}
	if sequence(password) {
		return ErrWeakPassword // "abcdefghijk", "9876543210"
	}
	return nil
}

// sequence: every character follows the one before by +1 or by -1.
func sequence(p string) bool {
	rs := []rune(strings.ToLower(p))
	for _, step := range []rune{1, -1} {
		ok := true
		for i := 1; i < len(rs); i++ {
			if rs[i]-rs[i-1] != step {
				ok = false
				break
			}
		}
		if ok {
			return true
		}
	}
	return false
}
