package httpapi_test

import (
	"context"
	"crypto/hmac"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"fmt"
	"io"
	"log/slog"
	"net/http"
	"net/http/httptest"
	"os"
	"strings"
	"sync"
	"testing"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/clock"
	"criedoseujeito/api/internal/contracts"
	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/mailer"
)

type commerce struct {
	*env
	chief *http.Cookie
	owner map[string]*http.Cookie
	today string
}

func shopping(t *testing.T) *commerce {
	e := setup(t)
	e.newUser("chefe@exemplo.test")
	e.exec(`INSERT INTO platform_admin (user_id, role) SELECT id, 'ADMIN' FROM app_user WHERE email = 'chefe@exemplo.test'`)
	c := &commerce{env: e, chief: adminCookie(t, e, "chefe@exemplo.test"), today: clock.Today(),
		owner: map[string]*http.Cookie{"a": e.login("a@exemplo.test"), "b": e.login("b@exemplo.test")}}
	for _, plan := range []string{"essential", "pro", "business"} {
		c.admin204("POST", "/plans/"+plan+"/publish", "")
	}
	return c
}

func (c *commerce) admin2(method, path, body string) *httptest.ResponseRecorder {
	return c.do(method, "/api/v1/admin"+path, body, c.chief)
}

func (c *commerce) admin204(method, path, body string) {
	c.t.Helper()
	if w := c.admin2(method, path, body); w.Code >= 300 {
		c.t.Fatalf("%s %s: %d %s", method, path, w.Code, w.Body)
	}
}

func (c *commerce) settings(flags string) {
	c.t.Helper()
	c.exec(`UPDATE platform_default SET value = value || $1::jsonb WHERE key = 'commercial'`, flags)
}

func (c *commerce) sweep(day string) {
	c.t.Helper()
	if err := contracts.Sweep(context.Background(), c.pool, day, slog.New(slog.NewTextHandler(io.Discard, nil))); err != nil {
		c.t.Fatal(err)
	}
}

func (c *commerce) str(sql string, args ...any) (out string) {
	c.t.Helper()
	if err := c.env.admin.QueryRow(context.Background(), sql, args...).Scan(&out); err != nil {
		c.t.Fatalf("%s: %v", sql, err)
	}
	return out
}

// term is what holds now for a shop: "plan cycle price reason".
func (c *commerce) term(shop string) string {
	c.t.Helper()
	return c.str(`SELECT plan_name || ' ' || cycle || ' ' || price_cents || ' ' || reason FROM contract_term WHERE tenant_id = $1 AND closed_on IS NULL`, c.ids[shop])
}

func (c *commerce) is(shop, want string) {
	c.t.Helper()
	if got := c.term(shop); got != want {
		c.t.Fatalf("shop %s: %q, want %q", shop, got, want)
	}
}

func (c *commerce) shopDo(shop, method, path, body string) *httptest.ResponseRecorder {
	return c.do(method, "/api/v1/shop/contract"+path, body, c.owner[shop], "X-Shop", c.ids[shop])
}

const document = "minuta-2026-12-30"

func (c *commerce) ask(shop, plan, cycle string) *httptest.ResponseRecorder {
	return c.shopDo(shop, "POST", "/request", fmt.Sprintf(`{"planCode":%q,"cycle":%q,"document":%q,"accept":true}`, plan, cycle, document))
}

func (c *commerce) invoice(shop string) (id string, cents int) {
	c.t.Helper()
	if err := c.env.admin.QueryRow(context.Background(), `SELECT id::text, amount_cents FROM invoice WHERE tenant_id = $1 AND status = 'OPEN'
		ORDER BY created_at DESC LIMIT 1`, c.ids[shop]).Scan(&id, &cents); err != nil {
		c.t.Fatal(err)
	}
	return id, cents
}

func (c *commerce) pay(shop string) {
	c.t.Helper()
	id, cents := c.invoice(shop)
	c.admin204("POST", "/invoices/"+id+"/paid", fmt.Sprintf(`{"amountCents":%d,"note":"pix de teste"}`, cents))
}

// subscribe takes a shop to a paid plan, asked by its owner and paid.
func (c *commerce) subscribe(shop, plan, cycle string) {
	c.t.Helper()
	if w := c.ask(shop, plan, cycle); w.Code != http.StatusOK {
		c.t.Fatalf("ask %s %s: %d %s", plan, cycle, w.Code, w.Body)
	}
	c.pay(shop)
}

func (c *commerce) maxProducts(shop string) string {
	c.t.Helper()
	return c.str(`SELECT coalesce(s.limits, v.limits)->>'maxProducts' FROM subscription s JOIN plan_version v ON v.id = s.plan_version_id WHERE s.tenant_id = $1`, c.ids[shop])
}

