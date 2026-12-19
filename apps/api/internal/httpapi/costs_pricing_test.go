package httpapi_test

import (
	"encoding/json"
	"net/http"
	"strings"
	"testing"
)

type simView struct {
	Cost struct {
		State      string
		TotalCents *int64
		Reasons    []string
	}
	Price struct {
		EngineCents *int64
		UsedCents   *int64
		Source      string
	}
	Metrics         *struct{ PriceCents, CostCents, CMVBps, ContributionCents, ResultCents, ResultBps int64 }
	ByCMV, ByMargin *struct {
		PriceCents  *int64
		Unavailable string
	}
	Alerts, Notes []string
}

func (e *env) simulate(c *http.Cookie, body string, want int) simView {
	e.t.Helper()
	w := e.do("POST", "/api/v1/shop/costs/simulate", body, c)
	if w.Code != want {
		e.t.Fatalf("simulate %s: %d %s", body, w.Code, w.Body)
	}
	var out simView
	_ = json.Unmarshal(w.Body.Bytes(), &out)
	return out
}

func TestPolicyAndSimulationAreTheOwnersAndTheShops(t *testing.T) {
	e := setup(t)
	a, b, desk := e.login("a@exemplo.test"), e.login("b@exemplo.test"), e.login("atendente@exemplo.test")
	for _, call := range [][2]string{{"GET", "/policy"}, {"PUT", "/policy"}, {"POST", "/simulate"}} {
		if w := e.do(call[0], "/api/v1/shop/costs"+call[1], "{}", desk); w.Code != http.StatusForbidden {
			t.Errorf("attendant %s %s: %d", call[0], call[1], w.Code)
		}
		if w := e.do(call[0], "/api/v1/shop/costs"+call[1], "{}", nil); w.Code != http.StatusUnauthorized {
			t.Errorf("no session %s %s: %d", call[0], call[1], w.Code)
		}
	}
	// Nothing saved: an empty policy that says so.
	var pol struct {
		Saved           bool
		VariableBps     int
		Revision        int
		TargetCmvBps    *int
		TargetMarginBps *int
	}
	json.Unmarshal(e.do("GET", "/api/v1/shop/costs/policy", "", a).Body.Bytes(), &pol)
	if pol.Saved || pol.TargetCmvBps != nil || pol.Revision != 0 {
		t.Errorf("empty policy: %+v", pol)
	}
	save := func(c *http.Cookie, body string, want int) {
		if w := e.do("PUT", "/api/v1/shop/costs/policy", body, c); w.Code != want {
			t.Fatalf("save %s: %d %s", body, w.Code, w.Body)
		}
	}
	save(a, `{"variableRate":"5","fixedCents":1500,"targetCmv":"30","targetMargin":"20","revision":0}`, 200)
	save(a, `{"variableRate":"5","revision":0}`, http.StatusConflict) // stale revision
	save(a, `{"variableRate":"91","revision":1}`, 400)
	save(a, `{"variableRate":"5","fixedCents":-1,"revision":1}`, 400)
	save(a, `{"variableRate":"6","fixedCents":1500,"targetCmv":"","targetMargin":"20","revision":1}`, 200)
	json.Unmarshal(e.do("GET", "/api/v1/shop/costs/policy", "", a).Body.Bytes(), &pol)
	if !pol.Saved || pol.VariableBps != 600 || pol.Revision != 2 || pol.TargetCmvBps != nil || pol.TargetMarginBps == nil {
		t.Errorf("saved policy: %+v", pol)
	}
	// Another shop has its own (none), and its saves do not touch mine.
	json.Unmarshal(e.do("GET", "/api/v1/shop/costs/policy", "", b).Body.Bytes(), &pol)
	if pol.Saved {
		t.Error("the other shop sees my policy")
	}
	save(b, `{"variableRate":"1","revision":0}`, 200)
	var n, h int
	e.admin.QueryRow(t.Context(), `SELECT count(*) FROM cost_policy`).Scan(&n)
	e.admin.QueryRow(t.Context(), `SELECT count(*) FROM cost_policy_history WHERE tenant_id = $1`, e.ids["a"]).Scan(&h)
	if n != 2 || h != 2 {
		t.Errorf("policies %d, history of mine %d", n, h)
	}
	// A product of another shop is not there.
	e.shopWithDoce(a)
	e.simulate(b, `{"productId":"doce","presetId":"classico"}`, 400)
}

