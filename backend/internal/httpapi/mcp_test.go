package httpapi_test

import (
	"context"
	"crypto/sha256"
	"encoding/base64"
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"net/url"
	"os"
	"slices"
	"strings"
	"testing"
	"time"

	"github.com/modelcontextprotocol/go-sdk/mcp"
)

// Access by assistants (decision 0066).

const (
	mcpOrigin   = "https://criedoseujeito.test"
	mcpResource = mcpOrigin + "/mcp/business"
	mcpApp      = "mcc_APLICATIVODETESTE0000000000"
	mcpOther    = "mcc_OUTROAPLICATIVO000000000000"
	mcpRedirect = "http://127.0.0.1:7777/callback"
	verifier    = "verificador-de-teste-com-quarenta-e-tres-caracteres-ou-mais"
)

const everyScope = "production:read orders:read schedule:read catalog:read reviews:read finance:read costs:read customers:read"

func mcpSetup(t *testing.T) *env {
	t.Helper()
	t.Setenv("MC_FEATURE_MCP", "on")
	t.Setenv("MC_PUBLIC_URL", mcpOrigin)
	e := setup(t)
	for _, id := range []string{mcpApp, mcpOther} {
		e.exec(`INSERT INTO mcp_client (id, name, redirect_uris) VALUES ($1, 'Assistente de teste', ARRAY['http://127.0.0.1/callback'])`, id)
	}
	e.exec(`INSERT INTO account_identity (user_id, email_verified_at) SELECT id, now() FROM app_user
		ON CONFLICT (user_id) DO UPDATE SET email_verified_at = now()`)
	return e
}

func challenge() string {
	sum := sha256.Sum256([]byte(verifier))
	return base64.RawURLEncoding.EncodeToString(sum[:])
}

func authorization(scope string) url.Values {
	return url.Values{"response_type": {"code"}, "client_id": {mcpApp}, "redirect_uri": {mcpRedirect}, "scope": {scope},
		"state": {"estado-1"}, "code_challenge": {challenge()}, "code_challenge_method": {"S256"}, "resource": {mcpResource}}
}

func (e *env) post(path string, form url.Values, cookie *http.Cookie, headers ...string) *httptest.ResponseRecorder {
	return e.do("POST", path, form.Encode(), cookie, append([]string{"Content-Type", "application/x-www-form-urlencoded"}, headers...)...)
}

// consent consents as a signed-in person and returns the answer sent to the application.
func (e *env) consent(cookie *http.Cookie, shop, scope string, change func(url.Values)) *httptest.ResponseRecorder {
	form := authorization(scope)
	form.Set("step", "consent")
	form.Set("shop", shop)
	form.Set("decision", "allow")
	form.Set("password", password)
	form["allow"] = strings.Fields(scope)
	if change != nil {
		change(form)
	}
	return e.post("/oauth/authorize", form, cookie)
}

func (e *env) codeFrom(w *httptest.ResponseRecorder) string {
	e.t.Helper()
	u, err := url.Parse(w.Header().Get("Location"))
	if w.Code != http.StatusSeeOther || err != nil || u.Query().Get("code") == "" {
		e.t.Fatalf("consent: %d %s %s", w.Code, w.Header().Get("Location"), w.Body)
	}
	if u.Query().Get("state") != "estado-1" || u.Query().Get("iss") != mcpOrigin || u.Host != "127.0.0.1:7777" {
		e.t.Errorf("answer to the application: %s", u)
	}
	return u.Query().Get("code")
}

type tokens struct {
	Access  string `json:"access_token"`
	Refresh string `json:"refresh_token"`
	Scope   string `json:"scope"`
	Expires int    `json:"expires_in"`
	Error   string `json:"error"`
}

func (e *env) tokenRequest(form url.Values) (int, tokens) {
	w := e.post("/oauth/token", form, nil)
	var out tokens
	_ = json.Unmarshal(w.Body.Bytes(), &out)
	return w.Code, out
}

func exchange(code string) url.Values {
	return url.Values{"grant_type": {"authorization_code"}, "code": {code}, "client_id": {mcpApp}, "redirect_uri": {mcpRedirect},
		"code_verifier": {verifier}, "resource": {mcpResource}}
}

func refreshing(token string) url.Values {
	return url.Values{"grant_type": {"refresh_token"}, "refresh_token": {token}, "client_id": {mcpApp}, "resource": {mcpResource}}
}

// linkAssistant runs the whole authorization for a person of a shop.
func (e *env) linkAssistant(email, shop, scope string) tokens {
	e.t.Helper()
	code := e.codeFrom(e.consent(e.login(email), e.ids[shop], scope, nil))
	status, out := e.tokenRequest(exchange(code))
	if status != http.StatusOK || out.Access == "" || out.Refresh == "" {
		e.t.Fatalf("token: %d %+v", status, out)
	}
	return out
}

func (e *env) rpc(token, method string, params any, headers ...string) (*httptest.ResponseRecorder, map[string]any) {
	e.t.Helper()
	body, err := json.Marshal(map[string]any{"jsonrpc": "2.0", "id": 1, "method": method, "params": params})
	if err != nil {
		e.t.Fatal(err)
	}
	h := append([]string{"Accept", "application/json, text/event-stream", "Mcp-Protocol-Version", "2025-11-25"}, headers...)
	if token != "" {
		h = append(h, "Authorization", "Bearer "+token)
	}
	w := e.do("POST", "/mcp/business", string(body), nil, h...)
	var out map[string]any
	_ = json.Unmarshal(w.Body.Bytes(), &out)
	return w, out
}

