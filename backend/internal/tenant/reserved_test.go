package tenant

import (
	"os"
	"slices"
	"strings"
	"testing"
)

// No new shop takes an address the platform answers: not by choosing it, not from its name.
func TestAddressesOfThePlatformAreReserved(t *testing.T) {
	for _, slug := range NewlyReserved {
		if ValidSlug(slug) {
			t.Errorf("%q may be chosen", slug)
		}
		if got := SlugFor(slug); got == slug || !ValidSlug(got) {
			t.Errorf("a shop named %q gets %q", slug, got)
		}
		if ChosenSlug(slug, slug) {
			t.Errorf("signup takes %q", slug)
		}
	}
	// Every first word of a route of the system is reserved, whatever is added later.
	raw, err := os.ReadFile("../httpapi/testdata/routes.txt")
	if err != nil {
		t.Fatal(err)
	}
	for _, line := range strings.Split(strings.TrimSpace(string(raw)), "\n") {
		first, _, _ := strings.Cut(strings.TrimPrefix(strings.Fields(line)[2], "/"), "/")
		if first == "" || strings.ContainsAny(first, "{.") || slices.Contains(Reserved(), first) {
			continue
		}
		t.Errorf("a shop could take %q, the first word of a route", first)
	}
}
