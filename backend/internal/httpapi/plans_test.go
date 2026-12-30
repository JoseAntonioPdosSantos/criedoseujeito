package httpapi_test

import (
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	"criedoseujeito/api/internal/catalog"
	"criedoseujeito/api/internal/clock"
	"criedoseujeito/api/internal/product"
)

// day is n days from the application's today, not the machine's: the two differ for some hours of the day.
func day(n int) string {
	today, _ := time.Parse(clock.DateLayout, clock.Today())
	return today.AddDate(0, 0, n).Format(clock.DateLayout)
}

func planBody(name string, products, photos int, starts string, ends *string) string {
	end := "null"
	if ends != nil {
		end = `"` + *ends + `"`
	}
	return fmt.Sprintf(`{"name":%q,"description":"campanha","priceCents":4900,"limits":{"maxProducts":%d,"maxProductPhotos":%d},"startsOn":%q,"endsOn":%s}`, name, products, photos, starts, end)
}

type shopPlanReply struct {
	Plan struct {
		Code    string
		Version int
		Limits  struct{ MaxProducts, MaxProductPhotos int }
	}
	Usage struct{ Products, ProductPhotos int }
}

func (e *env) shopPlan(a *http.Cookie) shopPlanReply {
	e.t.Helper()
	var out shopPlanReply
	w := e.do("GET", "/api/v1/shop/plan", "", a)
	if w.Code != 200 || json.Unmarshal(w.Body.Bytes(), &out) != nil {
		e.t.Fatalf("shop plan: %d %s", w.Code, w.Body)
	}
	return out
}

func (e *env) assign(chief *http.Cookie, shop, code string, move bool) *http.Response {
	e.t.Helper()
	body := fmt.Sprintf(`{"planCode":%q,"moveToLatest":%v,"priceCents":4900,"state":"PAGA","periodEnd":%q,"graceDays":5}`, code, move, day(30))
	return e.do("PUT", "/api/v1/admin/shops/"+e.ids[shop]+"/subscription", body, chief).Result()
}