type answer struct {
	Status string         `json:"status"`
	Data   map[string]any `json:"data"`
	Error  *struct {
		Code string `json:"code"`
	} `json:"error"`
	Meta struct {
		RequestID string   `json:"request_id"`
		Timezone  string   `json:"timezone"`
		Currency  string   `json:"currency"`
		Warnings  []string `json:"warnings"`
		Next      string   `json:"next_cursor"`
	} `json:"meta"`
	raw string
}

func (a answer) code() string {
	if a.Error == nil {
		return a.Status
	}
	return a.Error.Code
}

func (e *env) call(token, tool string, args map[string]any) answer {
	e.t.Helper()
	w, out := e.rpc(token, "tools/call", map[string]any{"name": tool, "arguments": args})
	var a answer
	result, _ := out["result"].(map[string]any)
	raw, _ := json.Marshal(result["structuredContent"])
	if w.Code != http.StatusOK || result == nil || json.Unmarshal(raw, &a) != nil || a.Status == "" {
		e.t.Fatalf("%s %v: %d %s", tool, args, w.Code, w.Body)
	}
	if (a.Status == "error") != (result["isError"] == true) {
		e.t.Errorf("%s: isError does not match %s", tool, raw)
	}
	a.raw = w.Body.String()
	return a
}

func (e *env) toolNames(token string) []string {
	e.t.Helper()
	w, out := e.rpc(token, "tools/list", map[string]any{})
	result, _ := out["result"].(map[string]any)
	list, _ := result["tools"].([]any)
	if w.Code != http.StatusOK || result == nil {
		e.t.Fatalf("tools/list: %d %s", w.Code, w.Body)
	}
	names := []string{}
	for _, t := range list {
		names = append(names, t.(map[string]any)["name"].(string))
	}
	slices.Sort(names)
	return names
}

// every tool with arguments that are good for it on a day.
func everyCall(day string) map[string]map[string]any {
	d, _ := time.Parse("2006-01-02", day)
	return map[string]map[string]any{
		"business_producao_da_semana":   {"inicio": day},
		"business_resumo_do_dia":        {"data": day},
		"business_financeiro_do_mes":    {"mes": day[:7]},
		"business_margem_por_produto":   {"inicio": day, "fim": day},
		"business_agenda":               {"inicio": day, "fim": d.AddDate(0, 0, 6).Format("2006-01-02")},
		"business_cardapio":             {},
		"business_avaliacoes":           {},
		"business_clientes_que_sumiram": {},
	}
}

func TestMCPIsOffByDefault(t *testing.T) {
	t.Setenv("MC_FEATURE_MCP", "")
	t.Setenv("MC_PUBLIC_URL", mcpOrigin)
	e := setup(t)
	c := e.login("a@exemplo.test")
	checked := 0
	for _, r := range routes(t) {
		if r[1] != "/mcp/business" && !strings.HasPrefix(r[1], "/oauth/") && !strings.HasPrefix(r[1], "/.well-known/oauth-") {
			continue
		}
		checked++
		if w := e.do(r[0], r[1], "", c); w.Code != http.StatusNotFound {
			t.Errorf("%s %s while off: %d %s", r[0], r[1], w.Code, w.Body)
		}
	}
	if checked != 14 {
		t.Errorf("%d routes of the assistants", checked)
	}
}

func TestMCPDiscoveryAndRefusals(t *testing.T) {
	e := mcpSetup(t)
	w, _ := e.rpc("", "tools/list", map[string]any{})
	header := w.Header().Get("WWW-Authenticate")
	if w.Code != http.StatusUnauthorized || !strings.Contains(header, `resource_metadata="`+mcpOrigin+`/.well-known/oauth-protected-resource/mcp/business"`) {
		t.Errorf("no credential: %d %q", w.Code, header)
	}
	var meta map[string]any
	w = e.do("GET", "/.well-known/oauth-protected-resource/mcp/business", "", nil)
	if json.Unmarshal(w.Body.Bytes(), &meta) != nil || meta["resource"] != mcpResource || meta["authorization_servers"].([]any)[0] != mcpOrigin {
		t.Errorf("protected resource: %d %s", w.Code, w.Body)
	}
	w = e.do("GET", "/.well-known/oauth-authorization-server", "", nil)
	if json.Unmarshal(w.Body.Bytes(), &meta) != nil || meta["issuer"] != mcpOrigin || meta["code_challenge_methods_supported"].([]any)[0] != "S256" {
		t.Errorf("authorization server: %d %s", w.Code, w.Body)
	}
	if w, _ := e.rpc("nao-existe", "tools/list", map[string]any{}); w.Code != http.StatusUnauthorized {
		t.Errorf("wrong credential: %d", w.Code)
	}
	// The panel's session and an import key open nothing here.
	c := e.login("a@exemplo.test")
	if w := e.do("POST", "/mcp/business", `{}`, c); w.Code != http.StatusUnauthorized {
		t.Errorf("panel session: %d", w.Code)
	}
	key := e.issueKey(e.templateAdmin(t), "a", "", 201)
	if w, _ := e.rpc(key, "tools/list", map[string]any{}); w.Code != http.StatusUnauthorized {
		t.Errorf("import key: %d", w.Code)
	}
	out := e.linkAssistant("a@exemplo.test", "a", everyScope)
	// Nor does an assistant's token open the panel.
	if w := e.do("GET", "/api/v1/shop/orders", "", nil, "Authorization", "Bearer "+out.Access); w.Code != http.StatusUnauthorized {
		t.Errorf("token on the panel: %d", w.Code)
	}
	if w, _ := e.rpc(out.Access, "tools/list", map[string]any{}, "Origin", "https://outro.test"); w.Code != http.StatusForbidden {
		t.Errorf("another origin: %d", w.Code)
	}
	if w := e.do("GET", "/mcp/business", "", nil, "Authorization", "Bearer "+out.Access); w.Code != http.StatusMethodNotAllowed {
		t.Errorf("GET: %d", w.Code)
	}
	if w, _ := e.rpc(out.Access, "tools/list", map[string]any{"cursor": strings.Repeat("x", 20<<10)}); w.Code < 400 {
		t.Errorf("a large message: %d", w.Code)
	}
	// The refresh token is not an access token, nor the code.
	if w, _ := e.rpc(out.Refresh, "tools/list", map[string]any{}); w.Code != http.StatusUnauthorized {
		t.Errorf("refresh token as access: %d", w.Code)
	}
	// The secrets are not kept, only their digests.
	var kept int
	if err := e.admin.QueryRow(context.Background(), `SELECT count(*) FROM mcp_token WHERE encode(token_hash, 'escape') IN ($1, $2)`,
		out.Access, out.Refresh).Scan(&kept); err != nil || kept != 0 {
		t.Errorf("secrets kept: %d %v", kept, err)
	}
}

