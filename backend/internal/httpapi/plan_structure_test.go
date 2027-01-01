package httpapi_test

import (
	"encoding/json"
	"net/http"
	"os"
	"regexp"
	"strconv"
	"strings"
	"testing"

	"criedoseujeito/api/internal/contracts"
	"criedoseujeito/api/internal/plans"
)

// Decision 0065: what is in force never moves with the configuration, and every change says who, what and how many
// contracts it changed.
func TestPlanConfigurationNeverChangesAContract(t *testing.T) {
	c := shopping(t)
	c.settings(`{"paidContracting":true}`)
	c.subscribe("a", "pro", "MONTHLY")
	held := func() string {
		return c.str(`SELECT t.plan_name || t.price_cents || t.limits::text || coalesce(s.limits, v.limits)::text || s.price_cents
			FROM contract_term t JOIN subscription s ON s.tenant_id = t.tenant_id JOIN plan_version v ON v.id = s.plan_version_id
			WHERE t.tenant_id = $1 AND t.closed_on IS NULL`, c.ids["a"])
	}
	before := held()
	c.admin204("PUT", "/plans/pro", `{"name":"Outro nome","priceCents":9900,"limits":{"maxProducts":1,"maxProductPhotos":1,"maxMonthlyOrders":1,"maxReportDays":1,"features":{"simulation":false}},"startsOn":"`+c.today+`"}`)
	c.admin204("PUT", "/plans/pro/presentation", `{"position":9,"recommended":true}`)
	c.admin204("POST", "/plans/pro/offers", `{"cycle":"ANNUAL","priceCents":99000,"startsOn":"`+c.today+`"}`)
	c.admin204("POST", "/plans/pro/active", `{"active":false}`)
	if got := held(); got != before {
		t.Fatalf("the contract moved: %s -> %s", before, got)
	}
	var history struct {
		Changes []struct {
			Who, Action, Subject string
			Detail               struct {
				Before, After    map[string]any
				ContractsOnPlan  int
				ContractsChanged int
			}
		}
	}
	w := c.admin2("GET", "/plans/history", "")
	if w.Code != 200 || json.Unmarshal(w.Body.Bytes(), &history) != nil {
		t.Fatalf("history: %d %s", w.Code, w.Body)
	}
	seen := map[string]bool{}
	for _, h := range history.Changes {
		if h.Subject != "pro" {
			continue
		}
		seen[h.Action] = true
		if h.Who != "chefe@exemplo.test" || h.Detail.ContractsChanged != 0 {
			t.Errorf("%s: who %q, changed %d", h.Action, h.Who, h.Detail.ContractsChanged)
		}
		if h.Action == "PLAN_VERSION" && (h.Detail.ContractsOnPlan != 1 || h.Detail.Before["priceCents"] == h.Detail.After["priceCents"]) {
			t.Errorf("version: %+v", h.Detail)
		}
	}
	for _, action := range []string{"PLAN_VERSION", "PLAN_PRESENTATION", "OFFER_PUBLISHED", "PLAN_ACTIVE", "PLAN_PUBLISHED"} {
		if !seen[action] {
			t.Errorf("no %s in the history", action)
		}
	}
	// Only one plan is recommended, and the configuration is not the shop's to change.
	c.admin204("PUT", "/plans/business/presentation", `{"position":1,"recommended":true}`)
	if got := c.str(`SELECT string_agg(code, ',') FROM plan WHERE recommended`); got != "business" {
		t.Errorf("recommended: %s", got)
	}
	for _, path := range []string{"/plans/history", "/plan-extras", "/unit-economics"} {
		if w := c.do("GET", "/api/v1/admin"+path, "", c.owner["a"]); w.Code < 400 {
			t.Errorf("a shop read %s: %d", path, w.Code)
		}
	}
}

