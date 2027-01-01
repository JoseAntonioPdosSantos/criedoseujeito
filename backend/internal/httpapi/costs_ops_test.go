package httpapi_test

import (
	"encoding/json"
	"fmt"
	"net/http"
	"strings"
	"testing"
	"time"
)

func (e *env) postJSON(c *http.Cookie, status int, method, path string, body any) map[string]any {
	e.t.Helper()
	raw, _ := json.Marshal(body)
	var out map[string]any
	if err := json.Unmarshal([]byte(e.want(status, method, path, string(raw), c)), &out); err != nil {
		e.t.Fatal(err)
	}
	return out
}

func today() string { return time.Now().Format("2006-01-02") }

// confirmedOrder is combined() confirmed at R$ 180,00 with a cost of R$ 70,00.
func confirmedOrder(t *testing.T, e *env) (*http.Cookie, string) {
	t.Helper()
	owner, id, _ := combined(t, e)
	e.sheet("POST", "", `{"kind":"target","target":{"productId":"sobmedida"},"outputQty":"1","outputUnit":"un","manualCostCents":7000,"incidence":"unit"}`, owner, http.StatusCreated)
	e.want(200, "PUT", "/api/v1/shop/costs/products", `{"productId":"sobmedida","packaging":"included"}`, owner)
	e.want(200, "POST", "/api/v1/shop/orders/"+id+"/decision", `{"action":"confirm","agreed":true,"agreedCents":18000}`, owner)
	return owner, id
}

// ECO-07 and ECO-17: adjustments are added, never rewrite, write once per key, are undone by a reversal and belong
// to the shop.
func TestAdjustmentsAreAppendedAndReversed(t *testing.T) {
	e := setup(t)
	owner, id := confirmedOrder(t, e)
	path := "/api/v1/shop/costs/orders/" + id + "/adjustments"
	adj := map[string]any{"kind": "discount", "revenueCents": -1000, "costMicro": 0, "competenceDate": today(), "reason": "desconto combinado", "evidence": "conversa", "key": "desconto-0001"}
	first := e.postJSON(owner, 200, "POST", path, adj)
	if again := e.postJSON(owner, 200, "POST", path, adj); again["id"] != first["id"] {
		t.Errorf("the same key wrote twice: %v %v", first, again)
	}
	adj["revenueCents"] = -2000
	e.postJSON(owner, 409, "POST", path, adj)
	v := e.readJSON(owner, "/api/v1/shop/costs/overview"+period())
	if at(v, "revenueCents") != 17000.0 || at(v, "totals", "contributionCents") != 10000.0 || at(v, "orders", "adjusted") != 1.0 {
		t.Errorf("after the discount: %v", v)
	}
	h := e.readJSON(owner, path)
	if at(h, "original", "priceCents") != 18000.0 || at(h, "original", "costMicro") != 70_000_000.0 || at(h, "revenueDeltaCents") != -1000.0 {
		t.Errorf("history: %v", h)
	}
	e.postJSON(owner, 200, "POST", path, map[string]any{"kind": "reversal", "reverses": first["id"], "competenceDate": today(), "reason": "lançado errado", "evidence": "conversa", "key": "estorno-0001"})
	e.postJSON(owner, 409, "POST", path, map[string]any{"kind": "reversal", "reverses": first["id"], "competenceDate": today(), "reason": "de novo", "evidence": "conversa", "key": "estorno-0002"})
	if v := e.readJSON(owner, "/api/v1/shop/costs/overview"+period()); at(v, "revenueCents") != 18000.0 {
		t.Errorf("after the reversal: %v", at(v, "revenueCents"))
	}
	other, desk := e.login("b@exemplo.test"), e.login("atendente@exemplo.test")
	e.want(404, "GET", path, "", other)
	e.postJSON(other, 404, "POST", path, map[string]any{"kind": "refund", "revenueCents": -1, "competenceDate": today(), "reason": "outro", "evidence": "outro", "key": "outra-loja-1"})
	e.want(403, "GET", path, "", desk)
}

