package httpapi_test

import (
	"context"
	"encoding/json"
	"net/http"
	"strings"
	"testing"
	"time"

	"criedoseujeito/api/internal/clock"
)

// What a new shop starts with is data the platform keeps, not code; a shop gets
// a copy and owns it.
func TestNewShopsGetACopyOfThePlatformDefaults(t *testing.T) {
	e := setup(t)
	chief := e.templateAdmin(t)

	// The default menu is in the database and the administrator can read it.
	var def struct {
		Version int
		Value   struct {
			Triggers []string
			Messages struct{ OrderCode string }
		}
	}
	w := e.do("GET", "/api/v1/admin/defaults/chat_menu", "", chief)
	if w.Code != 200 || json.Unmarshal(w.Body.Bytes(), &def) != nil || len(def.Value.Triggers) == 0 || !strings.Contains(def.Value.Messages.OrderCode, "{codigo}") {
		t.Fatalf("default menu: %d %s", w.Code, w.Body)
	}
	if w := e.do("GET", "/api/v1/admin/defaults/chat_menu", "", nil); w.Code != http.StatusUnauthorized {
		t.Errorf("without an admin session: %d", w.Code)
	}
	if w := e.do("GET", "/api/v1/admin/defaults/nada", "", chief); w.Code != http.StatusNotFound {
		t.Errorf("unknown default: %d", w.Code)
	}
	if w := e.do("GET", "/api/v1/admin/defaults/chat_menu", "", e.login("a@exemplo.test")); w.Code == 200 {
		t.Errorf("a shop owner read the platform defaults")
	}

	// A new shop gets its own copy, and the trial days the default says.
	if w := e.do("PUT", "/api/v1/admin/defaults/shop", `{"trialDays":30,"aboutText":"Doces artesanais da casa.","defaultPlan":"inicial"}`, chief); w.Code != 200 {
		t.Fatalf("save the shop default: %d %s", w.Code, w.Body)
	}
	if w := e.do("POST", "/api/v1/public/signup", signupBody("Doces da Ana", "ana@exemplo.test"), nil); w.Code != http.StatusCreated {
		t.Fatalf("signup: %d %s", w.Code, w.Body)
	}
	var end string
	if err := e.admin.QueryRow(context.Background(),
		`SELECT period_end::text FROM subscription s JOIN tenant t ON t.id = s.tenant_id WHERE t.slug = 'doces-da-ana'`).Scan(&end); err != nil {
		t.Fatal(err)
	}
	today, _ := time.Parse(clock.DateLayout, clock.Today())
	if want := today.AddDate(0, 0, 30).Format(clock.DateLayout); end != want {
		t.Errorf("trial ends %s, want %s (30 days)", end, want)
	}
	var about string
	if err := e.admin.QueryRow(context.Background(),
		`SELECT p.about_text FROM store_profile p JOIN tenant t ON t.id = p.tenant_id WHERE t.slug = 'doces-da-ana'`).Scan(&about); err != nil || about != "Doces artesanais da casa." {
		t.Errorf("the new shop's about text = %q (%v), want the default's", about, err)
	}
	var has bool
	if err := e.admin.QueryRow(context.Background(),
		`SELECT EXISTS (SELECT 1 FROM chat_menu m JOIN tenant t ON t.id = m.tenant_id WHERE t.slug = 'doces-da-ana' AND m.menu ? 'messages')`).Scan(&has); err != nil || !has {
		t.Errorf("the new shop has no copy of the menu: %v", err)
	}

	// Changing the default changes no shop that already has its copy.
	changed := `{"triggers":["alô"],"pauseHours":2,"footer":"F","messages":{"orderLinkNote":"a","noInstagram":"b","orderCode":"{codigo}"},
		"nodes":[{"id":"inicio","text":"Novo molde","options":[{"label":"Pedir","action":"order_link"}]}]}`
	if w := e.do("PUT", "/api/v1/admin/defaults/chat_menu", changed, chief); w.Code != 200 {
		t.Fatalf("save the menu default: %d %s", w.Code, w.Body)
	}
	if out := e.say("a", ana, "boa tarde"); len(out) != 1 || strings.Contains(out[0], "Novo molde") {
		t.Errorf("an existing shop took the new default: %q", out)
	}

	// What the administrator saves is checked.
	for name, body := range map[string]string{
		"menu/chat_menu":  `{"triggers":[],"pauseHours":2,"nodes":[]}`,
		"menu/no message": `{"triggers":["oi"],"pauseHours":2,"nodes":[{"id":"i","text":"t","options":[{"label":"x","action":"human"}]}]}`,
		"shop/negative":   `{"trialDays":-1,"defaultPlan":"inicial"}`,
		"shop/no plan":    `{"trialDays":10}`,
		"shop/unknown":    `{"trialDays":10,"defaultPlan":"nao-existe"}`,
		"catalog/mode":    `{"policy":{"mode":"inventado","toleranceBps":0}}`,
	} {
		key := map[string]string{"menu/chat_menu": "chat_menu", "menu/no message": "chat_menu", "shop/negative": "shop", "shop/no plan": "shop", "shop/unknown": "shop", "catalog/mode": "catalog"}[name]
		if w := e.do("PUT", "/api/v1/admin/defaults/"+key, body, chief); w.Code != http.StatusBadRequest {
			t.Errorf("%s accepted: %d", name, w.Code)
		}
	}
}