func TestPlansAreVersionedAndClosedForNewShopsOnly(t *testing.T) {
	e := setup(t)
	chief := e.templateAdmin(t)
	a, b := e.login("a@exemplo.test"), e.login("b@exemplo.test")

	// Every shop starts on the platform's default plan, with its limits.
	if got := e.shopPlan(a); got.Plan.Code != "inicial" || got.Plan.Version != 1 || got.Plan.Limits.MaxProducts != 100 {
		t.Fatalf("default plan: %+v", got)
	}
	if w := e.do("GET", "/api/v1/admin/plans", "", nil); w.Code != http.StatusUnauthorized {
		t.Errorf("plans without an admin: %d", w.Code)
	}
	if w := e.do("GET", "/api/v1/admin/plans", "", a); w.Code == 200 {
		t.Errorf("a shop owner read the plans")
	}

	// A campaign plan, open today, closing in a month.
	end := day(30)
	if w := e.do("POST", "/api/v1/admin/plans", `{"code":"black-friday",`+planBody("Black Friday", 2, 1, day(0), &end)[1:], chief); w.Code != http.StatusCreated {
		t.Fatalf("create: %d %s", w.Code, w.Body)
	}
	if w := e.do("POST", "/api/v1/admin/plans", `{"code":"black-friday",`+planBody("Outra", 2, 1, day(0), nil)[1:], chief); w.Code != http.StatusConflict {
		t.Errorf("the same code twice: %d", w.Code)
	}
	for name, body := range map[string]string{
		"code":       `{"code":"Black Friday",` + planBody("x", 1, 1, day(0), nil)[1:],
		"no name":    `{"code":"x",` + planBody(" ", 1, 1, day(0), nil)[1:],
		"limit":      `{"code":"x",` + planBody("x", -1, 1, day(0), nil)[1:],
		"huge limit": `{"code":"x",` + planBody("x", 1, 1000000, day(0), nil)[1:],
		"end<start":  `{"code":"x",` + planBody("x", 1, 1, day(5), ptr(day(1)))[1:],
		"bad date":   `{"code":"x",` + planBody("x", 1, 1, "ontem", nil)[1:],
		"negative $": `{"code":"x","name":"x","priceCents":-1,"limits":{"maxProducts":1,"maxProductPhotos":1},"startsOn":"` + day(0) + `"}`,
	} {
		if w := e.do("POST", "/api/v1/admin/plans", body, chief); w.Code != http.StatusBadRequest {
			t.Errorf("%s: %d %s", name, w.Code, w.Body)
		}
	}

	// loja-a adopts it; loja-b stays where it is.
	if r := e.assign(chief, "a", "black-friday", false); r.StatusCode != http.StatusNoContent {
		t.Fatalf("assign: %d", r.StatusCode)
	}
	if got := e.shopPlan(a); got.Plan.Code != "black-friday" || got.Plan.Version != 1 || got.Plan.Limits.MaxProducts != 2 {
		t.Fatalf("after adopting: %+v", got)
	}

	// Editing the plan makes version 2. Whoever is on it keeps version 1; a shop that
	// enters afterwards gets version 2.
	if w := e.do("PUT", "/api/v1/admin/plans/black-friday", planBody("Black Friday", 5, 3, day(0), &end), chief); w.Code != 200 {
		t.Fatalf("edit: %d %s", w.Code, w.Body)
	}
	if got := e.shopPlan(a); got.Plan.Version != 1 || got.Plan.Limits.MaxProducts != 2 {
		t.Errorf("an edit changed a shop already on the plan: %+v", got)
	}
	if r := e.assign(chief, "b", "black-friday", false); r.StatusCode != http.StatusNoContent {
		t.Fatalf("assign b: %d", r.StatusCode)
	}
	if got := e.shopPlan(b); got.Plan.Version != 2 || got.Plan.Limits.MaxProducts != 5 {
		t.Errorf("a new shop did not get the latest version: %+v", got)
	}
	// Saving the subscription again does not move a shop to the new version by itself; asking does.
	if r := e.assign(chief, "a", "black-friday", false); r.StatusCode != http.StatusNoContent || e.shopPlan(a).Plan.Version != 1 {
		t.Errorf("saving moved the version: %d %+v", r.StatusCode, e.shopPlan(a))
	}
	if r := e.assign(chief, "a", "black-friday", true); r.StatusCode != http.StatusNoContent || e.shopPlan(a).Plan.Version != 2 {
		t.Errorf("moving to the latest: %d %+v", r.StatusCode, e.shopPlan(a))
	}

	// Closing the plan: no new shop may enter, whoever is on it stays.
	if w := e.do("POST", "/api/v1/admin/plans/black-friday/active", `{"active":false}`, chief); w.Code != http.StatusNoContent {
		t.Fatalf("close: %d", w.Code)
	}
	e.exec(`UPDATE subscription SET plan_version_id = (SELECT v.id FROM plan_version v JOIN plan p ON p.id = v.plan_id WHERE p.code = 'inicial') WHERE tenant_id = $1`, e.ids["b"])
	if r := e.assign(chief, "b", "black-friday", false); r.StatusCode != http.StatusConflict {
		t.Errorf("a closed plan took a new shop: %d", r.StatusCode)
	}
	if r := e.assign(chief, "a", "black-friday", false); r.StatusCode != http.StatusNoContent || e.shopPlan(a).Plan.Code != "black-friday" {
		t.Errorf("a shop on the plan was thrown out: %d", r.StatusCode)
	}
	// Reopened, it takes new shops again.
	if w := e.do("POST", "/api/v1/admin/plans/black-friday/active", `{"active":true}`, chief); w.Code != http.StatusNoContent {
		t.Fatalf("reopen: %d", w.Code)
	}
	if r := e.assign(chief, "b", "black-friday", false); r.StatusCode != http.StatusNoContent {
		t.Errorf("a reopened plan: %d", r.StatusCode)
	}

	// The window: a plan that starts tomorrow or ended yesterday is closed to new shops.
	for name, body := range map[string]string{
		"future": planBody("Futuro", 9, 9, day(1), nil),
		"ended":  planBody("Vencido", 9, 9, day(-10), ptr(day(-1))),
	} {
		if w := e.do("POST", "/api/v1/admin/plans", `{"code":"`+name+`",`+body[1:], chief); w.Code != http.StatusCreated {
			t.Fatalf("create %s: %d %s", name, w.Code, w.Body)
		}
		if r := e.assign(chief, "b", name, false); r.StatusCode != http.StatusConflict {
			t.Errorf("%s: a plan outside its window took a new shop: %d", name, r.StatusCode)
		}
	}
	// No end date: open for as long as it is active.
	if w := e.do("POST", "/api/v1/admin/plans", `{"code":"sem-fim",`+planBody("Sem fim", 9, 9, day(-3), nil)[1:], chief); w.Code != http.StatusCreated {
		t.Fatal(w.Body)
	}
	if r := e.assign(chief, "b", "sem-fim", false); r.StatusCode != http.StatusNoContent {
		t.Errorf("a plan with no end: %d", r.StatusCode)
	}
	if r := e.assign(chief, "b", "nao-existe", false); r.StatusCode != http.StatusBadRequest {
		t.Errorf("unknown plan: %d", r.StatusCode)
	}

	// The list tells who is on each version.
	var list struct {
		Plans []struct {
			Code   string
			Open   bool
			Latest struct{ Version, Customers int }
		}
	}
	w := e.do("GET", "/api/v1/admin/plans", "", chief)
	if json.Unmarshal(w.Body.Bytes(), &list) != nil || len(list.Plans) < 4 {
		t.Fatalf("list: %s", w.Body)
	}
	for _, p := range list.Plans {
		if p.Code == "black-friday" && (!p.Open || p.Latest.Version != 2 || p.Latest.Customers != 1) {
			t.Errorf("black-friday in the list: %+v", p)
		}
		if (p.Code == "futuro" || p.Code == "vencido") && p.Open {
			t.Errorf("%s listed as open", p.Code)
		}
	}
}

