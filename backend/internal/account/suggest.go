// Suggestions of @ from the name of the person (decision 0063). Only free ones are offered, by the same rules as
// choosing: the key that makes look-alikes one, the reserved words and the addresses of the shops.
package account

import (
	"context"
	"strconv"
	"strings"
	"unicode"

	"golang.org/x/text/unicode/norm"
)

const maxSuggestions = 3

// nameWords gives the words of a name in the letters an @ can have: accents off, anything else apart.
func nameWords(name string) []string {
	var b strings.Builder
	for _, r := range norm.NFD.String(name) {
		switch r = unicode.ToLower(r); {
		case unicode.Is(unicode.Mn, r): // the accent of the letter before
		case r >= 'a' && r <= 'z', r >= '0' && r <= '9':
			b.WriteRune(r)
		default:
			b.WriteByte(' ')
		}
	}
	return strings.Fields(b.String())
}

// candidates are the handles a name could give, the most natural first. Not all are usable or free.
func candidates(name string) []string {
	words := nameWords(name)
	for len(words) > 0 && (words[0][0] < 'a' || words[0][0] > 'z') {
		words = words[1:]
	}
	if len(words) == 0 {
		return nil
	}
	first, last := words[0], words[len(words)-1]
	var bases []string
	if len(words) > 1 {
		bases = []string{first + "." + last, first + "." + last[:1], first[:1] + "." + last, last + "." + first}
	}
	bases = append(bases, first)
	out := append([]string{}, bases...)
	for n := 2; n <= 40; n++ {
		number := strconv.Itoa(n)
		for _, base := range []string{bases[0], first} {
			if len(base) > handleMax-len(number) {
				base = strings.TrimRight(base[:handleMax-len(number)], "._")
			}
			out = append(out, base+number)
		}
	}
	return out
}

// SuggestHandles gives up to three free handles made from the name. None when the name gives none.
func (s *Service) SuggestHandles(ctx context.Context, name string) ([]string, error) {
	out := []string{}
	seen := map[string]bool{}
	for _, candidate := range candidates(name) {
		if len(candidate) > handleMax {
			candidate = strings.TrimRight(candidate[:handleMax], "._")
		}
		handle, err := ParseHandle(candidate)
		if err != nil {
			continue
		}
		key := HandleKey(handle)
		if seen[key] || reservedKey(key) {
			continue
		}
		seen[key] = true
		var taken bool
		if err := s.pool.QueryRow(ctx, `
			SELECT EXISTS (SELECT 1 FROM account_handle_claimed WHERE key_hash = $2)
			    OR EXISTS (SELECT 1 FROM tenant WHERE `+shopKey+` = $1)`, key, hash(key)).Scan(&taken); err != nil {
			return nil, err
		}
		if taken {
			continue
		}
		if out = append(out, handle); len(out) == maxSuggestions {
			break
		}
	}
	return out, nil
}