// CAT-01 a CAT-06, CT-01, CT-02, RN-03.
func TestTheCatalogueChangesAndContractsStay(t *testing.T) {
	c := shopping(t)
	c.settings(`{"paidContracting":true}`)
	// CT-01: a new shop is on a free contract with no end and no charge, not accepted by anyone yet.
	c.is("a", "Inicial NONE 0 CONTRACTED")
	if n := c.count(`SELECT count(*) FROM contract_term WHERE tenant_id = $1 AND ends_on IS NULL AND protected_until IS NULL`, c.ids["a"]); n != 1 {
		t.Fatal("the free term has an end")
	}
	c.subscribe("a", "pro", "MONTHLY")
	c.is("a", "Pro MONTHLY 1490 UPGRADED")
	if got := c.str(`SELECT to_char(protected_until, 'YYYY-MM-DD') FROM contract_term WHERE tenant_id = $1 AND closed_on IS NULL`, c.ids["a"]); got != contracts.AddMonths(c.today, 12) {
		t.Errorf("protected until %s", got)
	}

	// CAT-01: a new price is for who comes now. CAT-02: a new version too.
	c.admin204("POST", "/plans/pro/offers", `{"cycle":"MONTHLY","priceCents":1990,"startsOn":"`+c.today+`"}`)
	c.subscribe("b", "pro", "MONTHLY")
	c.is("b", "Pro MONTHLY 1990 UPGRADED")
	c.is("a", "Pro MONTHLY 1490 UPGRADED")
	c.admin204("PUT", "/plans/pro", `{"name":"Pro","priceCents":1490,"limits":{"maxProducts":10,"maxProductPhotos":10},"startsOn":"`+c.today+`"}`)
	if got := c.maxProducts("a"); got != "20" {
		t.Errorf("the contracted limit became %s", got)
	}

	// CAT-03: off sale takes no new contract; the current ones renew as they were.
	c.admin204("POST", "/plans/pro/active", `{"active":false}`)
	if w := c.ask("b", "pro", "ANNUAL"); w.Code != http.StatusConflict {
		t.Errorf("contracting what is off sale: %d", w.Code)
	}
	c.sweep(contracts.AddMonths(c.today, 1))
	c.is("a", "Pro MONTHLY 1490 RENEWED")
	if got := c.maxProducts("a"); got != "20" {
		t.Errorf("after renewing off sale: %s", got)
	}

	// CAT-04: what is in use is not archived.
	if w := c.admin2("POST", "/plans/pro/archive", ""); w.Code != http.StatusConflict || !strings.Contains(w.Body.String(), "PLAN_IN_USE") {
		t.Errorf("archive in use: %d %s", w.Code, w.Body)
	}
	// CAT-05: a substitute moves nobody and never goes around.
	c.admin204("PUT", "/plans/pro/substitute", `{"code":"business"}`)
	c.is("a", "Pro MONTHLY 1490 RENEWED")
	c.admin204("POST", "/plans/pro/active", `{"active":true}`)
	for _, path := range []string{"/plans/business/substitute", "/plans/pro/substitute"} {
		code := map[string]string{"/plans/business/substitute": "pro", "/plans/pro/substitute": "pro"}[path]
		if w := c.admin2("PUT", path, `{"code":"`+code+`"}`); w.Code < 400 {
			t.Errorf("substitute loop %s -> %s: %d", path, code, w.Code)
		}
	}
	// CAT-06: a price set for later starts on its day.
	later := contracts.AddMonths(c.today, 2)
	c.admin204("POST", "/plans/business/offers", `{"cycle":"MONTHLY","priceCents":3990,"startsOn":"`+later+`"}`)
	if n := c.count(`SELECT count(*) FROM plan_offer o JOIN plan p ON p.id = o.plan_id WHERE p.code = 'business' AND o.cycle = 'MONTHLY' AND o.off_sale_at IS NULL AND o.starts_on <= current_date + 1`); n != 1 {
		t.Errorf("offers in force today: %d", n)
	}
	if out := c.shopDo("a", "POST", "/quote", `{"planCode":"business","cycle":"MONTHLY"}`).Body.String(); !strings.Contains(out, `"priceCents":2990`) {
		t.Errorf("the price of today: %s", out)
	}
	// On its day the programmed price is the only one for the month.
	if err := db.PlatformTx(context.Background(), c.pool, func(tx pgx.Tx) error {
		offers, err := contracts.Offers(context.Background(), tx, later)
		var monthly []int
		for _, o := range offers {
			if o.PlanCode == "business" && o.Cycle == contracts.Monthly {
				monthly = append(monthly, o.PriceCents)
			}
		}
		if len(monthly) != 1 || monthly[0] != 3990 {
			t.Errorf("offers of that day: %v", monthly)
		}
		return err
	}); err != nil {
		t.Fatal(err)
	}
}