func ptr(s string) *string { return &s }

// The plan's limits are enforced; a shop already above them keeps what it has and
// only cannot add more.
func TestThePlanLimitsProductsAndPhotos(t *testing.T) {
	e := setup(t)
	chief := e.templateAdmin(t)
	a := e.login("a@exemplo.test")
	if w := e.do("POST", "/api/v1/admin/plans", `{"code":"pequeno",`+planBody("Pequeno", 3, 1, day(0), nil)[1:], chief); w.Code != http.StatusCreated {
		t.Fatalf("create: %d %s", w.Code, w.Body)
	}
	if r := e.assign(chief, "a", "pequeno", false); r.StatusCode != http.StatusNoContent {
		t.Fatalf("assign: %d", r.StatusCode)
	}
	list, err := product.Templates()
	if err != nil {
		t.Fatal(err)
	}
	limitTo := func(n int) {
		e.exec(`UPDATE plan_version SET limits = jsonb_build_object('maxProducts', $1::int, 'maxProductPhotos', 1) WHERE name = 'Pequeno'`, n)
	}
	// Two products to begin with, then the plan is fixed at exactly what the shop has.
	limitTo(10)
	cur := e.catalog("GET", "", nil, a, 200)
	have := 2
	{
		d := cur.Draft.Document
		for _, tpl := range list[:have] {
			d.AddModel(catalog.Model{Key: tpl.Key, Name: tpl.Name, Version: tpl.Version, Type: tpl.Type})
			d.ProductTypes[len(d.ProductTypes)-1].Active = true
		}
		cur = e.catalog("PUT", "", map[string]any{"revision": cur.Draft.Revision, "document": d}, a, 200)
	}
	limitTo(have)
	extra := func(d catalog.Document, n int) catalog.Document {
		for _, tpl := range list {
			if len(d.ProductTypes) >= have+n {
				break
			}
			d.AddModel(catalog.Model{Key: tpl.Key, Name: tpl.Name, Version: tpl.Version, Type: tpl.Type})
			d.ProductTypes[len(d.ProductTypes)-1].Active = true
		}
		return d
	}
	save := func(rev int, d catalog.Document) *httptest.ResponseRecorder {
		return e.do("PUT", "/api/v1/shop/catalog", mustJSON(map[string]any{"revision": rev, "document": d}), a)
	}
	base := cur.Draft.Document
	if len(extra(base, 1).ProductTypes) != have+1 {
		t.Skip("the library has no model left to add")
	}
	// At the limit: saving what it has works; one more does not.
	if w := save(cur.Draft.Revision, base); w.Code != http.StatusOK {
		t.Fatalf("saving at the limit: %d %s", w.Code, w.Body)
	}
	w := save(cur.Draft.Revision+1, extra(base, 1))
	if w.Code != http.StatusUnprocessableEntity || !strings.Contains(w.Body.String(), "PLAN_LIMIT") || !strings.Contains(w.Body.String(), fmt.Sprintf("até %d produtos", have)) {
		t.Fatalf("one product above the plan: %d %s", w.Code, w.Body)
	}
	if got := e.shopPlan(a); got.Usage.Products != have {
		t.Errorf("usage: %+v", got)
	}
	// With room, it adds; if the plan then shrinks below what the shop has, the shop
	// keeps everything and may still edit, but cannot add.
	limitTo(have + 1)
	if w := save(cur.Draft.Revision+1, extra(base, 1)); w.Code != http.StatusOK {
		t.Fatalf("adding with room: %d %s", w.Code, w.Body)
	}
	limitTo(have)
	now := e.catalog("GET", "", nil, a, 200)
	if w := save(now.Draft.Revision, now.Draft.Document); w.Code != http.StatusOK {
		t.Errorf("a shop above the limit could not keep what it has: %d %s", w.Code, w.Body)
	}
	if w := save(now.Draft.Revision+1, extra(now.Draft.Document, 2)); w.Code != http.StatusUnprocessableEntity {
		t.Errorf("a shop above the limit added one more: %d", w.Code)
	}

	// Photos: one product may have one on this plan; replacing it is always fine.
	d := e.catalog("GET", "", nil, a, 200).Draft.Document
	first, second := d.ProductTypes[0].ID, d.ProductTypes[1].ID
	if w := e.putPhoto(a, "/api/v1/shop/products/"+first+"/photo", pngBytes()); w.Code != http.StatusNoContent {
		t.Fatalf("first photo: %d %s", w.Code, w.Body)
	}
	if w := e.putPhoto(a, "/api/v1/shop/products/"+second+"/photo", pngBytes()); w.Code != http.StatusUnprocessableEntity || !strings.Contains(w.Body.String(), "PLAN_LIMIT") {
		t.Errorf("a second product with a photo: %d %s", w.Code, w.Body)
	}
	if w := e.putPhoto(a, "/api/v1/shop/products/"+first+"/photo", pngBytes()); w.Code != http.StatusNoContent {
		t.Errorf("replacing the photo: %d %s", w.Code, w.Body)
	}
	if got := e.shopPlan(a); got.Usage.ProductPhotos != 1 {
		t.Errorf("photo usage: %+v", got)
	}
}