func TestMCPAuthorizationChecksEverything(t *testing.T) {
	e := mcpSetup(t)
	page := func(change func(url.Values)) *httptest.ResponseRecorder {
		v := authorization("orders:read")
		change(v)
		return e.do("GET", "/oauth/authorize?"+v.Encode(), "", nil)
	}
	// An unknown application or address is told here, and nothing is sent to it.
	for name, change := range map[string]func(url.Values){
		"client":        func(v url.Values) { v.Set("client_id", "mcc_desconhecido0000") },
		"address":       func(v url.Values) { v.Set("redirect_uri", "https://atacante.test/callback") },
		"other path":    func(v url.Values) { v.Set("redirect_uri", "http://127.0.0.1:7777/outro") },
		"userinfo":      func(v url.Values) { v.Set("redirect_uri", "http://127.0.0.1@atacante.test/callback") },
		"no address":    func(v url.Values) { v.Del("redirect_uri") },
		"state too big": func(v url.Values) { v.Set("state", strings.Repeat("s", 501)) },
	} {
		if w := page(change); w.Code != http.StatusBadRequest || w.Header().Get("Location") != "" {
			t.Errorf("%s: %d %s", name, w.Code, w.Header().Get("Location"))
		}
	}
	for want, change := range map[string]func(url.Values){
		"invalid_request":           func(v url.Values) { v.Set("code_challenge_method", "plain") },
		"invalid_target":            func(v url.Values) { v.Set("resource", "https://outro.test/mcp") },
		"invalid_scope":             func(v url.Values) { v.Set("scope", "shop:write") },
		"unsupported_response_type": func(v url.Values) { v.Set("response_type", "token") },
	} {
		w := page(change)
		if got := w.Header().Get("Location"); w.Code != http.StatusSeeOther || !strings.Contains(got, "error="+want) {
			t.Errorf("%s: %d %s", want, w.Code, got)
		}
	}

	w := page(func(url.Values) {})
	if csp := w.Header().Get("Content-Security-Policy"); w.Code != 200 || !strings.Contains(csp, "frame-ancestors 'none'") ||
		!strings.Contains(csp, "form-action 'self' http://127.0.0.1:7777") || !strings.Contains(w.Body.String(), `name="step" value="login"`) {
		t.Errorf("sign in: %d %q", w.Code, w.Header().Get("Content-Security-Policy"))
	}
	login := authorization("orders:read")
	login.Set("step", "login")
	login.Set("email", "a@exemplo.test")
	login.Set("password", "errada-errada-1")
	if w := e.post("/oauth/authorize", login, nil); w.Code != http.StatusUnauthorized {
		t.Errorf("wrong password: %d", w.Code)
	}
	login.Set("password", password)
	w = e.post("/oauth/authorize", login, nil)
	if w.Code != http.StatusSeeOther || len(w.Result().Cookies()) != 1 {
		t.Fatalf("sign in: %d %s", w.Code, w.Body)
	}
	c := w.Result().Cookies()[0]
	if w := e.do("GET", w.Header().Get("Location"), "", c); w.Code != 200 || !strings.Contains(w.Body.String(), "Autorizar") || !strings.Contains(w.Body.String(), "Loja A") ||
		strings.Contains(w.Body.String(), "Loja B") {
		t.Errorf("consent page: %d %s", w.Code, w.Body)
	}

	// A form from another site is refused.
	form := authorization("orders:read")
	if w := e.post("/oauth/authorize", form, c, "Sec-Fetch-Site", "cross-site"); w.Code != http.StatusForbidden {
		t.Errorf("cross-site: %d", w.Code)
	}
	// The password again, one of the person's shops, and something allowed.
	if w := e.consent(c, e.ids["a"], "orders:read", func(v url.Values) { v.Set("password", "outra-senha-123") }); w.Code != http.StatusUnauthorized {
		t.Errorf("consent with a wrong password: %d", w.Code)
	}
	if w := e.consent(c, e.ids["b"], "orders:read", nil); w.Code != http.StatusForbidden {
		t.Errorf("another shop: %d", w.Code)
	}
	if w := e.consent(c, e.ids["a"], "orders:read", func(v url.Values) { v["allow"] = []string{"finance:read"} }); w.Code != http.StatusUnprocessableEntity {
		t.Errorf("a scope not asked: %d", w.Code)
	}
	if w := e.consent(c, e.ids["a"], "orders:read", func(v url.Values) { v.Set("decision", "deny") }); w.Code != http.StatusSeeOther ||
		!strings.Contains(w.Header().Get("Location"), "error=access_denied") {
		t.Errorf("deny: %d %s", w.Code, w.Header().Get("Location"))
	}
	var grants int
	if err := e.admin.QueryRow(context.Background(), `SELECT count(*) FROM mcp_grant`).Scan(&grants); err != nil || grants != 0 {
		t.Errorf("nothing was allowed, yet %d consents: %v", grants, err)
	}
	// Someone who only produces has nothing to connect, and an unconfirmed e-mail confirms first.
	e.newUser("producao@exemplo.test")
	e.exec(`INSERT INTO membership (user_id, tenant_id, role) SELECT id, $1, 'PRODUCTION' FROM app_user WHERE email = 'producao@exemplo.test'`, e.ids["a"])
	e.exec(`INSERT INTO account_identity (user_id, email_verified_at) SELECT id, now() FROM app_user WHERE email = 'producao@exemplo.test'`)
	if w := e.consent(e.login("producao@exemplo.test"), e.ids["a"], "orders:read", nil); w.Code != http.StatusForbidden {
		t.Errorf("production: %d", w.Code)
	}
	e.exec(`UPDATE account_identity SET email_verified_at = NULL`)
	if w := e.consent(c, e.ids["a"], "orders:read", nil); w.Code == http.StatusSeeOther {
		t.Errorf("unconfirmed e-mail: %d %s", w.Code, w.Header().Get("Location"))
	}
}