// CT-03, CT-04, CT-05, SUB-01, SUB-02, FIN-08, FIN-09, FIN-10, FIN-11.
func TestAnnualUpgradeAndTheSandboxProvider(t *testing.T) {
	c := shopping(t)
	c.settings(`{"paidContracting":true}`)
	c.subscribe("a", "pro", "ANNUAL")
	c.is("a", "Pro ANNUAL 14290 UPGRADED")
	c.is("b", "Inicial NONE 0 CONTRACTED") // the other shop is untouched
	if got := c.str(`SELECT to_char(period_end, 'YYYY-MM-DD') FROM subscription WHERE tenant_id = $1`, c.ids["a"]); got != contracts.AddMonths(c.today, 12) {
		t.Errorf("paid until %s", got)
	}

	// SUB-01: going up credits what was not used and starts again.
	w := c.ask("a", "business", "ANNUAL")
	var q struct{ CreditCents, DueCents int }
	if w.Code != http.StatusOK || json.Unmarshal(w.Body.Bytes(), &q) != nil || q.CreditCents != 14290 || q.DueCents != 28690-14290 {
		t.Fatalf("quote: %d %s", w.Code, w.Body)
	}
	invoice, cents := c.invoice("a")

	// Without a secret there is no webhook at all.
	event := func(id, shop, inv string, amount int, status string) string {
		return fmt.Sprintf(`{"eventId":%q,"invoiceId":%q,"shopId":%q,"amountCents":%d,"currency":"BRL","status":%q}`, id, inv, c.ids[shop], amount, status)
	}
	send := func(body, secret string) *httptest.ResponseRecorder {
		mac := hmac.New(sha256.New, []byte(secret))
		mac.Write([]byte(body))
		return c.do("POST", "/api/v1/public/billing/sandbox", body, nil, "X-Signature", hex.EncodeToString(mac.Sum(nil)))
	}
	const secret = "segredo-de-sandbox-para-teste"
	if w := send(event("e0", "a", invoice, cents, "PAID"), secret); w.Code != http.StatusNotFound {
		t.Fatalf("webhook without a secret configured: %d", w.Code)
	}
	t.Setenv("MC_BILLING_SANDBOX_SECRET", secret)
	for why, w := range map[string]*httptest.ResponseRecorder{
		"bad signature": send(event("e1", "a", invoice, cents, "PAID"), "outro-segredo-qualquer-x"),
		"other shop":    send(event("e2", "b", invoice, cents, "PAID"), secret),
		"wrong amount":  send(event("e3", "a", invoice, cents-1, "PAID"), secret),
	} {
		if w.Code < 400 {
			t.Errorf("%s accepted: %d %s", why, w.Code, w.Body)
		}
	}
	// SUB-02: a failed payment keeps what held.
	if w := send(event("e4", "a", invoice, cents, "FAILED"), secret); w.Code != http.StatusOK {
		t.Fatalf("failed payment: %d %s", w.Code, w.Body)
	}
	c.is("a", "Pro ANNUAL 14290 UPGRADED")
	for i, want := range []string{`"PAID"`, `"DUPLICATE"`} {
		if w := send(event("e5", "a", invoice, cents, "PAID"), secret); w.Code != http.StatusOK || !strings.Contains(w.Body.String(), want) {
			t.Fatalf("delivery %d: %d %s", i, w.Code, w.Body)
		}
	}
	if w := send(event("e6", "a", invoice, cents, "PAID"), secret); !strings.Contains(w.Body.String(), "ALREADY_PAID") {
		t.Errorf("another event for a paid invoice: %s", w.Body)
	}
	// FIN-08: a failure that arrives after the payment takes nothing back.
	if w := send(event("e7", "a", invoice, cents, "FAILED"), secret); w.Code != http.StatusOK {
		t.Errorf("late failure: %d %s", w.Code, w.Body)
	}
	if got := c.str(`SELECT status FROM invoice WHERE id = $1`, invoice); got != "PAID" {
		t.Errorf("after a late failure the invoice is %s", got)
	}
	c.is("a", "Business ANNUAL 28690 UPGRADED")
	if n := c.count(`SELECT count(*) FROM payment WHERE tenant_id = $1`, c.ids["a"]); n != 2 {
		t.Errorf("payments: %d, want the annual and the difference", n)
	}
	// FIN-11: nothing in instalments exists to be chosen.
	if w := c.ask("b", "pro", "INSTALLMENTS"); w.Code != http.StatusConflict {
		t.Errorf("instalments: %d", w.Code)
	}
}

