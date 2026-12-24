package identity

import (
	"crypto/rand"
	"errors"
	"strings"
	"unicode"
	"unicode/utf8"
)

// A password that is easy to guess is refused wherever one is set (signup, account, the
// platform's staff, the command line). The rules are few and certain, not a score.

// ErrWeakPassword is a password that cannot be used. Its text is for the person.
var ErrWeakPassword = errors.New("Use pelo menos 6 caracteres, com letras, números e um caractere especial (como ! @ # -), sem sequências (123, abc) nem repetições (aaa).")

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

// CheckStrength asks for letters, digits and a special character, and refuses the short, the common and the
// predictable. The screens say the same rules (packages/comum/campos.js); this is what decides.
func CheckStrength(password string) error {
	n := utf8.RuneCountInString(password)
	if n < MinPasswordLen || len(password) > MaxPasswordLen {
		return ErrWeakPassword
	}
	var letter, digit, special bool
	for _, r := range password {
		switch {
		case unicode.IsLetter(r):
			letter = true
		case unicode.IsDigit(r):
			digit = true
		case !unicode.IsSpace(r):
			special = true
		}
	}
	if !letter || !digit || !special || common[squash(password)] || predictable(password) {
		return ErrWeakPassword
	}
	return nil
}

var keyboardRows = []string{"qwertyuiop", "asdfghjkl", "zxcvbnm"}

// predictable: three in a row going up or down (123, cba), three the same (aaa), or four neighbours of a keyboard row.
func predictable(p string) bool {
	rs := []rune(strings.ToLower(p))
	plain := func(r rune) bool { return r >= '0' && r <= '9' || r >= 'a' && r <= 'z' }
	for i := 2; i < len(rs); i++ {
		a, b, c := rs[i-2], rs[i-1], rs[i]
		if a == b && b == c || plain(a) && plain(b) && plain(c) && (b-a == 1 && c-b == 1 || a-b == 1 && b-c == 1) {
			return true
		}
	}
	for i := 3; i < len(rs); i++ {
		four := string(rs[i-3 : i+1])
		for _, row := range keyboardRows {
			if strings.Contains(row, four) {
				return true
			}
		}
	}
	return false
}

// Generate makes a password for someone who will change it: random, and within the rules.
func Generate() string {
	for {
		t := rand.Text()
		p := strings.ToLower(t[:5]) + "-" + t[5:10] + "-" + t[10:15] + "!7"
		if CheckStrength(p) == nil {
			return p
		}
	}
}
