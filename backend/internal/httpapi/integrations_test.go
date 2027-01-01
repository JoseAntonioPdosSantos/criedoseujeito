package httpapi_test

import (
	"context"
	"net/http"
	"os"
	"strings"
	"testing"

	"criedoseujeito/api/internal/containment"
)

// Integrations that do not exist yet (E-V2-19): what holds their place today, and what keeps them closed.

func routes(t *testing.T) (out [][2]string) {
	t.Helper()
	raw, err := os.ReadFile("testdata/routes.txt")
	if err != nil {
		t.Fatal(err)
	}
	for _, line := range strings.Split(strings.TrimSpace(string(raw)), "\n") {
		f := strings.Fields(line)
		out = append(out, [2]string{f[1], f[2]})
	}
	return out
}

// There is no server for events, supply, quotes or economics. The one for assistants (decision 0066) is the
// protocol endpoints and their authorization, and nothing else.
func TestNoIntegrationIsExposed(t *testing.T) {
	for _, r := range routes(t) {
		if r[1] == "/mcp/business" || r[1] == "/mcp/commerce" || strings.HasPrefix(r[1], "/oauth/") || strings.HasPrefix(r[1], "/.well-known/oauth-") {
			continue
		}
		for _, word := range []string{"/mcp", "/events", "/webhook", "/supply", "/rfq", "/economics", "/oauth"} {
			if strings.Contains(r[1], word) {
				t.Errorf("%s %s is exposed", r[0], r[1])
			}
		}
	}
}

// The only key an agent gets today opens the import routes of one shop, and nothing else of any area.
func TestAMachineKeyReachesNothingElse(t *testing.T) {
	e := setup(t)
	key := e.issueKey(e.templateAdmin(t), "a", "", 201)
	fill := strings.NewReplacer("{id}", "00000000-0000-0000-0000-000000000000", "{shop}", "loja-a", "{slug}", "loja-a",
		"{protocol}", "X", "{purpose}", "GIFT", "{product}", "x", "{photo}", "00000000-0000-0000-0000-000000000000")
	checked := 0
	for _, r := range routes(t) {
		path := fill.Replace(r[1])
		private := strings.HasPrefix(path, "/api/v1/shop/") || strings.HasPrefix(path, "/api/v1/admin/") || strings.HasPrefix(path, "/api/v1/account")
		if !private || strings.Contains(path, "{") || strings.Contains(path, "/auth/") || path == "/api/v1/account/login" || strings.HasSuffix(path, "/logout") ||
			strings.HasPrefix(path, "/api/v1/account/recover") {
			continue
		}
		checked++
		if w := e.do(r[0], path, "", nil, "Authorization", "Bearer "+key); w.Code < 400 {
			t.Errorf("%s %s with an import key: %d %s", r[0], path, w.Code, w.Body)
		}
	}
	if checked < 100 {
		t.Fatalf("only %d routes tried", checked)
	}
	if code, body := e.agent(key, http.MethodGet, "/catalog", ""); code >= 500 {
		t.Errorf("the key itself: %d %s", code, body)
	}
}

// What cost and economics keep carries nothing of a customer, so nothing of one can leave through them.
func TestCostRecordsHoldNoPersonalData(t *testing.T) {
	e := setup(t)
	var n int
	if err := e.admin.QueryRow(context.Background(), `SELECT count(*) FROM information_schema.columns
		WHERE table_schema = 'public' AND (table_name LIKE 'cost\_%' OR table_name = 'order_cost_snapshot')
		AND column_name ~ '(phone|email|address|contact|customer|account|cpf)'`).Scan(&n); err != nil || n != 0 {
		t.Errorf("personal columns in cost tables: %d %v", n, err)
	}
	// Containment is on unless someone turns it off; what waits for a gate is off unless turned on.
	if !containment.On(context.Background(), e.pool, containment.Space) {
		t.Error("containment is off by default")
	}
}