// RN-01, RN-04 a RN-11, BEN-01, BEN-02.
func TestRenewalsAdjustmentsAndBenefits(t *testing.T) {
	c := shopping(t)
	c.settings(`{"paidContracting":true}`)
	c.subscribe("a", "pro", "MONTHLY")
	c.subscribe("b", "pro", "MONTHLY")
	protected := contracts.AddMonths(c.today, 12)
	month := func(n int) string { return contracts.AddMonths(c.today, n) }

	// RN-01, RN-04, RN-11: each month renews once, keeping price and protection, however often the job runs.
	var wg sync.WaitGroup
	for range 3 {
		wg.Go(func() { c.sweep(month(1)) })
	}
	wg.Wait()
	c.is("a", "Pro MONTHLY 1490 RENEWED")
	if n := c.count(`SELECT count(*) FROM contract_term WHERE tenant_id = $1 AND reason = 'RENEWED'`, c.ids["a"]); n != 1 {
		t.Fatalf("renewals: %d", n)
	}
	if got := c.str(`SELECT to_char(protected_until, 'YYYY-MM-DD') FROM contract_term WHERE tenant_id = $1 AND closed_on IS NULL`, c.ids["a"]); got != protected {
		t.Errorf("renewing restarted the protection: %s", got)
	}

	// BEN-01, BEN-02: a benefit granted through a group stays after leaving it.
	var group struct{ ID string }
	json.Unmarshal(c.admin2("POST", "/groups", `{"name":"Pioneiros"}`).Body.Bytes(), &group)
	c.admin204("POST", "/groups/"+group.ID+"/members", `{"shopId":"`+c.ids["b"]+`"}`)
	c.admin204("POST", "/groups/"+group.ID+"/benefits", `{"kind":"PRICE_LOCK","reason":"pioneira"}`)
	c.admin204("POST", "/groups/"+group.ID+"/members", `{"shopId":"`+c.ids["b"]+`","remove":true}`)

	// RN-05, RN-09: the simulation says who can and who cannot, and writes nothing.
	body := `{"proposal":{"kind":"PRICE","percentBasis":1000,"needsAcceptance":false},"scope":{"planCode":"pro"}`
	w := c.admin2("POST", "/adjustments", body+`}`)
	var sim struct {
		Eligible, Skipped int
		Effects           []struct {
			ShopID, EffectiveOn, Reason string
			Eligible                    bool
			ProposedCents               int
		}
	}
	if w.Code != 200 || json.Unmarshal(w.Body.Bytes(), &sim) != nil || sim.Eligible != 1 || sim.Skipped != 1 {
		t.Fatalf("simulate: %d %s", w.Code, w.Body)
	}
	for _, x := range sim.Effects {
		if x.ShopID == c.ids["a"] && (x.ProposedCents != 1639 || x.EffectiveOn < protected) {
			t.Errorf("a protected price moves at %s to %d", x.EffectiveOn, x.ProposedCents)
		}
		if x.ShopID == c.ids["b"] && (x.Eligible || !strings.Contains(x.Reason, "benefício")) {
			t.Errorf("the pioneer: %+v", x)
		}
	}
	if c.count(`SELECT count(*) FROM contract_change WHERE origin = 'PLATFORM'`) != 0 {
		t.Fatal("simulating wrote something")
	}
	c.admin204("POST", "/adjustments", body+`,"program":true,"description":"reajuste anual de teste"}`)
	// RN-05: nothing changes while protected. RN-07: after it, the new price holds, with history.
	c.sweep(month(6))
	c.is("a", "Pro MONTHLY 1490 RENEWED")
	for n := 7; n <= 12; n++ {
		c.sweep(month(n))
	}
	c.is("a", "Pro MONTHLY 1639 ADJUSTED")
	c.is("b", "Pro MONTHLY 1490 RENEWED") // RN-06 too: protection ended and nothing valid changed it
	if n := c.count(`SELECT count(*) FROM contract_term x JOIN contract_term y ON x.contract_id = y.contract_id AND x.id < y.id
		AND daterange(x.starts_on, coalesce(x.closed_on, x.ends_on)) && daterange(y.starts_on, coalesce(y.closed_on, y.ends_on))`); n != 0 {
		t.Errorf("overlapping terms: %d", n)
	}

	// RN-08, ACE-03: a proposal that needs acceptance changes nothing by silence.
	c.admin204("POST", "/adjustments", `{"proposal":{"kind":"PRICE","priceCents":1700,"needsAcceptance":true},"scope":{"shopIds":["`+c.ids["a"]+`"]},"program":true,"description":"proposta de teste"}`)
	for n := 13; n <= 26; n++ {
		c.sweep(month(n))
	}
	c.is("a", "Pro MONTHLY 1639 RENEWED")
	change := c.str(`SELECT id::text FROM contract_change WHERE status = 'AWAITING_ACCEPTANCE' AND tenant_id = $1`, c.ids["a"])
	if w := c.shopDo("a", "POST", "/accept", `{"changeId":"`+change+`","document":"outra-versao","accept":true}`); w.Code != http.StatusConflict {
		t.Errorf("accepting another text: %d", w.Code)
	}
	if w := c.shopDo("a", "POST", "/accept", `{"changeId":"`+change+`","document":"`+document+`","accept":false}`); w.Code != http.StatusBadRequest {
		t.Errorf("without ticking: %d", w.Code)
	}

	// RN-10: eligibility is checked again when applied.
	c.exec(`DELETE FROM contract_change WHERE status = 'AWAITING_ACCEPTANCE'`)
	c.admin204("POST", "/adjustments", `{"proposal":{"kind":"PRICE","priceCents":1800},"scope":{"shopIds":["`+c.ids["a"]+`"]},"program":true,"description":"mais um"}`)
	c.admin204("POST", "/shops/"+c.ids["a"]+"/contract/benefits", `{"kind":"PRICE_LOCK","reason":"negociado depois"}`)
	for n := 27; n <= 40; n++ {
		c.sweep(month(n))
	}
	c.is("a", "Pro MONTHLY 1639 RENEWED")
	if got := c.str(`SELECT status FROM contract_change WHERE price_cents = 1800`); got != "NOT_APPLIED" {
		t.Errorf("the change is %s", got)
	}
}