func TestMCPCredentialsExpireRotateAndAreRevoked(t *testing.T) {
	e := mcpSetup(t)
	c := e.login("a@exemplo.test")
	code := e.codeFrom(e.consent(c, e.ids["a"], "orders:read", nil))
	for name, change := range map[string]func(url.Values){
		"verifier":    func(v url.Values) { v.Set("code_verifier", strings.Repeat("x", 50)) },
		"address":     func(v url.Values) { v.Set("redirect_uri", "http://127.0.0.1:1/callback") },
		"application": func(v url.Values) { v.Set("client_id", mcpOther) },
	} {
		form := exchange(code)
		change(form)
		if status, out := e.tokenRequest(form); status != http.StatusBadRequest || out.Error != "invalid_grant" {
			t.Errorf("%s: %d %+v", name, status, out)
		}
	}
	_, first := e.tokenRequest(exchange(code))
	if first.Expires != 900 || first.Scope != "orders:read" {
		t.Errorf("first: %+v", first)
	}
	// Another application cannot use, spend or revoke it.
	form := refreshing(first.Refresh)
	form.Set("client_id", mcpOther)
	if status, _ := e.tokenRequest(form); status != http.StatusBadRequest {
		t.Errorf("another application refreshed: %d", status)
	}
	e.post("/oauth/revoke", url.Values{"token": {first.Refresh}, "client_id": {mcpOther}}, nil)
	status, second := e.tokenRequest(refreshing(first.Refresh))
	if status != 200 || second.Access == first.Access || second.Refresh == first.Refresh {
		t.Fatalf("refresh: %d %+v", status, second)
	}
	if w, _ := e.rpc(first.Access, "tools/list", map[string]any{}); w.Code != http.StatusUnauthorized {
		t.Errorf("the access token of before: %d", w.Code)
	}
	// A spent refresh token presented again was copied: everything ends.
	if status, _ := e.tokenRequest(refreshing(first.Refresh)); status != http.StatusBadRequest {
		t.Errorf("reuse: %d", status)
	}
	if w, _ := e.rpc(second.Access, "tools/list", map[string]any{}); w.Code != http.StatusUnauthorized {
		t.Errorf("after reuse, access: %d", w.Code)
	}
	if status, _ := e.tokenRequest(refreshing(second.Refresh)); status != http.StatusBadRequest {
		t.Errorf("after reuse, refresh: %d", status)
	}

	// The same for a code presented twice.
	code = e.codeFrom(e.consent(c, e.ids["a"], "orders:read", nil))
	_, out := e.tokenRequest(exchange(code))
	e.tokenRequest(exchange(code))
	if w, _ := e.rpc(out.Access, "tools/list", map[string]any{}); w.Code != http.StatusUnauthorized {
		t.Errorf("after the code again: %d", w.Code)
	}

	// Expiry of the access token, of the code and of the consent.
	out = e.linkAssistant("a@exemplo.test", "a", "orders:read")
	e.exec(`UPDATE mcp_token SET expires_at = now() - interval '1 second' WHERE kind = 'ACCESS'`)
	if w, _ := e.rpc(out.Access, "tools/list", map[string]any{}); w.Code != http.StatusUnauthorized {
		t.Errorf("expired: %d", w.Code)
	}
	code = e.codeFrom(e.consent(c, e.ids["a"], "orders:read", nil))
	e.exec(`UPDATE mcp_token SET expires_at = now() - interval '1 second' WHERE kind = 'CODE'`)
	if status, _ := e.tokenRequest(exchange(code)); status != http.StatusBadRequest {
		t.Errorf("expired code: %d", status)
	}
	out = e.linkAssistant("a@exemplo.test", "a", "orders:read")
	e.exec(`UPDATE mcp_grant SET expires_at = now() - interval '1 second'`)
	if w, _ := e.rpc(out.Access, "tools/list", map[string]any{}); w.Code != http.StatusUnauthorized {
		t.Errorf("expired consent: %d", w.Code)
	}
	if status, _ := e.tokenRequest(refreshing(out.Refresh)); status != http.StatusBadRequest {
		t.Errorf("refresh of an expired consent: %d", status)
	}

	// The application gives it back.
	out = e.linkAssistant("a@exemplo.test", "a", "orders:read")
	if w := e.post("/oauth/revoke", url.Values{"token": {out.Refresh}, "client_id": {mcpApp}}, nil); w.Code != 200 {
		t.Fatalf("revoke: %d %s", w.Code, w.Body)
	}
	if w, _ := e.rpc(out.Access, "tools/list", map[string]any{}); w.Code != http.StatusUnauthorized {
		t.Errorf("after revoke: %d", w.Code)
	}
}

