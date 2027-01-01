package httpapi_test

import (
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"net/http/httptest"
	"net/url"
	"os"
	"regexp"
	"strings"
	"sync"
	"testing"
	"time"

	"criedoseujeito/api/internal/connect"
	"criedoseujeito/api/internal/mcpauth"
	"criedoseujeito/api/internal/product"
)

func secretOn(page string) string { return regexp.MustCompile(`whsec_[A-Z2-7]+`).FindString(page) }

func TestIntegrationsAreOffByDefault(t *testing.T) {
	t.Setenv("MC_FEATURE_CONNECT", "")
	e := setup(t)
	a := e.login("a@exemplo.test")
	for _, path := range []string{"/desenvolvedores", "/desenvolvedores/openapi.json", "/desenvolvedores/aplicativos", "/painel/integracoes"} {
		if w := e.do("GET", path, "", a); w.Code != http.StatusNotFound {
			t.Errorf("%s: %d", path, w.Code)
		}
	}
}

// What the description of the APIs names exists.
func TestTheOpenAPIDescribesWhatExists(t *testing.T) {
	t.Setenv("MC_FEATURE_CONNECT", "on")
	e := setup(t)
	w := e.do("GET", "/desenvolvedores/openapi.json", "", nil)
	var doc struct {
		Paths      map[string]map[string]any
		Components struct {
			Schemas map[string]struct {
				Properties map[string]struct{ Enum []string }
			}
		}
	}
	if err := json.Unmarshal(w.Body.Bytes(), &doc); w.Code != 200 || err != nil {
		t.Fatalf("%d %v", w.Code, err)
	}
	routes, err := os.ReadFile("testdata/routes.txt")
	if err != nil {
		t.Fatal(err)
	}
	for path, methods := range doc.Paths {
		for method := range methods {
			if !strings.Contains(string(routes), strings.ToUpper(method)+" "+path+"\n") {
				t.Errorf("no route %s %s", method, path)
			}
		}
	}
	if got := strings.Join(doc.Components.Schemas["OrderEvent"].Properties["type"].Enum, " "); got != strings.Join(connect.Events, " ") {
		t.Errorf("events: %s", got)
	}
}

type receiver struct {
	sync.Mutex
	status  int
	bodies  []string
	headers []http.Header
}

func (r *receiver) ServeHTTP(w http.ResponseWriter, req *http.Request) {
	b, _ := io.ReadAll(req.Body)
	r.Lock()
	defer r.Unlock()
	r.bodies, r.headers = append(r.bodies, string(b)), append(r.headers, req.Header.Clone())
	w.WriteHeader(r.status)
}