// SUB-03 a SUB-08, FIN-01, BEN: nothing is erased going down.
func TestDowngradeCancellationAndComingBack(t *testing.T) {
	c := shopping(t)
	c.settings(`{"paidContracting":true,"disableExcess":true,"issueInvoices":true,"freePlan":"essential"}`)
	c.subscribe("a", "business", "MONTHLY")
	// Five products on, more than Essential allows.
	c.exec(`INSERT INTO catalog (tenant_id, version, status, revision, document)
		SELECT $1, 1, 'DRAFT', 1, '{"productTypes":[]}' WHERE NOT EXISTS (SELECT 1 FROM catalog WHERE tenant_id = $1 AND status = 'DRAFT')`, c.ids["a"])
	c.exec(`UPDATE catalog SET document = jsonb_set(document, '{productTypes}', (SELECT jsonb_agg(jsonb_build_object('id', 'p' || n, 'name', 'P' || n, 'active', true, 'position', n))
		FROM generate_series(1, 5) n)) WHERE tenant_id = $1 AND status = 'DRAFT'`, c.ids["a"])

	// SUB-03, SUB-06: asking costs nothing, needs no tidying and waits for the end.
	w := c.ask("a", "", "")
	if w.Code != http.StatusOK || !strings.Contains(w.Body.String(), `"kind":"CANCEL"`) {
		t.Fatalf("cancel: %d %s", w.Code, w.Body)
	}
	c.is("a", "Business MONTHLY 2990 UPGRADED")
	// SUB-07: giving up before the date keeps everything.
	change := c.str(`SELECT id::text FROM contract_change WHERE status = 'SCHEDULED'`)
	if w := c.shopDo("b", "DELETE", "/changes/"+change, ""); w.Code < 400 {
		t.Errorf("another shop withdrew it: %d", w.Code)
	}
	if w := c.shopDo("a", "DELETE", "/changes/"+change, ""); w.Code != http.StatusNoContent {
		t.Fatalf("withdraw: %d %s", w.Code, w.Body)
	}
	c.sweep(contracts.AddMonths(c.today, 1))
	c.is("a", "Business MONTHLY 2990 RENEWED")

	// SUB-05, SUB-09: cancelling and renewing at the same date gives the cancellation.
	if w := c.ask("a", "", ""); w.Code != http.StatusOK {
		t.Fatalf("cancel again: %d %s", w.Code, w.Body)
	}
	c.sweep(contracts.AddMonths(c.today, 2))
	c.is("a", "Essential NONE 0 CANCELLED_TO_FREE")
	if n := c.count(`SELECT count(*) FROM invoice WHERE tenant_id = $1 AND status = 'OPEN' AND due_on >= $2::date`, c.ids["a"], contracts.AddMonths(c.today, 2)); n != 0 {
		t.Errorf("charges after the end: %d", n)
	}
	// SUB-04: the excess goes off, in order, and every product stays.
	if got := c.str(`SELECT string_agg(e->>'active', ',' ORDER BY (e->>'position')::int) FROM catalog, jsonb_array_elements(document->'productTypes') e
		WHERE tenant_id = $1 AND status = 'DRAFT'`, c.ids["a"]); got != "true,true,true,false,false" {
		t.Errorf("products: %s", got)
	}
	// FIN-01: the free plan is never charged.
	before := c.count(`SELECT count(*) FROM invoice`)
	c.sweep(contracts.AddMonths(c.today, 12))
	if after := c.count(`SELECT count(*) FROM invoice`); after != before {
		t.Errorf("the free plan issued %d invoices", after-before)
	}
	// SUB-08: coming back takes the offer of today and a new acceptance. The clock of the test comes back first.
	c.exec(`DELETE FROM contract_term WHERE tenant_id = $1 AND closed_on IS NOT NULL`, c.ids["a"])
	c.exec(`UPDATE contract_term SET starts_on = current_date - 1 WHERE tenant_id = $1`, c.ids["a"])
	c.admin204("POST", "/plans/business/offers", `{"cycle":"MONTHLY","priceCents":3990,"startsOn":"`+c.today+`"}`)
	accepted := c.count(`SELECT count(*) FROM contract_acceptance WHERE tenant_id = $1`, c.ids["a"])
	c.subscribe("a", "business", "MONTHLY")
	c.is("a", "Business MONTHLY 3990 UPGRADED")
	if n := c.count(`SELECT count(*) FROM contract_acceptance WHERE tenant_id = $1`, c.ids["a"]); n != accepted+1 {
		t.Errorf("acceptances: %d", n)
	}
}