func TestMCPPeopleEndConnections(t *testing.T) {
	e := mcpSetup(t)
	attendantTokens := e.linkAssistant("atendente@exemplo.test", "a", "orders:read")
	ownerTokens := e.linkAssistant("a@exemplo.test", "a", "orders:read")
	other := e.linkAssistant("b@exemplo.test", "b", "orders:read")
	works := func(token string) int { w, _ := e.rpc(token, "tools/list", map[string]any{}); return w.Code }

	grant := func(email string) string {
		return e.str(`SELECT g.id::text FROM mcp_grant g JOIN app_user u ON u.id = g.user_id WHERE u.email = $1 AND g.revoked_at IS NULL`, email)
	}
	attendant, owner := e.login("atendente@exemplo.test"), e.login("a@exemplo.test")
	end := func(c *http.Cookie, shop, id string) int {
		return e.post("/oauth/conexoes", url.Values{"shop": {shop}, "grant": {id}}, c).Code
	}
	// The attendant sees and ends their own; nobody reaches another shop's.
	page := e.do("GET", "/oauth/conexoes", "", attendant).Body.String()
	if strings.Count(page, "Encerrar conexão</button>") != 1 || strings.Contains(page, "a@exemplo.test ·") {
		t.Errorf("attendant's page: %s", page)
	}
	if code := end(attendant, e.ids["a"], grant("a@exemplo.test")); code != http.StatusNotFound {
		t.Errorf("attendant ending the owner's: %d", code)
	}
	if code := end(owner, e.ids["a"], grant("b@exemplo.test")); code != http.StatusNotFound {
		t.Errorf("ending another shop's: %d", code)
	}
	if code := end(owner, e.ids["b"], grant("b@exemplo.test")); code != http.StatusForbidden {
		t.Errorf("naming another shop: %d", code)
	}
	if page = e.do("GET", "/oauth/conexoes?loja="+e.ids["b"], "", owner).Body.String(); strings.Contains(page, grant("b@exemplo.test")) {
		t.Error("another shop's connections on the page")
	}
	page = e.do("GET", "/oauth/conexoes", "", owner).Body.String()
	if strings.Count(page, "Encerrar conexão</button>") != 2 || !strings.Contains(page, "Acesso autorizado") {
		t.Errorf("owner's page: %s", page)
	}
	if code := end(owner, e.ids["a"], grant("atendente@exemplo.test")); code != http.StatusSeeOther {
		t.Fatalf("owner ending the attendant's: %d", code)
	}
	if works(attendantTokens.Access) != 401 || works(ownerTokens.Access) != 200 || works(other.Access) != 200 {
		t.Error("the wrong connection ended")
	}

	// Removing someone from the team ends theirs, and inviting them back does not bring it back.
	attendantTokens = e.linkAssistant("atendente@exemplo.test", "a", "orders:read")
	user := e.str(`SELECT id::text FROM app_user WHERE email = 'atendente@exemplo.test'`)
	if w := e.do("DELETE", "/api/v1/shop/team/"+user, "", owner); w.Code >= 300 {
		t.Fatalf("remove: %d %s", w.Code, w.Body)
	}
	if works(attendantTokens.Access) != 401 {
		t.Error("a removed member still reads")
	}
	e.exec(`UPDATE membership SET status = 'ACTIVE' WHERE user_id::text = $1`, user)
	if works(attendantTokens.Access) != 401 {
		t.Error("the connection came back with the person")
	}
	// A suspended shop answers nothing.
	e.exec(`UPDATE tenant SET status = 'SUSPENSA' WHERE id::text = $1`, e.ids["a"])
	if works(ownerTokens.Access) != 403 {
		t.Error("a suspended shop still answers")
	}
	e.exec(`UPDATE tenant SET status = 'ATIVA' WHERE id::text = $1`, e.ids["a"])
	// A role that changes narrows what an existing token reads.
	e.exec(`UPDATE membership SET role = 'PRODUCTION' WHERE tenant_id::text = $1 AND role = 'OWNER'`, e.ids["a"])
	if works(ownerTokens.Access) != 403 {
		t.Error("production reads")
	}
}