// An order makes a signed notice, without the customer, sent once; a failing destination is retried, given up,
// replayed and in the end turned off.
func TestWebhooksFromAnOrderToTheReceiver(t *testing.T) {
	t.Setenv("MC_FEATURE_CONNECT", "on")
	e := setup(t)
	a, b, desk := e.login("a@exemplo.test"), e.login("b@exemplo.test"), e.login("atendente@exemplo.test")
	got := &receiver{status: 200}
	srv := httptest.NewServer(got)
	t.Cleanup(srv.Close)
	host, _ := url.Parse(srv.URL)
	t.Setenv("MC_WEBHOOK_TEST_HOSTS", host.Host)

	add := func(want int, address, secret string) string {
		return e.formOK("/painel/integracoes", a, want, "action", "add", "url", address, "event", "order.created", "password", secret)
	}
	add(http.StatusUnauthorized, srv.URL, "errada-de-todo")
	add(http.StatusUnprocessableEntity, "https://10.0.0.1/x", password)
	secret := secretOn(add(http.StatusOK, srv.URL+"/hook", password))
	if secret == "" {
		t.Fatal("no secret shown")
	}
	var sealed []byte
	e.admin.QueryRow(t.Context(), `SELECT secret FROM webhook_subscription`).Scan(&sealed)
	if strings.Contains(string(sealed), secret) {
		t.Error("the secret is kept in the clear")
	}
	if w := e.do("GET", "/painel/integracoes", "", b); strings.Contains(w.Body.String(), srv.URL) {
		t.Error("another shop sees the destination")
	}
	if w := e.do("GET", "/painel/integracoes", "", desk); w.Code == 200 {
		t.Error("the attendant sees integrations")
	}

	e.someOrder("a")
	deliver := func(at time.Time) {
		t.Helper()
		if err := connect.Deliver(t.Context(), e.pool, e.links.Vault, at); err != nil {
			t.Fatal(err)
		}
	}
	now := time.Now().Add(time.Second)
	deliver(now)
	deliver(now)
	if len(got.bodies) != 1 {
		t.Fatalf("sent %d times", len(got.bodies))
	}
	body, h := got.bodies[0], got.headers[0]
	if err := connect.Verify(h.Get(connect.SignHeader), []byte(body), secret, now); err != nil {
		t.Errorf("signature: %v", err)
	}
	if !strings.Contains(body, `order.created`) || strings.Contains(body, "Ana") || strings.Contains(body, "79") && strings.Contains(body, "phone") || !strings.Contains(body, h.Get(connect.EventHeader)) {
		t.Errorf("body: %s", body)
	}

	// A new secret: the one before signs too, for a day.
	var id string
	e.admin.QueryRow(t.Context(), `SELECT id::text FROM webhook_subscription`).Scan(&id)
	next := secretOn(e.formOK("/painel/integracoes", a, http.StatusOK, "action", "rotate", "hook", id, "password", password))
	e.formOK("/painel/integracoes", b, http.StatusConflict, "action", "delete", "hook", id)

	// Failing: five retries and then given up.
	got.status = 500
	e.someOrder("a")
	at := time.Now().Add(time.Second)
	for range 6 {
		deliver(at)
		at = at.Add(7 * time.Hour)
	}
	if n := e.count(`SELECT count(*) FROM webhook_delivery WHERE status = 'DEAD' AND attempts = 6`); n != 1 {
		t.Fatalf("given up: %d", n)
	}
	last := got.headers[1]
	for _, s := range []string{secret, next} {
		if err := connect.Verify(last.Get(connect.SignHeader), []byte(got.bodies[1]), s, time.Now().Add(time.Second)); err != nil {
			t.Errorf("overlap: %v", err)
		}
	}
	got.status = 200
	e.formOK("/painel/integracoes", a, http.StatusSeeOther, "action", "replay", "hook", id)
	deliver(time.Now().Add(time.Second))
	if n := e.count(`SELECT count(*) FROM webhook_delivery WHERE status = 'SENT' AND replayed_by IS NOT NULL`); n != 1 {
		t.Errorf("replayed: %d", n)
	}

	// The shop's answer makes its own notice, only of the kinds asked for.
	var order string
	e.admin.QueryRow(t.Context(), `SELECT id::text FROM customer_order ORDER BY created_at LIMIT 1`).Scan(&order)
	e.exec(`UPDATE webhook_subscription SET events = ARRAY['order.created', 'order.confirmed']`)
	if w := e.do("POST", "/api/v1/shop/orders/"+order+"/decision", `{"action":"confirm"}`, a); w.Code != 200 {
		t.Fatalf("confirm: %d %s", w.Code, w.Body)
	}
	if n := e.count(`SELECT count(*) FROM webhook_delivery WHERE event_type = 'order.confirmed' AND body LIKE '%CONFIRMADO%'`); n != 1 {
		t.Errorf("confirmed: %d", n)
	}
	// A hold that ran out is noticed when someone looks.
	e.someOrder("a")
	e.exec(`UPDATE webhook_subscription SET events = ARRAY['order.expired']`)
	e.exec(`UPDATE customer_order SET hold_expires_at = now() - interval '1 minute' WHERE status = 'ENVIADO'`)
	e.do("GET", "/api/v1/shop/orders", "", a)
	if n := e.count(`SELECT count(*) FROM webhook_delivery WHERE event_type = 'order.expired'`); n < 1 {
		t.Errorf("expired: %d", n)
	}
	e.exec(`DELETE FROM webhook_delivery WHERE status = 'PENDING'`)

	// Not released: nothing leaves.
	t.Setenv("MC_WEBHOOK_TEST_HOSTS", "")
	before := len(got.bodies)
	e.exec(`INSERT INTO webhook_delivery (tenant_id, subscription_id, event_id, event_type, body) SELECT tenant_id, id, gen_random_uuid(), 'order.created', '{}' FROM webhook_subscription`)
	deliver(time.Now().Add(time.Second))
	if len(got.bodies) != before {
		t.Error("sent to an address not released")
	}
}