// The suggestion of three plans is there to be edited and is not on sale; nothing else moved.
func TestTheSuggestedPlansAreDraftsOnly(t *testing.T) {
	c := shopping(t)
	if got := c.str(`SELECT string_agg(code || ':' || draft::text, ',' ORDER BY position) FROM plan WHERE code LIKE 'sugestao-%'`); got !=
		"sugestao-entrada:true,sugestao-loja:true,sugestao-operacao:true" {
		t.Fatalf("drafts: %s", got)
	}
	if got := c.str(`SELECT count(*)::text FROM plan_offer o JOIN plan p ON p.id = o.plan_id WHERE p.code LIKE 'sugestao-%' AND o.cycle = 'ANNUAL'`); got != "0" {
		t.Errorf("an annual discount is on: %s", got)
	}
	if out := c.shopDo("a", "GET", "", "").Body.String(); strings.Contains(out, "sugestao-") {
		t.Errorf("a draft is offered: %s", out)
	}
	if w := c.ask("a", "sugestao-loja", "MONTHLY"); w.Code != http.StatusConflict {
		t.Errorf("a draft was contracted: %d %s", w.Code, w.Body)
	}
	if got := c.str(`SELECT value->>'defaultPlan' FROM platform_default WHERE key = 'shop'`); got != "inicial" {
		t.Errorf("the plan of new shops moved: %s", got)
	}
}

// The ceiling of the free plan warns; it never refuses an order, its confirmation or its reading.
func TestTheFreeLimitNeverBlocksAnOrder(t *testing.T) {
	e := setup(t)
	a := e.login("a@exemplo.test")
	e.publish(a, 6)
	e.exec(`UPDATE plan_version SET limits = limits || '{"maxMonthlyOrders":0}'::jsonb`)
	customer := e.customerOf("a", ana)
	total, ceiling := e.price(customer)
	day := e.days(customer, cakeQuery(oneTier)).Days[0]
	body := strings.Replace(orderBody(day, total, ""), `"ceilingCents":`+strconv.Itoa(int(total*11/10)), `"ceilingCents":`+strconv.Itoa(int(ceiling)), 1)
	code, order := e.submit(customer, key1, body)
	if code != http.StatusCreated {
		t.Fatalf("over the limit: %d", code)
	}
	id := e.str(`SELECT id::text FROM customer_order WHERE protocol = $1`, order.Protocol)
	if w := e.do("POST", "/api/v1/shop/orders/"+id+"/decision", `{"action":"confirm"}`, a); w.Code != 200 {
		t.Fatalf("confirming over the limit: %d %s", w.Code, w.Body)
	}
	if w := e.do("GET", "/api/v1/shop/orders", "", a); !strings.Contains(w.Body.String(), order.Protocol) {
		t.Errorf("the order is hidden: %s", w.Body)
	}
	if out := e.do("GET", "/api/v1/shop/plan", "", a).Body.String(); !strings.Contains(out, `"monthlyOrders":1`) || !strings.Contains(out, `"ordersResetOn":"`) {
		t.Errorf("the warning has nothing to say: %s", out)
	}
}

// A capability turned off is refused by the server; one that does not exist is never part of an offer.
func TestCapabilitiesAreAppliedByTheServer(t *testing.T) {
	e := setup(t)
	a := e.login("a@exemplo.test")
	// A version from before says nothing of simulation and keeps it.
	e.exec(`UPDATE plan_version SET limits = limits || '{"features":{"costControl":true,"sheets":true,"supplies":true}}'::jsonb`)
	if w := e.do("GET", "/api/v1/shop/costs/targets", "", a); w.Code != 200 {
		t.Fatalf("targets: %d %s", w.Code, w.Body)
	}
	e.exec(`UPDATE plan_version SET limits = limits || '{"maxReportDays":7,"features":{"costControl":true,"sheets":true,"supplies":true,"simulation":false}}'::jsonb`)
	if w := e.do("GET", "/api/v1/shop/costs/targets", "", a); w.Code != http.StatusForbidden {
		t.Errorf("simulation off: %d %s", w.Code, w.Body)
	}
	if w := e.do("POST", "/api/v1/shop/costs/simulate", `{}`, a); w.Code != http.StatusForbidden {
		t.Errorf("simulation off: %d %s", w.Code, w.Body)
	}
	for query, want := range map[string]int{"": 200, "?from=2026-01-01&to=2026-01-07": 200, "?from=2026-01-01&to=2026-01-08": 403} {
		if w := e.do("GET", "/api/v1/shop/costs/overview"+query, "", a); w.Code != want {
			t.Errorf("overview %q: %d %s", query, w.Code, w.Body)
		}
	}
	// Every validated capability names a test that exists.
	var tests strings.Builder
	files, err := os.ReadDir(".")
	if err != nil {
		t.Fatal(err)
	}
	for _, f := range files {
		if strings.HasSuffix(f.Name(), "_test.go") {
			raw, err := os.ReadFile(f.Name())
			if err != nil {
				t.Fatal(err)
			}
			tests.Write(raw)
		}
	}
	for _, x := range plans.Capabilities() {
		if x.Owner == "" || x.State == plans.Validated && !regexp.MustCompile(`func `+x.Test+`\(`).MatchString(tests.String()) {
			t.Errorf("capability %s without owner or test", x.Key)
		}
	}
}