// An upgrade credits only time already paid for, and a price change forgives no debt.
func TestNoCreditForWhatIsOwed(t *testing.T) {
	c := shopping(t)
	c.settings(`{"paidContracting":true}`)
	c.subscribe("a", "pro", "MONTHLY")
	c.exec(`UPDATE subscription SET period_end = current_date - 3 WHERE tenant_id = $1`, c.ids["a"])
	if out := c.shopDo("a", "POST", "/quote", `{"planCode":"business","cycle":"MONTHLY"}`).Body.String(); !strings.Contains(out, `"creditCents":0`) || !strings.Contains(out, `"dueCents":2990`) {
		t.Errorf("quote of a late shop: %s", out)
	}
}

// FIN-02 a FIN-07.
func TestLatePayment(t *testing.T) {
	c := shopping(t)
	c.settings(`{"paidContracting":true,"issueInvoices":true,"freePlan":"essential"}`)
	c.subscribe("a", "pro", "MONTHLY")
	due := contracts.AddMonths(c.today, 1)
	after := func(days int) string { return c.str(`SELECT to_char($1::date + $2::int, 'YYYY-MM-DD')`, due, days) }

	// Off by default: late is only told.
	c.sweep(after(40))
	c.is("a", "Pro MONTHLY 1490 RENEWED")
	if got := c.maxProducts("a"); got != "20" {
		t.Errorf("restricted with the policy off: %s", got)
	}
	c.settings(`{"restrictLate":true}`)
	c.sweep(after(5)) // FIN-03: grace
	if got := c.maxProducts("a"); got != "20" {
		t.Errorf("in grace: %s", got)
	}
	c.sweep(after(8)) // FIN-04
	if got := c.maxProducts("a"); got != "3" {
		t.Errorf("after grace: %s", got)
	}
	if got := c.str(`SELECT status FROM contract WHERE tenant_id = $1`, c.ids["a"]); got != "SUSPENDED" {
		t.Errorf("status %s", got)
	}
	// Who is restricted still sees the contract and the orders.
	if w := c.shopDo("a", "GET", "", ""); w.Code != http.StatusOK {
		t.Errorf("contract while restricted: %d", w.Code)
	}
	if w := c.do("GET", "/api/v1/shop/orders", "", c.owner["a"]); w.Code != http.StatusOK {
		t.Errorf("orders while restricted: %d", w.Code)
	}
	// FIN-05: paying gives back what was contracted, at the same price.
	c.pay("a")
	c.sweep(c.today)
	if got := c.maxProducts("a"); got != "20" {
		t.Errorf("after paying: %s", got)
	}
	c.is("a", "Pro MONTHLY 1490 RENEWED")

	// FIN-06: late long enough, the paid plan ends. FIN-07: paying later reconciles and reopens nothing.
	paid := c.str(`SELECT to_char(period_end, 'YYYY-MM-DD') FROM subscription WHERE tenant_id = $1`, c.ids["a"])
	c.sweep(contracts.AddMonths(paid, 1))
	invoice, cents := c.invoice("a")
	c.sweep(contracts.AddMonths(paid, 3))
	c.is("a", "Essential NONE 0 CLOSED_FOR_DEBT")
	c.admin204("POST", "/invoices/"+invoice+"/paid", fmt.Sprintf(`{"amountCents":%d}`, cents))
	c.is("a", "Essential NONE 0 CLOSED_FOR_DEBT")
	if n := c.count(`SELECT count(*) FROM contract_event WHERE action = 'PAYMENT_TO_RECONCILE'`); n != 1 {
		t.Errorf("to reconcile: %d", n)
	}
}