// Decision 0050: the other limits and the features, the plan of new shops, and the free subscription.
func TestPlanLimitsFeaturesAndDefault(t *testing.T) {
	e := setup(t)
	e.newUser("chefe@exemplo.test")
	e.exec(`INSERT INTO platform_admin (user_id, role) SELECT id, 'ADMIN' FROM app_user WHERE email = 'chefe@exemplo.test'`)
	chief := adminCookie(t, e, "chefe@exemplo.test")
	today := time.Now().In(time.UTC).Add(-24 * time.Hour).Format("2006-01-02")
	spec := func(code, features string) string {
		return `{"code":"` + code + `","name":"` + code + `","priceCents":0,"startsOn":"` + today + `","limits":{"maxProducts":3,"maxProductPhotos":3,
			"maxCategories":1,"maxMonthlyOrders":30,"maxUsers":1,"maxWhatsApp":1,"features":` + features + `}}`
	}
	good := `{"branding":"BASIC","reports":"BASIC","support":"AUTO","costControl":false,"sheets":false,"supplies":false,"permissions":false,"export":false,"automations":false}`
	if w := e.do("POST", "/api/v1/admin/plans", spec("ruim", `{"branding":"X","reports":"BASIC","support":"AUTO"}`), chief); w.Code != http.StatusBadRequest {
		t.Errorf("unknown branding: %d %s", w.Code, w.Body)
	}
	if w := e.do("POST", "/api/v1/admin/plans", spec("essential", good), chief); w.Code != http.StatusCreated {
		t.Fatalf("create: %d %s", w.Code, w.Body)
	}
	if w := e.do("POST", "/api/v1/admin/plans/essential/default", "", chief); w.Code != http.StatusNoContent {
		t.Fatalf("default: %d %s", w.Code, w.Body)
	}
	out := e.do("GET", "/api/v1/admin/plans", "", chief).Body.String()
	for _, want := range []string{`"default":"essential"`, `"maxMonthlyOrders":30`, `"reports":"BASIC"`} {
		if !strings.Contains(out, want) {
			t.Errorf("missing %s in %s", want, out)
		}
	}
	if w := e.do("POST", "/api/v1/admin/plans/inicial/active", `{"active":false}`, chief); w.Code != http.StatusNoContent {
		t.Fatalf("close: %d", w.Code)
	}
	if w := e.do("POST", "/api/v1/admin/plans/inicial/default", "", chief); w.Code != http.StatusConflict {
		t.Errorf("a closed plan as default: %d", w.Code)
	}
	// Free and long past the due date: still settled.
	e.exec(`UPDATE subscription SET price_cents = 0, period_end = current_date - 100`)
	if out := e.do("GET", "/api/v1/admin/shops?billing=INADIMPLENTE", "", chief).Body.String(); !strings.Contains(out, `"shops":[]`) {
		t.Errorf("a free shop in default: %s", out)
	}
}