func TestMCPSwitchesPlanAndLimits(t *testing.T) {
	e := mcpSetup(t)
	out := e.linkAssistant("a@exemplo.test", "a", everyScope)
	works := func() int { w, _ := e.rpc(out.Access, "tools/list", map[string]any{}); return w.Code }
	for _, block := range []struct {
		kind, value string
		status      int
	}{{"ALL", "", 503}, {"SHOP", e.ids["a"], 403}, {"CLIENT", mcpApp, 401}} {
		e.exec(`INSERT INTO mcp_block (kind, value) VALUES ($1, $2)`, block.kind, block.value)
		if got := works(); got != block.status {
			t.Errorf("%s blocked: %d", block.kind, got)
		}
		e.exec(`DELETE FROM mcp_block`)
	}
	e.exec(`INSERT INTO mcp_block (kind, value) VALUES ('TOOL', 'business_agenda')`)
	if names := e.toolNames(out.Access); slices.Contains(names, "business_agenda") || len(names) != 7 {
		t.Errorf("a blocked tool is listed: %v", names)
	}
	if a := e.call(out.Access, "business_agenda", map[string]any{"inicio": "2030-01-01", "fim": "2030-01-02"}); a.code() != "TEMPORARY_FAILURE" {
		t.Errorf("blocked tool: %s", a.raw)
	}
	e.exec(`DELETE FROM mcp_block`)

	// The plan says what is included, by what the administrator configured.
	plan := func(features string) {
		e.exec(`UPDATE plan_version SET limits = jsonb_set(limits, '{features}', $2::jsonb) WHERE id IN
			(SELECT plan_version_id FROM subscription WHERE tenant_id::text = $1)`, e.ids["a"], features)
	}
	var versions int
	if err := e.admin.QueryRow(context.Background(), `SELECT count(*) FROM subscription WHERE tenant_id::text = $1`, e.ids["a"]).Scan(&versions); err != nil {
		t.Fatal(err)
	}
	if versions == 0 {
		t.Fatal("the shop has no plan to change")
	}
	{
		plan(`{"integrations": false}`)
		if got := works(); got != http.StatusForbidden {
			t.Errorf("plan without integrations: %d", got)
		}
		plan(`{"costControl": false}`)
		if names := e.toolNames(out.Access); slices.Contains(names, "business_margem_por_produto") {
			t.Errorf("margin listed without cost control: %v", names)
		}
		if a := e.call(out.Access, "business_margem_por_produto", map[string]any{"inicio": "2030-01-01", "fim": "2030-01-02"}); a.code() != "PLAN_LIMIT" {
			t.Errorf("margin without cost control: %s", a.raw)
		}
		plan(`{"costControl": true}`)
	}

	// Requests are counted per consent.
	e.exec(`DELETE FROM rate_limit`)
	last := 200
	for range 61 {
		last = works()
	}
	if last != http.StatusTooManyRequests {
		t.Errorf("after 61 requests: %d", last)
	}
}

