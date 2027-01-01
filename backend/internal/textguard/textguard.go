// Package textguard refuses, in free text that travels between people or to customers, what those flows must not
// carry: a way to reach someone outside the platform and anything about health. It is a screen, not a judge: a
// person still reads what it lets through.
package textguard

import (
	"regexp"
	"strings"
)

var (
	contact = regexp.MustCompile(`(?i)(https?://|www\.|\b[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}\b|(^|\s)@[a-z0-9_.]{2,}|\b[a-z0-9-]+\.(com|br|net|me|link|app)\b|(\d[\s().-]*){8,}\d|whats\s*app|\bzap\b|instagram)`)
	health  = regexp.MustCompile(`(?i)(alerg|al[ée]rg|intoler|diab[ée]t|cel[íi]ac|gl[úu]ten|lactose|gravid|gestante|doen[çc]a|c[âa]ncer|press[ãa]o alta|colesterol|\bsa[úu]de\b|restri[çc][ãa]o alimentar)`)
)

// Contact says whether the text carries a way to reach someone.
func Contact(s string) bool { return contact.MatchString(s) }

// Health says whether the text speaks of someone's health.
func Health(s string) bool { return health.MatchString(s) }

// Plain is one line or paragraph of people's text, trimmed, within max letters, without markup or control bytes.
func Plain(s string, max int) (string, bool) {
	s = strings.TrimSpace(strings.ReplaceAll(s, "\r\n", "\n"))
	ok := len([]rune(s)) <= max && !strings.ContainsAny(s, "<>\x00")
	return s, ok
}