// Decision 0050: what a plan leaves out is refused, and the team and the WhatsApp have the plan's size.
func TestThePlanRestrictsFeaturesTeamAndWhatsApp(t *testing.T) {
	e := setup(t)
	a := e.login("a@exemplo.test")
	if w := e.do("GET", "/api/v1/shop/costs/ingredients", "", a); w.Code != http.StatusOK {
		t.Fatalf("a plan that lists no features restricts none: %d", w.Code)
	}
	e.exec(`UPDATE plan_version SET limits = limits || '{"maxUsers":1,"maxWhatsApp":0,"features":{"branding":"BASIC","reports":"BASIC","support":"AUTO","sheets":true}}'::jsonb`)
	for path, want := range map[string]int{"/costs/ingredients": http.StatusForbidden, "/costs/overview": http.StatusForbidden,
		"/costs/sheets": http.StatusOK, "/costs/refs": http.StatusOK} {
		if w := e.do("GET", "/api/v1/shop"+path, "", a); w.Code != want {
			t.Errorf("%s: %d %s", path, w.Code, w.Body)
		}
	}
	if w := e.do("POST", "/api/v1/shop/team/invitations", `{"email":"outra@exemplo.test","role":"ATTENDANT"}`, a); w.Code != http.StatusBadRequest || !strings.Contains(w.Body.String(), "usuário") {
		t.Errorf("a second user on a plan of one: %d %s", w.Code, w.Body)
	}
	if w := e.do("POST", "/api/v1/shop/whatsapp/connections", `{"label":"x"}`, a); w.Code != http.StatusConflict || !strings.Contains(w.Body.String(), "PLAN_LIMIT") {
		t.Errorf("a connection the plan does not have: %d %s", w.Code, w.Body)
	}
	out := e.do("GET", "/api/v1/shop/plan", "", a).Body.String()
	for _, want := range []string{`"users":2`, `"monthlyOrders":0`, `"maxUsers":1`} {
		if !strings.Contains(out, want) {
			t.Errorf("missing %s in %s", want, out)
		}
	}
}