// EXT-02: preview first, all or nothing, the same file once, and no formula gets in.
func TestImportOfCosts(t *testing.T) {
	e := setup(t)
	a, b := e.login("a@exemplo.test"), e.login("b@exemplo.test")
	preview := func(c *http.Cookie, csv string) map[string]any {
		return e.postJSON(c, 200, "POST", "/api/v1/shop/costs/import/preview", map[string]any{"csv": csv})
	}
	head := "id;nome;tipo;unidade;quantidade;preco\n"
	bad := head + ";Farinha;peso;kg;1;6,00\n;=HYPERLINK(1);peso;kg;1;1,00\n"
	p := preview(a, bad)
	if p["valid"] != 1.0 || p["invalid"] != 1.0 {
		t.Fatalf("%v", p)
	}
	e.postJSON(a, 400, "POST", "/api/v1/shop/costs/import", map[string]any{"csv": bad, "hash": p["hash"]})
	if got := e.readJSON(a, "/api/v1/shop/costs/ingredients"); got["total"] != 0.0 {
		t.Fatalf("half a file was written: %v", got)
	}
	good := head + ";Farinha;peso;kg;1;6,00\n;Chocolate;peso;kg;1;40,00\n"
	p = preview(a, good)
	e.postJSON(a, 400, "POST", "/api/v1/shop/costs/import", map[string]any{"csv": good + " ", "hash": p["hash"]})
	done := e.postJSON(a, 200, "POST", "/api/v1/shop/costs/import", map[string]any{"csv": good, "hash": p["hash"]})
	if done["created"] != 2.0 {
		t.Fatalf("%v", done)
	}
	if again := e.postJSON(a, 200, "POST", "/api/v1/shop/costs/import", map[string]any{"csv": good, "hash": p["hash"]}); again["applied"] != true {
		t.Errorf("applied twice: %v", again)
	}
	if got := e.readJSON(a, "/api/v1/shop/costs/ingredients"); got["total"] != 2.0 {
		t.Errorf("total: %v", got["total"])
	}
	// A name alone never overwrites; another shop's id is unknown.
	if p := preview(a, head+";farinha;peso;kg;1;9,00\n"); p["invalid"] != 1.0 {
		t.Errorf("overwrite by name: %v", p)
	}
	mine := at(e.readJSON(a, "/api/v1/shop/costs/ingredients"), "items", 0, "id").(string)
	if p := preview(b, head+mine+";Farinha;peso;kg;1;9,00\n"); p["invalid"] != 1.0 {
		t.Errorf("another shop's supply: %v", p)
	}
}