func TestMCPToolsReadOnlyTheirShop(t *testing.T) {
	e := mcpSetup(t)
	a := e.login("a@exemplo.test")
	e.publish(a, 6)
	customer := e.customerOf("a", ana)
	day := e.days(customer, cakeQuery(oneTier)).Days[0]
	total, ceiling := e.price(customer)
	body := strings.Replace(orderBody(day, total, ""), fmt.Sprintf(`"ceilingCents":%d`, total*11/10), fmt.Sprintf(`"ceilingCents":%d`, ceiling), 1)
	if code, out := e.submit(customer, key1, body); code != 201 {
		t.Fatalf("order: %d %+v", code, out)
	}
	owner := e.linkAssistant("a@exemplo.test", "a", everyScope)
	theirs := e.linkAssistant("b@exemplo.test", "b", everyScope)
	desk := e.linkAssistant("atendente@exemplo.test", "a", everyScope)

	all := []string{"business_agenda", "business_avaliacoes", "business_cardapio", "business_clientes_que_sumiram",
		"business_financeiro_do_mes", "business_margem_por_produto", "business_producao_da_semana", "business_resumo_do_dia"}
	if got := e.toolNames(owner.Access); !slices.Equal(got, all) {
		t.Errorf("owner: %v", got)
	}
	if got, want := e.toolNames(desk.Access), []string{"business_agenda", "business_avaliacoes", "business_cardapio", "business_producao_da_semana", "business_resumo_do_dia"}; !slices.Equal(got, want) {
		t.Errorf("attendant: %v", got)
	}
	if desk.Scope != "production:read orders:read schedule:read catalog:read reviews:read" {
		t.Errorf("attendant's scopes: %q", desk.Scope)
	}
	for _, tool := range []string{"business_financeiro_do_mes", "business_margem_por_produto", "business_clientes_que_sumiram"} {
		if got := e.call(desk.Access, tool, everyCall(day)[tool]); got.code() != "FORBIDDEN" || got.Data != nil {
			t.Errorf("attendant, %s: %s", tool, got.raw)
		}
	}
	if got := e.call(desk.Access, "business_cardapio", map[string]any{"publicado": false}); got.code() != "FORBIDDEN" {
		t.Errorf("attendant reading the draft: %s", got.raw)
	}

	// Nothing of the shop changes, whatever is asked.
	state := func() string {
		return e.str(`SELECT concat_ws(' ', (SELECT md5(string_agg(o::text, '' ORDER BY o.id)) FROM customer_order o),
			(SELECT md5(string_agg(c::text, '' ORDER BY c.tenant_id)) FROM schedule c), (SELECT count(*) FROM audit_log),
			(SELECT md5(string_agg(c::text, '' ORDER BY c.tenant_id)) FROM catalog c))`)
	}
	before := state()
	private := []string{ana, "Ana", "Parabéns", "91234"}
	for tool, args := range everyCall(day) {
		got := e.call(owner.Access, tool, args)
		if got.Status != "ok" || got.Meta.RequestID == "" || got.Meta.Currency != "BRL" || got.Meta.Timezone != "America/Sao_Paulo" || got.Meta.Warnings == nil {
			t.Errorf("%s: %s", tool, got.raw)
		}
		for _, secret := range private {
			if strings.Contains(got.raw, secret) {
				t.Errorf("%s carries %q: %s", tool, secret, got.raw)
			}
		}
		// The other shop sees nothing of this one.
		if other := e.call(theirs.Access, tool, args); strings.Contains(other.raw, "Loja A") || strings.Contains(other.raw, fmt.Sprint(total)) {
			t.Errorf("%s of shop B shows shop A: %s", tool, other.raw)
		}
		// A shop cannot be named.
		extra := map[string]any{"tenant_id": e.ids["b"]}
		for k, v := range args {
			extra[k] = v
		}
		if got := e.call(owner.Access, tool, extra); got.code() != "INVALID_ARGUMENT" {
			t.Errorf("%s with a tenant: %s", tool, got.raw)
		}
	}
	if after := state(); after != before {
		t.Error("a question changed the shop's data")
	}

	week := e.call(owner.Access, "business_producao_da_semana", map[string]any{"inicio": day, "dias": 1})
	if !strings.Contains(week.raw, `"pedidos_aguardando_resposta":1`) || !strings.Contains(week.raw, `"pedidos_confirmados":0`) {
		t.Errorf("pending order: %s", week.raw)
	}
	if without := e.call(owner.Access, "business_producao_da_semana", map[string]any{"inicio": day, "dias": 1, "incluir_pendentes": false}); !strings.Contains(without.raw, `"itens":[]`) {
		t.Errorf("without pending: %s", without.raw)
	}
	if !strings.Contains(week.raw, `"quantidade_aguardando_resposta":1`) || !strings.Contains(week.raw, "Bolo") {
		t.Errorf("what to make: %s", week.raw)
	}
	money := e.call(owner.Access, "business_financeiro_do_mes", map[string]any{"mes": day[:7]})
	if money.Data["recebido_registrado_centavos"] != nil || money.Data["receita_confirmada_centavos"] != float64(0) {
		t.Errorf("money: %s", money.raw)
	}
	e.decide(a, e.str(`SELECT id::text FROM customer_order`), "confirm")
	money = e.call(owner.Access, "business_financeiro_do_mes", map[string]any{"mes": day[:7]})
	if money.Data["receita_confirmada_centavos"] != float64(total) || money.Data["pedidos_confirmados"] != float64(1) {
		t.Errorf("confirmed: %s", money.raw)
	}
	margins := e.call(owner.Access, "business_margem_por_produto", map[string]any{"inicio": day, "fim": day})
	if margins.Status != "ok" || !strings.Contains(margins.raw, `"custo_centavos":null`) || strings.Contains(margins.raw, `"custo_centavos":0`) {
		t.Errorf("a cost nobody recorded: %s", margins.raw)
	}
	// The numbers are the ones of the panel, for the same period.
	var panel struct {
		Orders       struct{ Confirmed, Complete int }
		RevenueCents int64
	}
	if w := e.do("GET", "/api/v1/shop/costs/overview?from="+day+"&to="+day, "", a); w.Code != 200 || json.Unmarshal(w.Body.Bytes(), &panel) != nil {
		t.Fatalf("panel overview: %d %s", w.Code, w.Body)
	}
	coverage, _ := margins.Data["cobertura"].(map[string]any)
	if margins.Data["receita_confirmada_centavos"] != float64(panel.RevenueCents) || coverage["confirmed"] != float64(panel.Orders.Confirmed) ||
		coverage["complete"] != float64(panel.Orders.Complete) || money.Data["pedidos_confirmados"] != float64(len(e.orders(a))) {
		t.Errorf("not what the panel shows (%+v): %s", panel, margins.raw)
	}
	e.exec(`UPDATE customer_order SET day = current_date - 200`)
	gone := e.call(owner.Access, "business_clientes_que_sumiram", nil)
	if gone.Data["sumidos"] != float64(1) || gone.Data["contato"] != "elegibilidade_nao_determinada" {
		t.Errorf("gone: %s", gone.raw)
	}

	// Bad arguments and periods.
	for _, bad := range []struct {
		tool string
		args map[string]any
	}{
		{"business_producao_da_semana", map[string]any{}},
		{"business_producao_da_semana", map[string]any{"inicio": "2030-02-31"}},
		{"business_producao_da_semana", map[string]any{"inicio": day, "dias": 32}},
		{"business_producao_da_semana", map[string]any{"inicio": day, "dias": "7"}},
		{"business_financeiro_do_mes", map[string]any{"mes": "2030-13"}},
		{"business_agenda", map[string]any{"inicio": "2030-01-01", "fim": "2030-03-01"}},
		{"business_agenda", map[string]any{"inicio": "2030-01-02", "fim": "2030-01-01"}},
		{"business_margem_por_produto", map[string]any{"inicio": day, "fim": day, "limite": 101}},
		{"business_avaliacoes", map[string]any{"filtro": "ocultas"}},
	} {
		if got := e.call(owner.Access, bad.tool, bad.args); got.code() != "INVALID_ARGUMENT" {
			t.Errorf("%s %v: %s", bad.tool, bad.args, got.raw)
		}
	}

	// A list goes on with the cursor of its own consent and filters, and no other.
	e.exec(`UPDATE catalog SET document = jsonb_set(document, '{productTypes}', (document->'productTypes') ||
		jsonb_set(jsonb_set(document->'productTypes'->0, '{id}', '"segundo-bolo"'), '{name}', '"Segundo Bolo"'))
		WHERE status = 'PUBLISHED' AND tenant_id::text = $1`, e.ids["a"])
	first := e.call(owner.Access, "business_cardapio", map[string]any{"limite": 1})
	if first.Meta.Next == "" {
		t.Fatalf("one product in the sample catalogue: %s", first.raw)
	}
	if next := e.call(owner.Access, "business_cardapio", map[string]any{"limite": 1, "cursor": first.Meta.Next}); next.Status != "ok" || next.raw == first.raw {
		t.Errorf("next page: %s", next.raw)
	}
	for name, got := range map[string]answer{
		"another consent": e.call(desk.Access, "business_cardapio", map[string]any{"cursor": first.Meta.Next}),
		"changed":         e.call(owner.Access, "business_cardapio", map[string]any{"cursor": "9" + first.Meta.Next}),
		"other filters":   e.call(owner.Access, "business_cardapio", map[string]any{"publicado": false, "cursor": first.Meta.Next}),
	} {
		if got.code() != "INVALID_ARGUMENT" {
			t.Errorf("%s: %s", name, got.raw)
		}
	}

	// Every question left its line, without customer data, and the application cannot change the trail.
	var lines, refused int
	if err := e.admin.QueryRow(context.Background(), `SELECT count(*) FILTER (WHERE action LIKE 'business_%'), count(*) FILTER (WHERE outcome <> 'ok')
		FROM mcp_audit WHERE tenant_id::text = $1 AND request_id <> ''`, e.ids["a"]).Scan(&lines, &refused); err != nil || lines < 20 || refused < 5 {
		t.Errorf("trail: %d lines, %d refused, %v", lines, refused, err)
	}
	for _, sql := range []string{`UPDATE mcp_audit SET outcome = 'ok'`, `DELETE FROM mcp_audit`, `INSERT INTO mcp_block (kind) VALUES ('ALL')`,
		`INSERT INTO mcp_client (id, name, redirect_uris) VALUES ('mcc_xxxxxxxxxxxxxxxx', 'x', ARRAY['https://x.test'])`} {
		if _, err := e.pool.Exec(context.Background(), sql); err == nil {
			t.Errorf("the application ran: %s", sql)
		}
	}
}