func TestSimulationAnswersWithoutChangingAnything(t *testing.T) {
	e := setup(t)
	a := e.login("a@exemplo.test")
	revision := e.shopWithDoce(a)
	// The menu charges by weight: 1 kg of each option at R$ 1,00 per kg here (fixtures), so the price is 3,00.
	// Costs: massa 400 g of R$ 10/kg, recheio 600 g in cotas.
	e.manualSheet(a, "massa", "m1", 1000)
	e.manualSheet(a, "recheio", "r1", 2000)
	e.manualSheet(a, "recheio", "r2", 4000)

	// Without consumption the cost is not complete: a margin would be false, so none is given.
	sim := e.simulate(a, `{"productId":"doce","presetId":"classico"}`, 200)
	if sim.Cost.State == "complete" || sim.Metrics != nil || sim.ByCMV != nil || len(sim.Cost.Reasons) == 0 {
		t.Fatalf("incomplete cost: %+v", sim)
	}
	e.do("PUT", "/api/v1/shop/costs/consumption", `{"productId":"doce","attrId":"massa","basis":"kg","strategy":"equal","amount":"400","unit":"g","revision":0}`, a)
	e.do("PUT", "/api/v1/shop/costs/consumption", `{"productId":"doce","attrId":"recheio","basis":"product","strategy":"proportional","amount":"600","unit":"g","options":[{"optionId":"r1","share":"60"},{"optionId":"r2","share":"40"}],"revision":0}`, a)

	// The cost is R$ 20,80. At a typed price of R$ 80,00 with 5% fees and R$ 15,00 allotted:
	// CMV 26%, contribution 80 - 20,80 - 4 = 55,20, result 40,20.
	body := `{"productId":"doce","presetId":"classico","priceCents":8000,"policy":{"variableRate":"5","fixedCents":1500,"targetCmv":"30","targetMargin":"20"}}`
	sim = e.simulate(a, body, 200)
	if sim.Cost.State != "complete" || *sim.Cost.TotalCents != 2080 || sim.Price.Source != "informed" || sim.Metrics == nil {
		t.Fatalf("%+v", sim)
	}
	m := sim.Metrics
	if m.CMVBps != 2600 || m.ContributionCents != 5520 || m.ResultCents != 4020 || len(sim.Alerts) != 0 {
		t.Errorf("metrics %+v alerts %v", m, sim.Alerts)
	}
	// 20,80 / 0,30 = 69,34 (rounded up); (20,80 + 15) / (1 - 0,05 - 0,20) = 47,74 (rounded up)
	if *sim.ByCMV.PriceCents != 6934 || *sim.ByMargin.PriceCents != 4774 {
		t.Errorf("suggestions: %d %d", *sim.ByCMV.PriceCents, *sim.ByMargin.PriceCents)
	}
	// A price under the cost is a loss, said in words.
	sim = e.simulate(a, strings.Replace(body, "8000", "1500", 1), 200)
	if sim.Metrics.ResultCents >= 0 || !strings.Contains(strings.Join(sim.Alerts, " "), "prejuízo") {
		t.Errorf("loss: %+v %v", sim.Metrics, sim.Alerts)
	}
	// Bad requests: no configuration, price zero, unknown preset, fees above 90%.
	e.simulate(a, `{"productId":"doce"}`, 400)
	e.simulate(a, `{"productId":"doce","presetId":"classico","priceCents":0}`, 400)
	e.simulate(a, `{"productId":"doce","presetId":"fantasma"}`, 400)
	e.simulate(a, `{"productId":"doce","presetId":"classico","policy":{"variableRate":"95"}}`, 400)

	// A free configuration works as well, and the policy used was not saved by trying it.
	sim = e.simulate(a, `{"productId":"doce","selection":{"quantity":2,"answers":[{"attr":"tam","options":[{"id":"p"}]},{"attr":"massa","options":[{"id":"m1"}]},{"attr":"recheio","options":[{"id":"r1"}]}]},"priceCents":9000}`, 200)
	// 500 g? no: 400 g of batter (4,00) + the filling alone takes all 600 g at R$ 20/kg (12,00) = 16,00 each, 32,00 for two
	if sim.Cost.State != "complete" || *sim.Cost.TotalCents != 3200 || sim.Metrics.CMVBps != 3556 {
		t.Errorf("free configuration: %+v %+v", sim.Cost, sim.Metrics)
	}
	var saved int
	e.admin.QueryRow(t.Context(), `SELECT count(*) FROM cost_policy`).Scan(&saved)
	if saved != 0 {
		t.Error("simulating saved a policy")
	}

	// The menu is exactly as it was, and nothing of this reached the customer.
	var after struct{ Draft struct{ Revision int } }
	json.Unmarshal(e.do("GET", "/api/v1/shop/catalog", "", a).Body.Bytes(), &after)
	if after.Draft.Revision != revision {
		t.Errorf("the catalogue draft changed: %d -> %d", revision, after.Draft.Revision)
	}
	e.catalog("POST", "/publish", map[string]any{"revision": revision}, a, 200)
	pub := e.do("GET", "/api/v1/public/catalog", "", e.customerOf("a", ana))
	for _, leak := range []string{"cmvBps", "contribution", "targetCmv", "cost_policy", "resultBps"} {
		if strings.Contains(pub.Body.String(), leak) {
			t.Errorf("%q reached the customer", leak)
		}
	}
}