// EXT-05 and EXT-07: a price shows what it reaches before it is saved, opens a review, and the export carries no
// formula and no other shop.
func TestImpactReviewAndExport(t *testing.T) {
	e := setup(t)
	a, b := e.login("a@exemplo.test"), e.login("b@exemplo.test")
	e.shopWithDoce(a)
	supply := map[string]any{"name": "Chocolate", "kind": "mass", "purchaseUnit": "kg", "packQty": "1", "priceCents": 4000}
	ing := e.postJSON(a, 201, "POST", "/api/v1/shop/costs/ingredients", supply)
	id := ing["id"].(string)
	e.manualSheet(a, "recheio", "r1", 2000)
	e.manualSheet(a, "recheio", "r2", 4000)
	e.sheet("POST", "", `{"kind":"target","target":{"productId":"doce","attrId":"massa","optionId":"m1"},"outputQty":"1","outputUnit":"kg","lines":[{"ref":"ingredient","refId":"`+id+`","qty":"1","unit":"kg","correction":"100"}]}`, a, http.StatusCreated)
	e.want(200, "PUT", "/api/v1/shop/costs/consumption", `{"productId":"doce","attrId":"massa","basis":"kg","strategy":"equal","amount":"400","unit":"g","revision":0}`, a)
	e.want(200, "PUT", "/api/v1/shop/costs/consumption", `{"productId":"doce","attrId":"recheio","basis":"product","strategy":"equal","amount":"600","unit":"g","revision":0}`, a)
	supply["priceCents"], supply["revision"] = 5000, 1
	impact := e.postJSON(a, 200, "POST", "/api/v1/shop/costs/ingredients/"+id+"/impact", supply)
	// 400 g more by R$ 10,00 per kg: R$ 4,00.
	before, _ := at(impact, "products", 0, "beforeCents").(float64)
	after, _ := at(impact, "products", 0, "afterCents").(float64)
	if after-before != 400 {
		t.Errorf("impact: %v", impact)
	}
	if got := e.readJSON(a, "/api/v1/shop/costs/ingredients/"+id); at(got, "ingredient", "priceCents") != 4000.0 {
		t.Errorf("the preview wrote: %v", got)
	}
	e.postJSON(a, 200, "PUT", "/api/v1/shop/costs/ingredients/"+id, supply)
	reviews := e.readJSON(a, "/api/v1/shop/costs/reviews")
	if at(reviews, "reviews", 0, "productId") != "doce" {
		t.Fatalf("reviews: %v", reviews)
	}
	if got := e.readJSON(b, "/api/v1/shop/costs/reviews"); at(got, "reviews", 0) != nil {
		t.Errorf("another shop: %v", got)
	}
	e.postJSON(a, 200, "POST", "/api/v1/shop/costs/reviews/done", map[string]any{"productId": "doce", "ingredientId": id, "revision": at(reviews, "reviews", 0, "revision"), "note": "preço conferido"})
	if got := e.readJSON(a, "/api/v1/shop/costs/reviews"); at(got, "reviews", 0) != nil {
		t.Errorf("still open: %v", got)
	}

	e.postJSON(a, 201, "POST", "/api/v1/shop/costs/ingredients", map[string]any{"name": "Açúcar", "kind": "mass", "purchaseUnit": "kg", "packQty": "1", "priceCents": 500, "source": "@loja"})
	for _, what := range []string{"ingredients", "sheets", "closings", "overview" + period()} {
		path, query, _ := strings.Cut(what, "?")
		w := e.do("GET", "/api/v1/shop/costs/export/"+path+"?"+query, "", a)
		if w.Code != 200 || !strings.Contains(w.Header().Get("Content-Type"), "text/csv") || w.Header().Get("Cache-Control") != "no-store" || !strings.Contains(w.Body.String(), "moeda;BRL") {
			t.Errorf("%s: %d %v %s", what, w.Code, w.Header(), w.Body)
		}
		if path == "ingredients" && (!strings.Contains(w.Body.String(), "'@loja") || !strings.Contains(w.Body.String(), "Chocolate")) {
			t.Errorf("ingredients: %s", w.Body)
		}
		if other := e.do("GET", "/api/v1/shop/costs/export/"+path+"?"+query, "", b); strings.Contains(other.Body.String(), "Chocolate") {
			t.Errorf("another shop sees it: %s", other.Body)
		}
	}
	e.want(403, "GET", "/api/v1/shop/costs/export/ingredients", "", e.login("atendente@exemplo.test"))
	e.want(404, "GET", "/api/v1/shop/costs/export/clientes", "", a)
}

