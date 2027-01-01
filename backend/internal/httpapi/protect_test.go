package httpapi_test

import (
	"context"
	"net/http"
	"net/url"
	"strings"
	"testing"
	"time"

	"criedoseujeito/api/internal/identity"
	"criedoseujeito/api/internal/protect"
)

// newProtectEnv is the gift environment with the kitchen's function on and a person of the production.
func newProtectEnv(t *testing.T) (giftEnv, *http.Cookie) {
	t.Setenv("MC_FEATURE_PROTECT", "on")
	e := newGiftEnv(t, true, true)
	var id string
	if err := e.admin.QueryRow(context.Background(), `SELECT gen_random_uuid()::text`).Scan(&id); err != nil {
		t.Fatal(err)
	}
	hashed, err := identity.HashPassword(id, password)
	if err != nil {
		t.Fatal(err)
	}
	e.exec(`INSERT INTO app_user (id, email, password_hash) VALUES ($1, 'producao@exemplo.test', $2)`, id, hashed)
	e.exec(`INSERT INTO membership (user_id, tenant_id, role) SELECT id, $1, 'PRODUCTION' FROM app_user WHERE email = 'producao@exemplo.test'`, e.ids["a"])
	return e, e.login("producao@exemplo.test")
}

func (e giftEnv) protectedOrder(p person, choosing, key string) string {
	e.t.Helper()
	if code, body := e.order(p, choosing, key, "brigadeiro"); code != 201 {
		e.t.Fatalf("order: %d %s", code, body)
	}
	var id string
	if err := e.admin.QueryRow(context.Background(), `SELECT id::text FROM customer_order ORDER BY created_at DESC LIMIT 1`).Scan(&id); err != nil {
		e.t.Fatal(err)
	}
	return id
}

func (e giftEnv) review(c *http.Cookie, id, decision string, checks bool) int {
	e.t.Helper()
	f := url.Values{"order": {id}, "decision": {decision}}
	if checks {
		f.Set("ingredients", "1")
		f.Set("process", "1")
		f.Set("contact", "1")
	}
	return e.do("POST", "/painel/cozinha", f.Encode(), c, "Content-Type", "application/x-www-form-urlencoded").Code
}

func (e giftEnv) decide(id, body string, code int) string {
	e.t.Helper()
	w := e.do("POST", "/api/v1/shop/orders/"+id+"/decision", body, e.owner)
	if w.Code != code {
		e.t.Fatalf("decision %s: %d %s, want %d", body, w.Code, w.Body, code)
	}
	return w.Body.String()
}