// ACE-01, ACE-02, ACE-04, CT-06, CT-07, MIG-01 a MIG-04, SEC-01, SEC-02.
func TestAcceptanceMigrationAndWhoMayDoWhat(t *testing.T) {
	c := shopping(t)
	attendant := c.login("atendente@exemplo.test")
	for _, path := range []string{"", "/request", "/accept"} {
		method := "POST"
		if path == "" {
			method = "GET"
		}
		if w := c.do(method, "/api/v1/shop/contract"+path, "{}", attendant); w.Code != http.StatusForbidden {
			t.Errorf("attendant %s: %d", path, w.Code)
		}
	}
	// Paid contracting from the panel is off until turned on.
	if w := c.ask("a", "pro", "MONTHLY"); w.Code != http.StatusConflict || !strings.Contains(w.Body.String(), "PAID_OFF") {
		t.Errorf("paid contracting off: %d %s", w.Code, w.Body)
	}
	if w := c.shopDo("a", "POST", "/accept", `{"document":"`+document+`","accept":true}`); w.Code != http.StatusNoContent {
		t.Fatalf("accept: %d %s", w.Code, w.Body)
	}
	if got := c.str(`SELECT role || ' ' || document || ' ' || length(conditions_hash) FROM contract_acceptance WHERE tenant_id = $1`, c.ids["a"]); got != "OWNER "+document+" 64" {
		t.Errorf("evidence: %s", got)
	}
	// Each shop reads its own.
	if out := c.shopDo("b", "GET", "", "").Body.String(); strings.Contains(out, "a@exemplo.test") || strings.Contains(out, c.ids["a"]) {
		t.Errorf("shop b saw shop a: %s", out)
	}
	// SEC-02: a viewer reads and changes nothing.
	c.newUser("olho@exemplo.test")
	c.exec(`INSERT INTO platform_admin (user_id, role) SELECT id, 'VIEWER' FROM app_user WHERE email = 'olho@exemplo.test'`)
	viewer := adminCookie(t, c.env, "olho@exemplo.test")
	if w := c.do("GET", "/api/v1/admin/contracts", "", viewer); w.Code != http.StatusOK {
		t.Errorf("viewer reads: %d", w.Code)
	}
	if w := c.do("PUT", "/api/v1/admin/commercial/settings", `{}`, viewer); w.Code != http.StatusForbidden {
		t.Errorf("viewer changes: %d", w.Code)
	}
	// CT-07: the database refuses two terms at once.
	if _, err := c.env.admin.Exec(context.Background(), `INSERT INTO contract_term (contract_id, tenant_id, plan_version_id, plan_name, cycle, price_cents, limits, starts_on, reason)
		SELECT contract_id, tenant_id, plan_version_id, plan_name, cycle, price_cents, limits, starts_on + 1, 'x' FROM contract_term WHERE tenant_id = $1`, c.ids["a"]); err == nil {
		t.Error("overlapping terms were accepted")
	}

	// MIG: a shop from before contracts, with its negotiated price, gets exactly that, with no evidence made up.
	c.exec(`DELETE FROM contract_event WHERE tenant_id = $1`, c.ids["b"])
	c.exec(`DELETE FROM contract_term WHERE tenant_id = $1`, c.ids["b"])
	c.exec(`DELETE FROM contract WHERE tenant_id = $1`, c.ids["b"])
	c.exec(`UPDATE subscription SET price_cents = 777, state = 'PAGA', period_end = current_date + 20 WHERE tenant_id = $1`, c.ids["b"])
	limits := c.maxProducts("b")
	list, err := contracts.Backfill(context.Background(), c.pool, c.today, true)
	if err != nil || len(list) != 1 || list[0].PriceCents != 777 {
		t.Fatalf("dry run: %v %+v", err, list)
	}
	if c.count(`SELECT count(*) FROM contract WHERE tenant_id = $1`, c.ids["b"]) != 0 {
		t.Fatal("the dry run wrote")
	}
	c.sweep(c.today)
	c.sweep(c.today)
	c.is("b", "Inicial MONTHLY 777 MIGRATED")
	if got := c.maxProducts("b"); got != limits {
		t.Errorf("rights changed: %s -> %s", limits, got)
	}
	if n := c.count(`SELECT count(*) FROM contract_acceptance WHERE tenant_id = $1`, c.ids["b"]); n != 0 {
		t.Errorf("made up acceptances: %d", n)
	}
	if n := c.count(`SELECT count(*) FROM contract_term WHERE tenant_id = $1`, c.ids["b"]); n != 1 {
		t.Errorf("terms after twice: %d", n)
	}
	// The admin's form cannot raise a protected price.
	body := `{"planCode":"inicial","priceCents":9900,"state":"PAGA","periodEnd":"` + c.today + `","graceDays":7}`
	if w := c.admin2("PUT", "/shops/"+c.ids["b"]+"/subscription", body); w.Code != http.StatusConflict || !strings.Contains(w.Body.String(), "PRICE_PROTECTED") {
		t.Errorf("raising a protected price: %d %s", w.Code, w.Body)
	}

	// ACE-04: a notice is kept once and sent once.
	c.admin204("POST", "/adjustments", `{"proposal":{"kind":"PRICE","priceCents":800,"needsAcceptance":true},"scope":{"shopIds":["`+c.ids["b"]+`"]},"program":true,"description":"aviso de teste"}`)
	mail, err := mailer.FromEnv()
	if err != nil {
		t.Fatal(err)
	}
	for range 2 {
		if err := contracts.SendNotices(context.Background(), c.pool, mail); err != nil {
			t.Fatal(err)
		}
	}
	if n := c.count(`SELECT count(*) FROM contract_notice WHERE tenant_id = $1 AND status = 'SENT' AND attempts = 1`, c.ids["b"]); n != 1 {
		t.Errorf("notices sent once: %d", n)
	}
	if _, err := os.Stat(mailer.Path(c.mail, "b@exemplo.test")); err != nil {
		t.Errorf("no e-mail: %v", err)
	}
	// The indicators count an annual price as a twelfth a month.
	if out := c.admin2("GET", "/commercial", "").Body.String(); !strings.Contains(out, `"mrrCents":777`) {
		t.Errorf("indicators: %s", out)
	}
}

