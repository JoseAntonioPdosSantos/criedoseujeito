package httpapi_test

import (
	"context"
	"net/http"
	"net/url"
	"slices"
	"strconv"
	"strings"
	"testing"
)

const writeScopes = "schedule:read schedule:write catalog:write pricing:write orders:write orders:cancel alerts:read"

// prepared asks for a change and returns its id.
func (e *env) prepared(token, tool string, args map[string]any) string {
	e.t.Helper()
	a := e.call(token, tool, args)
	id, _ := a.Data["acao"].(string)
	if a.Status != "ok" || id == "" || !strings.Contains(a.Data["aprovar_em"].(string), "/oauth/acoes/"+id) {
		e.t.Fatalf("%s: %s", tool, a.raw)
	}
	return id
}

func (e *env) approve(cookie *http.Cookie, shop, id, decision, secret string) int {
	e.t.Helper()
	body := url.Values{"step": {"decide"}, "decision": {decision}, "password": {secret}}.Encode()
	return e.do("POST", "/oauth/acoes/"+id+"?loja="+e.ids[shop], body, cookie, "Content-Type", "application/x-www-form-urlencoded").Code
}

func TestMCPWritesAreOffByDefault(t *testing.T) {
	t.Setenv("MC_FEATURE_MCP_WRITE", "")
	t.Setenv("MC_FEATURE_MCP_ALERTS", "")
	e := mcpSetup(t)
	out := e.linkAssistant("a@exemplo.test", "a", everyScope+" "+writeScopes)
	names := e.toolNames(out.Access)
	if len(names) != 8 || strings.Contains(out.Scope, "write") || strings.Contains(out.Scope, "alerts") {
		t.Errorf("off: %v %q", names, out.Scope)
	}
	if w := e.do("GET", "/oauth/acoes/00000000-0000-0000-0000-000000000000", "", e.login("a@exemplo.test")); w.Code != http.StatusNotFound {
		t.Errorf("approval page: %d", w.Code)
	}
}