// The description of the tools is a contract: a change is made on purpose, here and in testdata/mcp_tools.json
// (MC_UPDATE_GOLDEN=1 writes it).
func TestMCPContractOfTheTools(t *testing.T) {
	e := mcpSetup(t)
	out := e.linkAssistant("a@exemplo.test", "a", everyScope)
	e.exec(`UPDATE plan_version SET limits = limits - 'features'`)
	_, reply := e.rpc(out.Access, "tools/list", map[string]any{})
	got, err := json.MarshalIndent(reply["result"].(map[string]any)["tools"], "", "  ")
	if err != nil {
		t.Fatal(err)
	}
	const file = "testdata/mcp_tools.json"
	if os.Getenv("MC_UPDATE_GOLDEN") == "1" {
		if err := os.WriteFile(file, append(got, '\n'), 0o644); err != nil {
			t.Fatal(err)
		}
	}
	want, err := os.ReadFile(file)
	if err != nil || string(want) != string(got)+"\n" {
		t.Errorf("the tools changed (%v):\n%s", err, got)
	}
	for _, tool := range reply["result"].(map[string]any)["tools"].([]any) {
		v := tool.(map[string]any)
		schema := v["inputSchema"].(map[string]any)
		if schema["additionalProperties"] == nil || v["annotations"].(map[string]any)["readOnlyHint"] != true {
			t.Errorf("%v: %v", v["name"], v)
		}
	}
}

type withToken struct{ token string }

func (w withToken) RoundTrip(r *http.Request) (*http.Response, error) {
	r = r.Clone(r.Context())
	r.Header.Set("Authorization", "Bearer "+w.token)
	return http.DefaultTransport.RoundTrip(r)
}

// The official client of the protocol talks to the server, with the newest version and with an older one.
func TestMCPWithTheOfficialClient(t *testing.T) {
	e := mcpSetup(t)
	out := e.linkAssistant("a@exemplo.test", "a", everyScope)
	srv := httptest.NewServer(e.handler)
	t.Cleanup(srv.Close)
	ctx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
	defer cancel()
	for _, version := range []string{"", "2025-06-18"} {
		client := mcp.NewClient(&mcp.Implementation{Name: "cliente-de-teste", Version: "1"}, nil)
		session, err := client.Connect(ctx, &mcp.StreamableClientTransport{Endpoint: srv.URL + "/mcp/business",
			HTTPClient: &http.Client{Transport: withToken{out.Access}}, DisableStandaloneSSE: true},
			&mcp.ClientSessionOptions{ProtocolVersion: version})
		if err != nil {
			t.Fatalf("connect %q: %v", version, err)
		}
		got := session.InitializeResult().ProtocolVersion
		if version == "" && got != "2026-07-28" || version != "" && got != version {
			t.Errorf("negotiated %q for %q", got, version)
		}
		list, err := session.ListTools(ctx, nil)
		if err != nil || len(list.Tools) < 7 {
			t.Fatalf("list %q: %v %+v", version, err, list)
		}
		res, err := session.CallTool(ctx, &mcp.CallToolParams{Name: "business_resumo_do_dia", Arguments: map[string]any{}})
		if err != nil || res.IsError {
			t.Fatalf("call %q: %v %+v", version, err, res)
		}
		if text := res.Content[0].(*mcp.TextContent).Text; !strings.Contains(text, `"status":"ok"`) {
			t.Errorf("answer: %s", text)
		}
		_ = session.Close()
	}
}
