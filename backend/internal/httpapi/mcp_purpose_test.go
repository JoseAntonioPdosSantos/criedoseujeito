package httpapi_test

import (
	"net/http"
	"net/url"
	"slices"
	"strings"
	"testing"

	"criedoseujeito/api/internal/plans"
)

// What a connection is for bounds what it reads, whatever the role allows and the page marked (decision 0067).
func TestMCPPurposeBoundsTheScopes(t *testing.T) {
	e := mcpSetup(t)
	cookie := e.login("a@exemplo.test")
	with := func(purpose, scope string) tokens {
		t.Helper()
		code := e.codeFrom(e.consent(cookie, e.ids["a"], scope, func(f url.Values) { f.Set("purpose", purpose) }))
		status, out := e.tokenRequest(exchange(code))
		if status != http.StatusOK {
			t.Fatalf("token: %d", status)
		}
		return out
	}
	kitchen := with("PRODUCAO", everyScope)
	if names := e.toolNames(kitchen.Access); !slices.Equal(names, []string{"business_agenda", "business_cardapio", "business_producao_da_semana"}) {
		t.Errorf("kitchen tools: %v", names)
	}
	if a := e.call(kitchen.Access, "business_financeiro_do_mes", map[string]any{"mes": "2027-01"}); a.code() != "FORBIDDEN" {
		t.Errorf("kitchen reads money: %s", a.raw)
	}
	// Even a stored scope beyond the purpose opens nothing.
	e.exec(`UPDATE mcp_grant SET scopes = scopes || '{finance:read}'::text[] WHERE purpose = 'PRODUCAO'`)
	if names := e.toolNames(kitchen.Access); slices.Contains(names, "business_financeiro_do_mes") {
		t.Error("a scope added behind the purpose opened the money")
	}
	if w := e.consent(cookie, e.ids["a"], "finance:read", func(f url.Values) { f.Set("purpose", "PRODUCAO") }); w.Code != http.StatusUnprocessableEntity {
		t.Errorf("nothing left for the purpose: %d", w.Code)
	}
	if w := e.consent(cookie, e.ids["a"], everyScope, func(f url.Values) { f.Set("purpose", "OUTRA") }); w.Code != http.StatusUnprocessableEntity {
		t.Errorf("unknown purpose: %d", w.Code)
	}
	if w := e.do("GET", "/oauth/conexoes", "", cookie); !strings.Contains(w.Body.String(), "Produção.") {
		t.Errorf("the purpose is not shown: %d", w.Code)
	}
}

// The function is chosen in a plan only where the platform turned the access on.
func TestMCPFunctionIsOfferedOnlyWhenOn(t *testing.T) {
	state := func() string {
		for _, c := range plans.Capabilities() {
			if c.Key == "integrations" {
				return c.State
			}
		}
		return ""
	}
	t.Setenv("MC_FEATURE_MCP", "")
	if got := state(); got != plans.Planned {
		t.Errorf("off: %s", got)
	}
	t.Setenv("MC_FEATURE_MCP", "on")
	if got := state(); got != plans.Validated {
		t.Errorf("on: %s", got)
	}
}