// Decision 0050: a shop goes to a smaller plan only after it fits it.
func TestASmallerPlanWaitsForTheShopToFit(t *testing.T) {
	e := setup(t)
	chief := e.templateAdmin(t)
	for code, limits := range map[string]string{
		"menor": `"maxUsers":1`, "maior": `"maxUsers":5`,
	} {
		body := `{"code":"` + code + `","name":"` + code + `","priceCents":0,"startsOn":"` + day(0) + `","limits":{"maxProducts":100,"maxProductPhotos":120,` + limits + `}}`
		if w := e.do("POST", "/api/v1/admin/plans", body, chief); w.Code != http.StatusCreated {
			t.Fatalf("create %s: %d %s", code, w.Code, w.Body)
		}
	}
	// The shop has two people.
	if r := e.assign(chief, "a", "menor", false); r.StatusCode != http.StatusConflict {
		t.Fatalf("down with one user too many: %d", r.StatusCode)
	}
	if r := e.assign(chief, "a", "maior", false); r.StatusCode != http.StatusNoContent {
		t.Fatalf("up: %d", r.StatusCode)
	}
	e.exec(`UPDATE membership SET status = 'REVOKED' WHERE tenant_id = $1 AND role <> 'OWNER'`, e.ids["a"])
	if r := e.assign(chief, "a", "menor", false); r.StatusCode != http.StatusNoContent {
		t.Fatalf("down once it fits: %d", r.StatusCode)
	}
}

// Decision 0050: new shops always have a plan; closing another one leaves its shops as they were.
func TestThePlanOfNewShopsStaysOpen(t *testing.T) {
	e := setup(t)
	chief := e.templateAdmin(t)
	if w := e.do("POST", "/api/v1/admin/plans/inicial/active", `{"active":false}`, chief); w.Code != http.StatusConflict {
		t.Errorf("closing the plan of new shops: %d %s", w.Code, w.Body)
	}
	for why, body := range map[string]string{
		"an end date":    planBody("Inicial", 10, 1, day(0), ptr(day(30))),
		"a future start": planBody("Inicial", 10, 1, day(5), nil),
	} {
		if w := e.do("PUT", "/api/v1/admin/plans/inicial", body, chief); w.Code != http.StatusBadRequest {
			t.Errorf("%s: %d %s", why, w.Code, w.Body)
		}
	}
	// A plan with an end date is not one to give to new shops.
	if w := e.do("POST", "/api/v1/admin/plans", `{"code":"campanha",`+planBody("Campanha", 10, 1, day(0), ptr(day(30)))[1:], chief); w.Code != http.StatusCreated {
		t.Fatalf("create: %d %s", w.Code, w.Body)
	}
	if w := e.do("POST", "/api/v1/admin/plans/campanha/default", "", chief); w.Code != http.StatusConflict {
		t.Errorf("a plan that ends as default: %d", w.Code)
	}
	// Closed with a shop on it: the shop keeps it and its subscription can still be saved.
	if r := e.assign(chief, "a", "campanha", false); r.StatusCode != http.StatusNoContent {
		t.Fatalf("assign: %d", r.StatusCode)
	}
	if w := e.do("POST", "/api/v1/admin/plans/campanha/active", `{"active":false}`, chief); w.Code != http.StatusNoContent {
		t.Fatalf("close: %d", w.Code)
	}
	if r := e.assign(chief, "a", "campanha", false); r.StatusCode != http.StatusNoContent {
		t.Errorf("the shop on a closed plan: %d", r.StatusCode)
	}
	if out := e.do("GET", "/api/v1/shop/plan", "", e.login("a@exemplo.test")).Body.String(); !strings.Contains(out, `"code":"campanha"`) {
		t.Errorf("the shop lost its plan: %s", out)
	}
}