// The founder's price is off until the platform turns it on; then it holds for its months, returns to the list price
// that was accepted and stops at the number of seats.
func TestFoundersPrice(t *testing.T) {
	c := shopping(t)
	c.settings(`{"paidContracting":true}`)
	quote := func(shop string) string {
		return c.shopDo(shop, "POST", "/quote", `{"planCode":"pro","cycle":"MONTHLY"}`).Body.String()
	}
	if out := quote("a"); strings.Contains(out, "founder") || !strings.Contains(out, `"priceCents":1490`) {
		t.Fatalf("off by default: %s", out)
	}
	c.admin204("PUT", "/plan-extras", `{"annualMonths":10,"founder":{"enabled":true,"seats":1,"months":12,"until":"","prices":{"pro":990}},"addons":{"extraUserCents":990,"extraWhatsAppCents":1990,"whatsAppProviderCents":0}}`)
	if out := quote("a"); !strings.Contains(out, `"priceCents":990`) || !strings.Contains(out, `"listCents":1490`) {
		t.Fatalf("on: %s", out)
	}
	if out := c.shopDo("a", "GET", "", "").Body.String(); !strings.Contains(out, `"founder":{"priceCents":990`) {
		t.Errorf("the offer does not say it: %s", out)
	}
	if w := c.ask("a", "pro", "MONTHLY"); w.Code != 200 {
		t.Fatalf("ask: %d %s", w.Code, w.Body)
	}
	// The one seat is taken while its payment is awaited.
	if out := quote("b"); strings.Contains(out, "founder") {
		t.Errorf("a second seat: %s", out)
	}
	c.pay("a")
	c.is("a", "Pro MONTHLY 990 UPGRADED")
	if got := c.str(`SELECT price_cents || ' ' || to_char(effective_on, 'YYYY-MM-DD') || ' ' || status FROM contract_change WHERE tenant_id = $1 AND origin = 'PLATFORM'`,
		c.ids["a"]); got != "1490 "+contracts.AddMonths(c.today, 12)+" SCHEDULED" {
		t.Fatalf("the return: %s", got)
	}
	// Asking to leave and giving up keeps the price and its end: the benefit never becomes forever.
	if w := c.ask("a", "", ""); w.Code != 200 {
		t.Fatalf("cancel: %d %s", w.Code, w.Body)
	}
	change := c.str(`SELECT id::text FROM contract_change WHERE tenant_id = $1 AND origin = 'OWNER' AND status = 'SCHEDULED'`, c.ids["a"])
	if w := c.shopDo("a", "DELETE", "/changes/"+change, ""); w.Code != 204 {
		t.Fatalf("give up: %d %s", w.Code, w.Body)
	}
	c.sweep(contracts.AddMonths(c.today, 11))
	c.is("a", "Pro MONTHLY 990 RENEWED")
	c.sweep(contracts.AddMonths(c.today, 12))
	c.is("a", "Pro MONTHLY 1490 ADJUSTED")
	if n := c.count(`SELECT count(*) FROM founder_seat`); n != 1 {
		t.Errorf("seats: %d", n)
	}
	// Off again changes nobody who entered.
	c.admin204("PUT", "/plan-extras", `{"annualMonths":10,"founder":{"enabled":false,"seats":1,"months":12,"until":"","prices":{}},"addons":{"extraUserCents":0,"extraWhatsAppCents":0,"whatsAppProviderCents":0}}`)
	c.is("a", "Pro MONTHLY 1490 ADJUSTED")
}