// someOrder sends one more order to the shop, as its customer would.
func (e *env) someOrder(shop string) {
	e.t.Helper()
	owner := e.login(shop + "@exemplo.test")
	if e.count(`SELECT count(*) FROM customer_order`) == 0 {
		d := bakery(e.t)
		d.ProductTypes = []product.Type{tarte()}
		e.catalog("PUT", "", map[string]any{"revision": 0, "document": d}, owner, 200)
		e.catalog("POST", "/publish", map[string]any{"revision": 1}, owner, 200)
		if w := e.do("PUT", "/api/v1/shop/schedule", `{"capacity":[9,9,9,9,9,9,9],"windows":["09:00-12:00"],"horizonDays":30,"holdHours":48}`, owner); w.Code != 200 {
			e.t.Fatalf("schedule: %d %s", w.Code, w.Body)
		}
	}
	customer := e.customerOf(shop, ana)
	good := `{"quantity":1,"answers":[{"attr":"tam","options":[{"id":"g"}]}]}`
	days := e.days(customer, `{"extras":[{"kind":"configured","productId":"tarte","config":`+good+`}]}`).Days
	want := 3137 + 1291
	order := fmt.Sprintf(`{"selection":{"delivery":false},"extras":[{"kind":"configured","productId":"tarte","config":%s}],"catalogVersion":1,
		"day":"%s","window":"09:00-12:00","name":"Ana","totalCents":%d,"ceilingCents":%d,"accepted":true}`, good, days[0], want, want)
	if code, out := e.submit(customer, fmt.Sprintf("chave-de-aviso-%04d", e.count(`SELECT count(*) FROM customer_order`)), order); code != 201 {
		e.t.Fatalf("submit: %d %+v", code, out)
	}
}