// EXT-03 and EXT-06: the plan of fixed expenses and the continuity of closings.
func TestFixedPlanAndClosingContinuity(t *testing.T) {
	e := setup(t)
	a := e.login("a@exemplo.test")
	plan := map[string]any{"from": "2026-01-01", "to": "2026-01-31", "driver": "units", "volume": 100,
		"items": []map[string]any{{"name": "Aluguel", "cents": 150000}}}
	if got := e.postJSON(a, 200, "POST", "/api/v1/shop/costs/fixed-plans", plan); at(got, "allotment", "perUnitCents") != 1500.0 {
		t.Errorf("per unit: %v", got)
	}
	plan["volume"] = 0
	if got := e.postJSON(a, 200, "POST", "/api/v1/shop/costs/fixed-plans?preview=1", plan); got["allotment"] != nil {
		t.Errorf("allotted over nothing: %v", got)
	}
	if got := e.readJSON(a, "/api/v1/shop/costs/fixed-plans"); len(at(got, "plans").([]any)) != 1 {
		t.Errorf("the preview was saved: %v", got)
	}

	day := func(n int) string { return time.Now().AddDate(0, 0, n).Format("2006-01-02") }
	closing := map[string]any{"from": day(-20), "to": day(-11), "openingCents": 100000, "purchasesCents": 50000, "closingCents": 70000}
	saved := e.postJSON(a, 201, "POST", "/api/v1/shop/costs/closings", closing)
	carry := e.readJSON(a, "/api/v1/shop/costs/closings/carry?from="+day(-10))
	if carry["openingCents"] != 70000.0 {
		t.Errorf("carry: %v", carry)
	}
	if got := e.readJSON(a, "/api/v1/shop/costs/closings/carry?from="+day(-9)); got["openingCents"] != nil {
		t.Errorf("carried over a gap: %v", got)
	}
	e.postJSON(a, 400, "POST", "/api/v1/shop/costs/closings", map[string]any{"from": day(-15), "to": day(-5), "openingCents": 0, "purchasesCents": 0, "closingCents": 0})
	path := "/api/v1/shop/costs/closings/" + saved["id"].(string)
	closing["closingCents"], closing["revision"] = 60000, 1
	e.postJSON(a, 400, "PUT", path, closing)
	closing["reason"] = "contagem refeita"
	e.postJSON(a, 200, "PUT", path, closing)
	h := e.readJSON(a, path+"/history")
	if at(h, "versions", 0, "reason") != "contagem refeita" || at(h, "versions", 1, "values", "closingCents") != 70000.0 {
		t.Errorf("history: %v", h)
	}
	e.want(404, "GET", path+"/history", "", e.login("b@exemplo.test"))
}

// ECO-08 and AUX-01/02: the three targets, the scenarios, and what is tried is not saved.
func TestSimulationByContributionAndScenarios(t *testing.T) {
	e := setup(t)
	a := e.login("a@exemplo.test")
	e.shopWithDoce(a)
	e.manualSheet(a, "massa", "m1", 1000)
	e.manualSheet(a, "recheio", "r1", 2000)
	e.manualSheet(a, "recheio", "r2", 4000)
	e.want(200, "PUT", "/api/v1/shop/costs/consumption", `{"productId":"doce","attrId":"massa","basis":"kg","strategy":"equal","amount":"400","unit":"g","revision":0}`, a)
	e.want(200, "PUT", "/api/v1/shop/costs/consumption", `{"productId":"doce","attrId":"recheio","basis":"product","strategy":"proportional","amount":"600","unit":"g","options":[{"optionId":"r1","share":"60"},{"optionId":"r2","share":"40"}],"revision":0}`, a)
	body := fmt.Sprintf(`{"productId":"doce","presetId":"classico","priceCents":8000,"fixedExpensesCents":150000,"costChangeBps":1000,
		"policy":{"variableRate":"5","targetContribution":"%d"}}`, 30)
	sim := e.postJSON(a, 200, "POST", "/api/v1/shop/costs/simulate", json.RawMessage(body))
	// Cost 20,80; 20,80 / (1 - 5% - 30%) = 32,00; contribution at 80,00 is 55,20, so 1.500 takes 28.
	if at(sim, "byContribution", "priceCents") != 3200.0 || at(sim, "scenarios", "breakEvenUnits") != 28.0 ||
		at(sim, "scenarios", "maxDiscountCents") != 4800.0 || at(sim, "scenarios", "changed", "costCents") != 2288.0 {
		t.Errorf("%v %v", at(sim, "byContribution"), at(sim, "scenarios"))
	}
	if got := e.readJSON(a, "/api/v1/shop/costs/policy"); got["saved"] != false {
		t.Errorf("a scenario was saved: %v", got)
	}
}
