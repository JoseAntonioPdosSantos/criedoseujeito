package httpapi_test

import (
	"fmt"
	"net/http"
	"strings"
	"testing"
	"time"
)

func (e *env) supply(c *http.Cookie, name, kind, unit, qty string, cents int) string {
	e.t.Helper()
	return e.postJSON(c, 201, "POST", "/api/v1/shop/costs/ingredients",
		map[string]any{"name": name, "kind": kind, "purchaseUnit": unit, "packQty": qty, "priceCents": cents})["id"].(string)
}

// ECO-03 and AUX-05: the audit's cake (R$ 30,00) and a product that is not food, made of time and length.
func TestFoodAndNonFoodFixtures(t *testing.T) {
	e := setup(t)
	a := e.login("a@exemplo.test")
	line := func(id, qty, unit string) string {
		return fmt.Sprintf(`{"ref":"ingredient","refId":"%s","qty":"%s","unit":"%s","correction":"100"}`, id, qty, unit)
	}
	total := func(name string, lines ...string) int64 {
		s := e.want(201, "POST", "/api/v1/shop/costs/sheets", `{"kind":"recipe","name":"`+name+`","outputQty":"1","outputUnit":"un","lines":[`+strings.Join(lines, ",")+`]}`, a)
		_, rest, _ := strings.Cut(s, `"totalMicro":`)
		var micro int64
		fmt.Sscan(rest[:strings.IndexAny(rest, ",}")], &micro)
		return (micro + 5_000) / 10_000 // cents, half up, as the screens show
	}
	flour := e.supply(a, "Farinha", "mass", "kg", "1", 600)
	chocolate := e.supply(a, "Chocolate", "mass", "kg", "1", 4000)
	sugar := e.supply(a, "Cobertura", "mass", "kg", "1", 1000)
	box := e.supply(a, "Caixa", "unit", "un", "1", 300)
	work := e.supply(a, "Mão de obra", "unit", "un", "1", 1000)
	if got := total("Bolo", line(flour, "500", "g"), line(chocolate, "300", "g"), line(sugar, "200", "g"), line(box, "1", "un"), line(work, "1", "un")); got != 3000 {
		t.Errorf("cake: %d", got)
	}
	// 2 m of cloth at R$ 12,00 and 30 min of work at R$ 20,00 an hour: R$ 34,00.
	cloth := e.supply(a, "Tecido", "length", "m", "1", 1200)
	hand := e.supply(a, "Hora de costura", "time", "h", "1", 2000)
	if got := total("Bolsa", line(cloth, "200", "cm"), line(hand, "30", "min")); got != 3400 {
		t.Errorf("bag: %d", got)
	}
	e.want(400, "POST", "/api/v1/shop/costs/sheets", `{"kind":"recipe","name":"Errada","outputQty":"1","outputUnit":"un","lines":[`+line(cloth, "1", "min")+`]}`, a)
}

// EXT-02 and ECO-16: a file of 120 lines goes in at once, and a price informed long ago is asked to be checked once.
func TestLargeImportAndStalePrices(t *testing.T) {
	e := setup(t)
	a := e.login("a@exemplo.test")
	old := time.Now().AddDate(0, 0, -90).Format("2006-01-02")
	csv := "nome;tipo;unidade;quantidade;preco;vigencia\n"
	for i := 1; i <= 120; i++ {
		csv += fmt.Sprintf("Insumo %03d;unidade;un;1;1,%02d;%s\n", i, i%100, old)
	}
	p := e.postJSON(a, 200, "POST", "/api/v1/shop/costs/import/preview", map[string]any{"csv": csv})
	done := e.postJSON(a, 200, "POST", "/api/v1/shop/costs/import", map[string]any{"csv": csv, "hash": p["hash"]})
	if done["created"] != 120.0 {
		t.Fatalf("%v", done)
	}
	alerts := fmt.Sprint(e.readJSON(a, "/api/v1/shop/costs/overview"+period())["alerts"])
	if strings.Count(alerts, "há mais de 60 dias: 120") != 1 {
		t.Errorf("alerts: %s", alerts)
	}
}

// ECO-18: the new routes follow the rights of the plan, and what was kept stays.
func TestCostRightsOfThePlan(t *testing.T) {
	e := setup(t)
	a := e.login("a@exemplo.test")
	e.supply(a, "Farinha", "mass", "kg", "1", 600)
	limit := func(features string) {
		e.exec(`UPDATE subscription SET limits = jsonb_set((SELECT coalesce(s.limits, v.limits) FROM subscription s JOIN plan_version v ON v.id = s.plan_version_id
			WHERE s.tenant_id = subscription.tenant_id), '{features}', '` + features + `') WHERE tenant_id = '` + e.ids["a"] + `'`)
	}
	limit(`{"costControl":false,"sheets":false,"supplies":false,"export":false}`)
	for _, call := range [][2]string{{"POST", "/import/preview"}, {"GET", "/reviews"}, {"GET", "/fixed-plans"}, {"GET", "/closings/carry?from=2026-01-01"},
		{"GET", "/products"}, {"GET", "/export/ingredients"}, {"GET", "/orders/x/adjustments"}} {
		if w := e.do(call[0], "/api/v1/shop/costs"+call[1], "{}", a); w.Code != http.StatusForbidden || !strings.Contains(w.Body.String(), "PLAN_FEATURE") {
			t.Errorf("%s %s: %d %s", call[0], call[1], w.Code, w.Body)
		}
	}
	limit(`{"costControl":true,"sheets":true,"supplies":true,"export":false}`)
	e.want(403, "GET", "/api/v1/shop/costs/export/ingredients", "", a)
	if got := e.readJSON(a, "/api/v1/shop/costs/ingredients"); got["total"] != 1.0 {
		t.Errorf("data: %v", got)
	}
}
