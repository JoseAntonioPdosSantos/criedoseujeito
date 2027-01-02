package httpapi_test

import (
	"context"
	"os"
	"strings"
	"testing"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/gift"
	"criedoseujeito/api/internal/protect"
)

// The gaps of the complementary round (decision 0079): the alert does not depend on what the menu says, a change
// asks for a new look, and what is checked cannot change before the answer is committed. Synthetic data only.
func TestProtectionStaysAndAsksAgain(t *testing.T) {
	e, producer := newProtectEnv(t)
	p := e.person(ana, "ana@exemplo.test")
	e.consent(p, "HEALTH_SELF", true)
	e.consent(p, "HEALTH_KITCHEN", true)
	// Nothing on this menu declares gluten for the option chosen: the kitchen is told all the same.
	e.want("PUT", "/health", `{"allergens":["gluten"]}`, p.account, 204)
	id := e.protectedOrder(p, "me", "chave-lacunas-00000001")
	page := func() string { return e.do("GET", "/painel/cozinha", "", producer).Body.String() }
	if got := page(); !strings.Contains(got, "ALERTA PRIORITÁRIO") || !strings.Contains(got, "gluten") || strings.Contains(got, "Reavaliação") {
		t.Fatalf("first: %s", got)
	}
	if code := e.review(producer, id, "CAN", true); code != 303 {
		t.Fatalf("can: %d", code)
	}
	if got := page(); !strings.Contains(got, "Revisão registrada sobre: lista de alergênicos "+protect.TaxonomyVersion+" · cardápio versão 1") ||
		!strings.Contains(got, "ALERTA PRIORITÁRIO") {
		t.Errorf("reviewed: %s", got)
	}
	// The attendant opens neither the page nor the review.
	attendant := e.login("atendente@exemplo.test")
	if w := e.do("GET", "/painel/cozinha", "", attendant); w.Code != 403 || strings.Contains(w.Body.String(), "gluten") {
		t.Errorf("attendant: %d", w.Code)
	}
	if code := e.review(attendant, id, "CAN", true); code != 403 {
		t.Errorf("attendant reviews: %d", code)
	}

	// While the confirmation is being written, a withdrawal waits for it.
	ctx := context.Background()
	if err := db.WithTenant(ctx, e.pool, e.ids["a"], func(tx pgx.Tx) error {
		if err := protect.New(e.links.Vault, gift.New(e.pool, e.links.Vault)).Gate(ctx, tx, id); err != nil {
			return err
		}
		other, err := e.admin.Begin(ctx)
		if err != nil {
			return err
		}
		defer other.Rollback(ctx)
		if _, err := other.Exec(ctx, `SELECT 1 FROM customer_account WHERE phone = $1 FOR UPDATE NOWAIT`, ana); err == nil {
			t.Error("the account is free while its order is being confirmed")
		}
		return nil
	}); err != nil {
		t.Fatal(err)
	}

	e.want("PUT", "/health", `{"allergens":["gluten","leite"]}`, p.account, 204)
	if got := page(); !strings.Contains(got, "Reavaliação necessária") || strings.Contains(got, "Revisão registrada sobre") {
		t.Errorf("after the change: %s", got)
	}

	// The alert never goes to paper: the printed page hides it.
	css, err := os.ReadFile("painel/mcp_pages.css")
	if err != nil || !strings.Contains(string(css), "@media print { .sensivel { display: none; } }") {
		t.Errorf("print: %v", err)
	}
	// What the person who ordered reads of their own account says nothing of the kitchen.
	for _, path := range []string{"/api/v1/account/orders", "/api/v1/account/privacy"} {
		if w := e.do("GET", path, "", p.account); strings.Contains(w.Body.String(), "gluten") || strings.Contains(w.Body.String(), `"kitchen"`) {
			t.Errorf("%s: %s", path, w.Body)
		}
	}
}