func TestUnitEconomicsNeedsItsPremises(t *testing.T) {
	c := shopping(t)
	get := func() string {
		w := c.admin2("GET", "/unit-economics", "")
		if w.Code != 200 {
			t.Fatalf("economics: %d %s", w.Code, w.Body)
		}
		return w.Body.String()
	}
	if out := get(); !strings.Contains(out, `"netCents":null`) || strings.Contains(out, `"netCents":0`) {
		t.Fatalf("a number without premises: %s", out)
	}
	cost := `{"infraCents":300,"aiCents":0,"messageCents":100,"supportCents":500,"conservativePct":%s,"optimisticPct":%s}`
	line := func(cons, opt string) string {
		return strings.Replace(strings.Replace(cost, "%s", cons, 1), "%s", opt, 1)
	}
	c.admin204("PUT", "/unit-economics", `{"taxBps":600,"defaultBps":500,"churnBps":500,"plans":{"sugestao-entrada":`+line("80", "60")+`,"sugestao-loja":`+line("20", "40")+`}}`)
	out := get()
	// 5990 - 6% (359) - 5% (300) - 900 = 4431; the free one costs 900. 80/20: (80*-900 + 20*4431)/100 = 166.
	for _, want := range []string{`"netCents":4431`, `"netCents":-900`, `"conservative":{"priceCents":1198,"netCents":166}`, `"lifetimeCents":88620`} {
		if !strings.Contains(out, want) {
			t.Errorf("missing %s in %s", want, out)
		}
	}
	if w := c.admin2("PUT", "/unit-economics", `{"taxBps":-1}`); w.Code < 400 {
		t.Errorf("a negative tax: %d", w.Code)
	}
}

// The 30 days of a shop: its own, without a number that cannot be stood behind.
func TestPilotReport(t *testing.T) {
	e := setup(t)
	a, b := e.login("a@exemplo.test"), e.login("b@exemplo.test")
	e.publish(a, 1)
	customer := e.customerOf("a", ana)
	total, ceiling := e.price(customer)
	day := e.days(customer, cakeQuery(oneTier)).Days[0]
	body := strings.Replace(orderBody(day, total, ""), `"ceilingCents":`+strconv.Itoa(int(total*11/10)), `"ceilingCents":`+strconv.Itoa(int(ceiling)), 1)
	other := e.customerOf("a", "+5581911112222")
	code, order := e.submit(customer, key1, body)
	if code != http.StatusCreated {
		t.Fatalf("submit: %d", code)
	}
	// The day filled: the second send is refused for capacity and counted once.
	for range 2 {
		if code, out := e.submit(other, key2, body); code != 409 || out.Code != "SLOT_UNAVAILABLE" {
			t.Fatalf("full day: %d %+v", code, out)
		}
	}
	id := e.str(`SELECT id::text FROM customer_order WHERE protocol = $1`, order.Protocol)
	if w := e.do("POST", "/api/v1/shop/orders/"+id+"/decision", `{"action":"confirm"}`, a); w.Code != 200 {
		t.Fatalf("confirm: %d %s", w.Code, w.Body)
	}
	report := func(who *http.Cookie, query string) string {
		w := e.do("GET", "/api/v1/shop/pilot-report"+query, "", who)
		if w.Code != 200 {
			t.Fatalf("report: %d %s", w.Code, w.Body)
		}
		return w.Body.String()
	}
	out := report(a, "")
	for _, want := range []string{`"received":1`, `"confirmed":1`, `"savedMinutes":null`, `"refusals":1`, `"fullDays":["` + day + `"]`, `"available":false`} {
		if !strings.Contains(out, want) {
			t.Errorf("missing %s in %s", want, out)
		}
	}
	if !strings.Contains(out, `"toAgree":1`) && !strings.Contains(report(a, "?minutes=10"), `"savedMinutes":10`) {
		t.Errorf("time saved: %s", out)
	}
	if got := report(b, ""); !strings.Contains(got, `"received":0`) || !strings.Contains(got, `"refusals":0`) {
		t.Errorf("another shop sees it: %s", got)
	}
	if w := e.do("GET", "/api/v1/shop/pilot-report", "", e.login("atendente@exemplo.test")); w.Code != http.StatusForbidden {
		t.Errorf("staff read it: %d", w.Code)
	}
}