// RN-02, RN-08, ACE-02, CT-05, FIN-08.
func TestNotRenewingRefusingAndOneOwnerWithTwoShops(t *testing.T) {
	c := shopping(t)
	c.settings(`{"paidContracting":true,"issueInvoices":true,"freePlan":"essential"}`)
	// CT-05: who answers for two shops has two contracts, and what one contracts stays in it.
	c.exec(`INSERT INTO membership (tenant_id, user_id, role) SELECT $1, id, 'OWNER' FROM app_user WHERE email = 'a@exemplo.test'`, c.ids["b"])
	c.subscribe("a", "pro", "MONTHLY")
	c.is("b", "Inicial NONE 0 CONTRACTED")
	// UI-05: the shop chosen decides which contract is read.
	for shop, price := range map[string]string{"a": `"priceCents":1490`, "b": `"priceCents":0`} {
		w := c.do("GET", "/api/v1/shop/contract", "", c.owner["a"], "X-Shop", c.ids[shop])
		if w.Code != http.StatusOK || !strings.Contains(w.Body.String(), `"shopId":"`+c.ids[shop]+`"`) || !strings.Contains(w.Body.String(), price) {
			t.Errorf("contract of shop %s: %d %s", shop, w.Code, w.Body)
		}
	}

	// ACE-02: nobody of the platform accepts for a shop.
	if w := c.do("POST", "/api/v1/shop/contract/accept", `{"document":"`+document+`","accept":true}`, c.chief); w.Code != http.StatusUnauthorized {
		t.Errorf("the platform accepting for a shop: %d", w.Code)
	}

	// RN-08: a refused proposal changes nothing and is in the history.
	adjust := `{"proposal":{"kind":"PRICE","priceCents":1700,"needsAcceptance":true},"scope":{"shopIds":["` + c.ids["a"] + `"]},"program":true,"description":"proposta recusada"}`
	c.admin204("POST", "/adjustments", adjust)
	change := c.str(`SELECT id::text FROM contract_change WHERE status = 'AWAITING_ACCEPTANCE' AND tenant_id = $1`, c.ids["a"])
	if w := c.shopDo("a", "DELETE", "/changes/"+change, ""); w.Code != http.StatusNoContent {
		t.Fatalf("refuse: %d %s", w.Code, w.Body)
	}
	if n := c.count(`SELECT count(*) FROM contract_event WHERE action = 'CHANGE_REFUSED'`); n != 1 {
		t.Errorf("refusals: %d", n)
	}

	// RN-02: not renewing ends the paid plan on its day, with no charge after it.
	c.admin204("POST", "/adjustments", `{"proposal":{"kind":"NO_RENEW"},"scope":{"shopIds":["`+c.ids["a"]+`"]},"program":true,"description":"fim sem renovacao"}`)
	c.sweep(contracts.AddMonths(c.today, 1))
	c.is("a", "Essential NONE 0 CANCELLED_TO_FREE")
	if n := c.count(`SELECT count(*) FROM invoice WHERE tenant_id = $1 AND status = 'OPEN'`, c.ids["a"]); n != 0 {
		t.Errorf("charges after not renewing: %d", n)
	}
}

// RN-04, RN-12: after an upgrade, renewals count from the day of the upgrade and are whole months.
func TestRenewalsCountFromTheUpgrade(t *testing.T) {
	c := shopping(t)
	c.settings(`{"paidContracting":true}`)
	// The shop arrived some days before it bought anything.
	c.exec(`UPDATE contract SET anchor_on = current_date - 10, created_at = now() - interval '10 days' WHERE tenant_id = $1`, c.ids["a"])
	c.subscribe("a", "pro", "MONTHLY")
	first := contracts.AddMonths(c.today, 1)
	c.sweep(first)
	got := c.str(`SELECT to_char(starts_on, 'YYYY-MM-DD') || ' ' || to_char(ends_on, 'YYYY-MM-DD') FROM contract_term WHERE tenant_id = $1 AND closed_on IS NULL`, c.ids["a"])
	if want := first + " " + contracts.Anniversary(c.today, first, 1); got != want {
		t.Errorf("renewed term %s, want %s", got, want)
	}
}