func TestMCPChangeNeedsApprovalAndRunsOnce(t *testing.T) {
	t.Setenv("MC_FEATURE_MCP_WRITE", "on")
	t.Setenv("MC_FEATURE_MCP_ALERTS", "on")
	e := mcpSetup(t)
	cookie := e.login("a@exemplo.test")
	e.publish(cookie, 6)
	customer := e.customerOf("a", ana)
	days := e.days(customer, cakeQuery(oneTier)).Days
	day, other := days[0], days[1]
	total, ceiling := e.price(customer)
	body := strings.Replace(orderBody(day, total, ""), `"ceilingCents":`+strconv.FormatInt(total*11/10, 10), `"ceilingCents":`+strconv.FormatInt(ceiling, 10), 1)
	code, order := e.submit(customer, key1, body)
	if code != 201 {
		t.Fatalf("order: %d %+v", code, order)
	}
	owner := e.linkAssistant("a@exemplo.test", "a", writeScopes)
	desk := e.linkAssistant("atendente@exemplo.test", "a", writeScopes)

	if names := e.toolNames(desk.Access); slices.Contains(names, "business_fechar_data") || slices.Contains(names, "business_alertas") ||
		!slices.Contains(names, "business_avancar_pedido") || !slices.Contains(names, "business_executar_acao") {
		t.Errorf("attendant tools: %v", names)
	}
	if a := e.call(owner.Access, "business_alertas", map[string]any{}); a.Data["pedidos_aguardando_resposta"] != 1.0 {
		t.Errorf("alerts: %s", a.raw)
	}
	if a := e.call(owner.Access, "business_estorno", map[string]any{}); a.code() != "FORBIDDEN" && a.code() != "DATA_UNAVAILABLE" {
		t.Errorf("refund: %s", a.raw)
	}

	// Preparing changes nothing; only an approval by the person of the consent, with the password, lets it run.
	id := e.prepared(owner.Access, "business_fechar_data", map[string]any{"data": other, "aberta": false})
	blocked := func() bool {
		var n int
		if err := e.admin.QueryRow(context.Background(), `SELECT count(*) FROM schedule WHERE settings->'blocked' ? $1`, other).Scan(&n); err != nil {
			t.Fatal(err)
		}
		return n > 0
	}
	run := func(token, action, key string) answer {
		return e.call(token, "business_executar_acao", map[string]any{"acao": action, "chave": key})
	}
	if a := run(owner.Access, id, "chave-0001"); a.code() != "APPROVAL_REQUIRED" || blocked() {
		t.Errorf("before approval: %s", a.raw)
	}
	page := e.do("GET", "/oauth/acoes/"+id+"?loja="+e.ids["a"], "", cookie)
	if page.Code != 200 || !strings.Contains(page.Body.String(), "fechada") {
		t.Errorf("approval page: %d %s", page.Code, page.Body)
	}
	if got := e.approve(e.login("atendente@exemplo.test"), "a", id, "allow", password); got != http.StatusNotFound {
		t.Errorf("another person approves: %d", got)
	}
	if got := e.approve(e.login("b@exemplo.test"), "a", id, "allow", password); got != http.StatusNotFound {
		t.Errorf("another shop approves: %d", got)
	}
	if got := e.approve(cookie, "a", id, "allow", "errada"); got != http.StatusUnauthorized {
		t.Errorf("wrong password: %d", got)
	}
	if got := e.approve(cookie, "a", id, "allow", password); got != http.StatusSeeOther {
		t.Fatalf("approve: %d", got)
	}
	e.exec(`INSERT INTO mcp_block (kind, value) VALUES ('TOOL', 'business_fechar_data')`)
	if a := run(owner.Access, id, "chave-0001"); a.code() != "TEMPORARY_FAILURE" || blocked() {
		t.Errorf("turned off after approval: %s", a.raw)
	}
	e.exec(`DELETE FROM mcp_block`)
	if a := run(desk.Access, id, "chave-0001"); a.code() == "ok" {
		t.Errorf("another consent executes: %s", a.raw)
	}
	if a := run(owner.Access, id, "chave-0001"); a.code() != "ok" || !blocked() {
		t.Fatalf("execute: %s", a.raw)
	}
	if a := run(owner.Access, id, "chave-0001"); a.code() != "ok" || a.Data["acao"] != id {
		t.Errorf("replay: %s", a.raw)
	}
	if a := run(owner.Access, id, "chave-0002"); a.code() != "IDEMPOTENCY_CONFLICT" {
		t.Errorf("another key: %s", a.raw)
	}

	// Data that moved after the preview stops the change.
	stale := e.prepared(owner.Access, "business_fechar_data", map[string]any{"data": other, "aberta": true})
	e.approve(cookie, "a", stale, "allow", password)
	e.exec(`UPDATE schedule SET settings = jsonb_set(settings, '{holdHours}', '24')`)
	if a := run(owner.Access, stale, "chave-0003"); a.code() != "VERSION_CONFLICT" || !blocked() {
		t.Errorf("stale: %s", a.raw)
	}
	refused := e.prepared(owner.Access, "business_fechar_data", map[string]any{"data": other, "aberta": true})
	e.approve(cookie, "a", refused, "deny", "")
	if a := run(owner.Access, refused, "chave-0004"); a.code() != "APPROVAL_REQUIRED" {
		t.Errorf("refused: %s", a.raw)
	}
	old := e.prepared(owner.Access, "business_fechar_data", map[string]any{"data": other, "aberta": true})
	e.approve(cookie, "a", old, "allow", password)
	e.exec(`UPDATE mcp_action SET expires_at = now() - interval '1 second' WHERE id::text = $1`, old)
	if a := run(owner.Access, old, "chave-0005"); a.code() != "APPROVAL_EXPIRED" {
		t.Errorf("expired: %s", a.raw)
	}

	// An order is answered with the rules of the panel, and nobody is messaged.
	sent := len(e.wa.sent)
	confirm := e.prepared(desk.Access, "business_avancar_pedido", map[string]any{"pedido": order.Protocol, "decisao": "confirmar", "valor_combinado": true})
	attendant := e.login("atendente@exemplo.test")
	if got := e.approve(attendant, "a", confirm, "allow", password); got != http.StatusSeeOther {
		t.Fatalf("attendant approves: %d", got)
	}
	if a := run(desk.Access, confirm, "chave-0006"); a.code() != "ok" || a.Data["situacao"] != "confirmado" {
		t.Fatalf("confirm: %s", a.raw)
	}
	var status string
	var costs int
	if err := e.admin.QueryRow(context.Background(), `SELECT status, (SELECT count(*) FROM order_cost_snapshot WHERE order_id = o.id) FROM customer_order o WHERE protocol = $1`,
		order.Protocol).Scan(&status, &costs); err != nil || status != "CONFIRMADO" || costs != 1 || len(e.wa.sent) != sent {
		t.Errorf("order: %s costs=%d messages=%d %v", status, costs, len(e.wa.sent)-sent, err)
	}

	// The menu changes only in the draft.
	price := e.call(owner.Access, "business_atualizar_preco", map[string]any{"produto": "nao existe", "preco_por_kg_centavos": 100})
	if price.code() != "INVALID_ARGUMENT" {
		t.Errorf("unknown product: %s", price.raw)
	}
	var trail int
	if err := e.admin.QueryRow(context.Background(), `SELECT count(*) FROM audit_log WHERE tenant_id::text = $1 AND action LIKE 'ASSISTANT:%'`, e.ids["a"]).Scan(&trail); err != nil || trail != 2 {
		t.Errorf("trail: %d %v", trail, err)
	}
}
