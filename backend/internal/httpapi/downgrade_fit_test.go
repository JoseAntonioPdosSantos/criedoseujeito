package httpapi_test

import (
	"net/http"
	"strings"
	"testing"

	"criedoseujeito/api/internal/whatsapp"
)

// Decision 0055: the owner asks for a smaller plan only once the shop fits it; cancelling is never held back.
func TestTheShopAsksForASmallerPlanOnlyOnceItFits(t *testing.T) {
	c := shopping(t)
	c.settings(`{"paidContracting":true,"freePlan":"essential"}`)
	c.subscribe("a", "business", "MONTHLY")
	// Business takes ten connections, Pro three.
	c.wa.connections = []whatsapp.Connection{{ID: "1"}, {ID: "2"}, {ID: "3"}, {ID: "4"}}
	w := c.shopDo("a", "POST", "/quote", `{"planCode":"pro","cycle":"MONTHLY"}`)
	if w.Code != http.StatusOK || !strings.Contains(w.Body.String(), "as conexões de WhatsApp de 4 para 3") {
		t.Fatalf("quote: %d %s", w.Code, w.Body)
	}
	if w := c.ask("a", "pro", "MONTHLY"); w.Code != http.StatusConflict || !strings.Contains(w.Body.String(), "NOT_FITTING") {
		t.Fatalf("asked while over: %d %s", w.Code, w.Body)
	}
	c.wa.connections = c.wa.connections[:3]
	if w := c.ask("a", "pro", "MONTHLY"); w.Code != http.StatusOK {
		t.Fatalf("asked once fitting: %d %s", w.Code, w.Body)
	}
	// Over the free plan too, and cancelling is still accepted.
	if w := c.ask("a", "", ""); w.Code != http.StatusOK {
		t.Fatalf("cancel: %d %s", w.Code, w.Body)
	}
}