// An application asks for access only after the review, never beyond it, and a suspension is at once.
func TestApplicationReviewScopesAndSuspension(t *testing.T) {
	t.Setenv("MC_FEATURE_CONNECT", "on")
	t.Setenv("MC_FEATURE_MCP_WRITE", "on")
	e := mcpSetup(t)
	a, b := e.login("a@exemplo.test"), e.login("b@exemplo.test")
	submit := func(want int, scopes ...string) {
		t.Helper()
		form := url.Values{"action": {"submit"}, "name": {"Agenda da cozinha"}, "purpose": {"Mostra a produção"}, "privacy": {"https://exemplo.test/privacidade"},
			"support": {"suporte@exemplo.test"}, "redirect": {"http://127.0.0.1/callback"}, "scope": scopes}
		if w := e.post("/desenvolvedores/aplicativos", form, a); w.Code != want {
			t.Fatalf("submit: %d %s", w.Code, w.Body)
		}
	}
	submit(http.StatusUnprocessableEntity, "tudo:write")
	submit(http.StatusSeeOther, "production:read", "integrations:read", "integrations:write", "webhooks:read")
	if w := e.do("GET", "/desenvolvedores/aplicativos", "", b); strings.Contains(w.Body.String(), "Agenda da cozinha") {
		t.Error("another developer sees it")
	}
	var app string
	e.admin.QueryRow(t.Context(), `SELECT id::text FROM ext_app`).Scan(&app)
	if w := e.do("GET", "/painel/integracoes", "", a); strings.Contains(w.Body.String(), "Agenda da cozinha") {
		t.Error("listed before the review")
	}
	client, err := connect.Approve(t.Context(), e.pool, app)
	if err != nil {
		t.Fatal(err)
	}
	if w := e.do("GET", "/painel/integracoes", "", a); !strings.Contains(w.Body.String(), "Agenda da cozinha") {
		t.Error("not listed after the review")
	}
	known, err := mcpauth.GetClient(t.Context(), e.pool, client)
	if err != nil {
		t.Fatal(err)
	}
	// The person allows more than was reviewed; the application gets only what was.
	_, grant, err := mcpauth.Open(t.Context(), e.pool, mcpauth.Consent{UserID: e.userID("a@exemplo.test"), TenantID: e.ids["a"], Client: known,
		Scopes: []string{"production:read", "finance:read", "integrations:read"}, Resource: mcpResource, Redirect: "http://127.0.0.1/callback", Challenge: challenge()})
	if err != nil {
		t.Fatal(err)
	}
	var scopes string
	e.admin.QueryRow(t.Context(), `SELECT array_to_string(scopes, ' ') FROM mcp_grant WHERE id::text = $1`, grant).Scan(&scopes)
	if strings.Contains(scopes, "finance") || !strings.Contains(scopes, "production:read") {
		t.Errorf("scopes: %s", scopes)
	}

	// The assistant lists, shows the state of notices and ends a connection only after approval.
	out := e.linkAssistant("a@exemplo.test", "a", "integrations:read integrations:write webhooks:read")
	list := e.call(out.Access, "connect_listar_integracoes", map[string]any{})
	if list.Status != "ok" || !strings.Contains(list.raw, grant) || strings.Contains(list.raw, "a@exemplo.test") {
		t.Fatalf("list: %s", list.raw)
	}
	if got := e.call(out.Access, "connect_status_webhooks", map[string]any{}); got.Status != "ok" {
		t.Errorf("webhooks: %s", got.raw)
	}
	action := e.prepared(out.Access, "connect_preparar_revogacao", map[string]any{"conexao": grant})
	open := func() int {
		return e.count(`SELECT count(*) FROM mcp_grant WHERE id::text = $1 AND revoked_at IS NULL`, grant)
	}
	if open() != 1 {
		t.Fatal("ended before approval")
	}
	if code := e.approve(a, "a", action, "allow", password); code >= http.StatusBadRequest {
		t.Fatalf("approve: %d", code)
	}
	if got := e.call(out.Access, "business_executar_acao", map[string]any{"acao": action, "chave": "chave-de-revogar-1"}); got.Status != "ok" || open() != 0 {
		t.Errorf("run: %s, open %d", got.raw, open())
	}

	if err := connect.Suspend(t.Context(), e.pool, app, "teste"); err != nil {
		t.Fatal(err)
	}
	if _, err := mcpauth.GetClient(t.Context(), e.pool, client); err == nil {
		t.Error("a suspended application still asks")
	}
	if err := connect.Restore(t.Context(), e.pool, app); err != nil {
		t.Fatal(err)
	}
	e.formOK("/desenvolvedores/aplicativos", a, http.StatusSeeOther, "action", "withdraw", "app", app)
	if _, err := mcpauth.GetClient(t.Context(), e.pool, client); err == nil {
		t.Error("a withdrawn application still asks")
	}
}

func (e *env) userID(email string) (id string) {
	e.t.Helper()
	if err := e.admin.QueryRow(e.t.Context(), `SELECT id::text FROM app_user WHERE email = $1`, email).Scan(&id); err != nil {
		e.t.Fatal(err)
	}
	return id
}