func TestKitchenReviewHoldsTheOrder(t *testing.T) {
	e, producer := newProtectEnv(t)
	p := e.person(ana, "ana@exemplo.test")
	e.consent(p, "HEALTH_SELF", true)
	e.consent(p, "HEALTH_KITCHEN", true)
	e.want("PUT", "/health", `{"allergens":["amendoim"]}`, p.account, 204)
	id := e.protectedOrder(p, "me", "chave-protegida-000001")

	// The shop's list says only that it waits; never what for.
	list := e.do("GET", "/api/v1/shop/orders", "", e.owner).Body.String()
	if !strings.Contains(list, `"kitchen":"PENDING"`) || strings.Contains(list, "amendoim") {
		t.Errorf("list: %s", list)
	}
	var sealed []byte
	if err := e.admin.QueryRow(context.Background(), `SELECT sealed FROM order_protection`).Scan(&sealed); err != nil || strings.Contains(string(sealed), "amendoim") {
		t.Fatalf("kept in the clear: %v", err)
	}
	if got := e.decide(id, `{"action":"confirm","agreed":true}`, 409); !strings.Contains(got, "KITCHEN_REVIEW") || strings.Contains(got, "amendoim") {
		t.Errorf("confirm before review: %s", got)
	}

	// Only the owner and the production open the page, in their own shop.
	for name, c := range map[string]*http.Cookie{"owner": e.owner, "production": producer} {
		w := e.do("GET", "/painel/cozinha", "", c)
		if w.Code != 200 || !strings.Contains(w.Body.String(), "amendoim") || w.Header().Get("Cache-Control") != "no-store" {
			t.Errorf("%s: %d %s", name, w.Code, w.Body)
		}
	}
	if w := e.do("GET", "/painel/cozinha", "", e.login("b@exemplo.test")); strings.Contains(w.Body.String(), "amendoim") {
		t.Error("another shop reads it")
	}
	for name, c := range map[string]*http.Cookie{"nobody": nil, "buyer": p.account} {
		if w := e.do("GET", "/painel/cozinha", "", c); w.Code == 200 {
			t.Errorf("%s: %d", name, w.Code)
		}
	}
	if code := e.review(producer, id, "CAN", false); code != 422 {
		t.Errorf("without the checks: %d", code)
	}
	if code := e.review(producer, id, "CLARIFY", false); code != 303 {
		t.Errorf("clarify: %d", code)
	}
	e.decide(id, `{"action":"confirm","agreed":true}`, 409)
	if code := e.review(producer, id, "CAN", true); code != 303 {
		t.Fatalf("can: %d", code)
	}
	// What is declared changes: the review is worth nothing.
	e.want("PUT", "/health", `{"allergens":["amendoim","leite"]}`, p.account, 204)
	e.decide(id, `{"action":"confirm","agreed":true}`, 409)
	e.want("PUT", "/health", `{"allergens":["amendoim"]}`, p.account, 204)
	if code := e.review(producer, id, "CAN", true); code != 303 {
		t.Fatalf("again: %d", code)
	}
	e.decide(id, `{"action":"confirm","agreed":true}`, 200)

	// Confirmed, the authorisation ends: the care stays, and handing over asks a new look.
	e.consent(p, "HEALTH_KITCHEN", false)
	if w := e.do("GET", "/painel/cozinha", "", producer); !strings.Contains(w.Body.String(), "amendoim") || !strings.Contains(w.Body.String(), "retirada depois") {
		t.Errorf("after withdrawal: %s", w.Body)
	}
	var reviews, seen int
	if err := e.admin.QueryRow(context.Background(), `SELECT (SELECT count(*) FROM order_protection_review), (SELECT count(*) FROM order_protection_access)`).
		Scan(&reviews, &seen); err != nil || reviews != 3 || seen == 0 {
		t.Errorf("trail: %d %d %v", reviews, seen, err)
	}
	// Old enough, what was told is erased, with the function on or off.
	if n, err := protect.Sweep(context.Background(), e.pool, time.Now().AddDate(1, 0, 0)); err != nil || n != 1 {
		t.Errorf("sweep: %d %v", n, err)
	}
}

func TestKitchenWithoutAuthorisation(t *testing.T) {
	e, producer := newProtectEnv(t)
	_, biaP, grant := e.friends()
	// Without the consent for the kitchen, the present goes as before: no protection.
	e.protectedOrder(biaP, grant, "chave-protegida-000002")
	var n int
	if err := e.admin.QueryRow(context.Background(), `SELECT count(*) FROM order_protection`).Scan(&n); err != nil || n != 0 {
		t.Fatalf("recorded without consent: %d %v", n, err)
	}
	anaID := ""
	if err := e.admin.QueryRow(context.Background(), `SELECT id::text FROM customer_account WHERE phone = $1`, ana).Scan(&anaID); err != nil {
		t.Fatal(err)
	}
	e.exec(`INSERT INTO account_consent (account_id, purpose, notice_version) VALUES ($1, 'HEALTH_KITCHEN', 'rascunho-1')`, anaID)
	id := e.protectedOrder(biaP, grant, "chave-protegida-000003")
	// Withdrawn before the confirmation: nothing is shown and it cannot be cleared.
	e.exec(`UPDATE account_consent SET revoked_at = now() WHERE purpose = 'HEALTH_KITCHEN'`)
	if w := e.do("GET", "/painel/cozinha", "", producer); strings.Contains(w.Body.String(), "amendoim") {
		t.Errorf("shown after withdrawal: %s", w.Body)
	}
	if code := e.review(producer, id, "CAN", true); code != 422 {
		t.Errorf("cleared without authorisation: %d", code)
	}
	e.decide(id, `{"action":"confirm","agreed":true,"giftChecked":true}`, 409)
	// The note of a refusal would reach who presents: it is dropped.
	e.decide(id, `{"action":"refuse","note":"alergia a amendoim"}`, 200)
	var kept string
	if err := e.admin.QueryRow(context.Background(), `SELECT coalesce(decision_note, '') FROM customer_order WHERE id = $1`, id).Scan(&kept); err != nil || kept != "" {
		t.Errorf("note: %q %v", kept, err)
	}
}
