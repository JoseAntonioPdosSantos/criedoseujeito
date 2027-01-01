package mcpauth

import (
	"slices"
	"testing"

	"criedoseujeito/api/internal/identity"
)

func TestRedirectAddresses(t *testing.T) {
	c := Client{RedirectURIs: []string{"https://app.exemplo.test/volta", "http://127.0.0.1/callback", "http://[::1]/callback", "http://localhost/oauth/callback"}}
	for _, uri := range []string{"https://app.exemplo.test/volta", "http://127.0.0.1:51000/callback", "http://[::1]:9/callback", "http://localhost:6274/oauth/callback"} {
		if !c.AllowsRedirect(uri) {
			t.Errorf("%s refused", uri)
		}
	}
	for _, uri := range []string{"", "https://app.exemplo.test/volta?x=1", "https://app.exemplo.test:8443/volta", "https://app.exemplo.test/volta/",
		"https://app.exemplo.test.atacante.test/volta", "http://app.exemplo.test/volta", "http://localhost:51000/callback",
		"http://127.0.0.1:51000/outro", "http://127.0.0.2:51000/callback", "http://x@127.0.0.1:1/callback", "javascript:alert(1)",
		"http://127.0.0.1/callback#f"} {
		if c.AllowsRedirect(uri) {
			t.Errorf("%s allowed", uri)
		}
	}
	for _, bad := range []string{"http://exemplo.test/a", "ftp://127.0.0.1/a", "https://a.test/b c", "https://a.test;x/", "/relativo"} {
		if CheckRedirect(bad) == nil {
			t.Errorf("%s registrable", bad)
		}
	}
}

func TestScopesByRole(t *testing.T) {
	all := ScopeNames()
	if got := Allowed(identity.RoleOwner, all); !slices.Equal(got, all) {
		t.Errorf("owner: %v", got)
	}
	if got := Allowed(identity.RoleAttendant, all); !slices.Equal(got, []string{"production:read", "orders:read", "schedule:read", "catalog:read", "reviews:read"}) {
		t.Errorf("attendant: %v", got)
	}
	for _, role := range []identity.Role{identity.RoleProduction, "", "ADMIN"} {
		if got := Allowed(role, all); len(got) != 0 {
			t.Errorf("%q: %v", role, got)
		}
	}
	if got := Allowed(identity.RoleOwner, []string{"shop:write", "orders:read"}); !slices.Equal(got, []string{"orders:read"}) {
		t.Errorf("unknown scopes: %v", got)
	}
}
