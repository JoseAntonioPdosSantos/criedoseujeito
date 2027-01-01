package httpapi_test

import (
	"fmt"
	"net/http"
	"net/url"
	"regexp"
	"strings"
	"testing"
	"time"

	"criedoseujeito/api/internal/product"
	"criedoseujeito/api/internal/supply"
)

func (e *env) formOK(path string, cookie *http.Cookie, want int, pairs ...string) string {
	e.t.Helper()
	form := url.Values{}
	for i := 0; i+1 < len(pairs); i += 2 {
		form.Set(pairs[i], pairs[i+1])
	}
	w := e.post(path, form, cookie)
	if w.Code != want {
		e.t.Fatalf("%s %v: %d %s", path, pairs, w.Code, w.Body)
	}
	return w.Body.String()
}

func (e *env) supplier(email, uf string) *http.Cookie {
	e.t.Helper()
	secret, err := supply.NewSupplier(e.t.Context(), e.pool, email, "Fornecedor "+email[:1], "Aracaju", uf)
	if err != nil {
		e.t.Fatal(err)
	}
	e.formOK("/fornecedor", nil, http.StatusUnauthorized, "action", "login", "email", email, "password", "errada-de-todo")
	w := e.post("/fornecedor", url.Values{"action": {"login"}, "email": {email}, "password": {secret}}, nil)
	if w.Code != http.StatusSeeOther || len(w.Result().Cookies()) != 1 {
		e.t.Fatalf("sign in: %d %s", w.Code, w.Body)
	}
	return w.Result().Cookies()[0]
}

func field(page, name string) string {
	m := regexp.MustCompile(`name="` + name + `" value="([^"]*)"`).FindStringSubmatch(page)
	if m == nil {
		return ""
	}
	return m[1]
}

func TestSuppliesAreOffByDefault(t *testing.T) {
	t.Setenv("MC_FEATURE_SUPPLY", "")
	e := setup(t)
	a := e.login("a@exemplo.test")
	for _, path := range []string{"/painel/insumos", "/fornecedor"} {
		if w := e.do("GET", path, "", a); w.Code != http.StatusNotFound {
			t.Errorf("%s: %d", path, w.Code)
		}
	}
	e.formOK("/fornecedor", nil, http.StatusNotFound, "action", "login", "email", "x@exemplo.test", "password", "x")
}

// The need comes from the sheets and the confirmed orders; a supplier sees the need and not the shop until the shop
// accepts; a joint purchase tells its sum only with three shops.
func TestNeedQuoteAndJointPurchase(t *testing.T) {
	t.Setenv("MC_FEATURE_SUPPLY", "on")
	t.Setenv("MC_FEATURE_SUPPLY_GROUP", "on")
	e := setup(t)
	a, b, desk := e.login("a@exemplo.test"), e.login("b@exemplo.test"), e.login("atendente@exemplo.test")

	d := bakery(t)
	d.ProductTypes = []product.Type{tarte()}
	e.catalog("PUT", "", map[string]any{"revision": 0, "document": d}, a, 200)
	e.catalog("POST", "/publish", map[string]any{"revision": 1}, a, 200)
	if w := e.do("PUT", "/api/v1/shop/schedule", `{"capacity":[9,9,9,9,9,9,9],"windows":["09:00-12:00"],"horizonDays":30,"holdHours":48}`, a); w.Code != 200 {
		t.Fatalf("schedule: %d %s", w.Code, w.Body)
	}
	flourIn, code := e.ingredient(a, strings.Replace(flour, `"yieldPercent":"100"`, `"yieldPercent":"80"`, 1))
	if code != http.StatusCreated {
		t.Fatalf("ingredient: %d", code)
	}
	// 400 g of flour in each tart; the size and the candle take nothing that has a sheet.
	e.sheet("POST", "", fmt.Sprintf(`{"kind":"target","target":{"productId":"tarte"},"outputQty":"1","outputUnit":"un","lines":[{"ref":"ingredient","refId":"%s","qty":"400","unit":"g"}]}`, flourIn.ID), a, http.StatusCreated)

	customer := e.customerOf("a", ana)
	good := `{"quantity":2,"answers":[{"attr":"tam","options":[{"id":"g"}]}]}`
	days := e.days(customer, `{"extras":[{"kind":"configured","productId":"tarte","config":`+good+`}]}`).Days
	want := int64(2 * (3137 + 1291))
	order := fmt.Sprintf(`{"selection":{"delivery":false},"extras":[{"kind":"configured","productId":"tarte","config":%s}],"catalogVersion":1,
		"day":"%s","window":"09:00-12:00","name":"Ana","totalCents":%d,"ceilingCents":%d,"accepted":true}`, good, days[0], want, want)
	if code, out := e.submit(customer, "chave-de-insumo-0001", order); code != 201 {
		t.Fatalf("submit: %d %+v", code, out)
	}
	page := func(c *http.Cookie) string {
		t.Helper()
		w := e.do("GET", "/painel/insumos?inicio="+days[0]+"&fim="+days[0], "", c)
		if w.Code != 200 {
			t.Fatalf("page: %d %s", w.Code, w.Body)
		}
		return w.Body.String()
	}
	if got := page(a); !strings.Contains(got, "0 encomendas confirmadas") {
		t.Errorf("an order not confirmed counted: %s", got)
	}
	var id string
	if err := e.admin.QueryRow(t.Context(), `SELECT id::text FROM customer_order`).Scan(&id); err != nil {
		t.Fatal(err)
	}
	if w := e.do("POST", "/api/v1/shop/orders/"+id+"/decision", `{"action":"confirm"}`, a); w.Code != 200 {
		t.Fatalf("confirm: %d %s", w.Code, w.Body)
	}
	// Two tarts of 400 g: 800 g to use, and 1 kg to buy with a yield of 80%. The size has no sheet: partial.
	got := page(a)
	for _, s := range []string{"Usar 800 g", "comprar ao menos 1 kg", "Cobertura parcial"} {
		if !strings.Contains(got, s) {
			t.Errorf("%q missing: %s", s, got)
		}
	}
	if !strings.Contains(page(b), "0 encomendas confirmadas") {
		t.Error("another shop counts it")
	}
	if w := e.do("GET", "/painel/insumos", "", desk); w.Code == 200 {
		t.Error("the attendant sees supplies")
	}

	// Suppliers: one of the state, one of another.
	se, sp := e.supplier("forno@exemplo.test", "SE"), e.supplier("longe@exemplo.test", "SP")
	valid := time.Now().AddDate(0, 1, 0).Format("2006-01-02")
	e.formOK("/fornecedor", se, http.StatusSeeOther, "action", "offer", "item", "Farinha de trigo", "pack", "5", "unit", "kg", "price", "30,00", "min", "1", "freight", "15,00", "valid", valid)
	if w := e.do("GET", "/painel/insumos?insumo=farinha", "", a); !strings.Contains(w.Body.String(), "Fornecedor f") {
		t.Errorf("offer not found: %s", w.Body)
	}
	tomorrow := time.Now().AddDate(0, 0, 10).Format("2006-01-02")
	e.formOK("/painel/insumos", a, http.StatusSeeOther, "action", "ask", "item", "Farinha de trigo", "qty", "12", "unit", "kg", "city", "Aracaju", "uf", "SE", "needed", tomorrow)
	e.formOK("/painel/insumos", a, http.StatusUnprocessableEntity, "action", "ask", "item", "ligue 79 99999-0000", "qty", "1", "unit", "kg", "city", "Aracaju", "uf", "SE", "needed", tomorrow)
	portal := func(c *http.Cookie) string { return e.do("GET", "/fornecedor", "", c).Body.String() }
	seen := portal(se)
	request := field(seen, "request")
	if request == "" || strings.Contains(seen, "Loja A") || strings.Contains(seen, "loja-a") {
		t.Fatalf("what the supplier sees: %s", seen)
	}
	if strings.Contains(portal(sp), "Farinha de trigo · ") {
		t.Error("a supplier of another state sees the request")
	}
	e.formOK("/fornecedor", sp, http.StatusConflict, "action", "quote", "request", "00000000-0000-0000-0000-000000000000", "pack", "5", "unit", "kg", "price", "1", "min", "1", "valid", valid)
	quote := func(price string) {
		e.formOK("/fornecedor", se, http.StatusSeeOther, "action", "quote", "request", request, "pack", "5", "unit", "kg", "price", price, "min", "1", "freight", "10,00", "valid", valid)
	}
	quote("31,00")
	shop := page(a)
	// 12 kg in packs of 5 kg: three packs, 93,00 plus 10,00.
	if !strings.Contains(shop, "total entregue R$ 103,00") {
		t.Errorf("total: %s", shop)
	}
	quoteID, version := field(shop, "quote"), field(shop, "version")
	quote("35,00") // the price changes under the shop's feet
	e.formOK("/painel/insumos", a, http.StatusConflict, "action", "accept", "request", request, "quote", quoteID, "version", version, "name", "Ana", "phone", "79999990000", "share", "1")
	if version = field(page(a), "version"); version != "2" {
		t.Fatalf("version: %q", version)
	}
	e.formOK("/painel/insumos", b, http.StatusConflict, "action", "accept", "request", request, "quote", quoteID, "version", version, "name", "Bia", "phone", "79999990001", "share", "1")
	e.formOK("/painel/insumos", a, http.StatusConflict, "action", "accept", "request", request, "quote", quoteID, "version", version, "name", "Ana", "phone", "79999990000")
	if strings.Contains(portal(se), "79999990000") {
		t.Fatal("contact before the yes")
	}
	e.formOK("/painel/insumos", a, http.StatusSeeOther, "action", "accept", "request", request, "quote", quoteID, "version", version, "name", "Ana", "phone", "79999990000", "share", "1")
	if !strings.Contains(portal(se), "79999990000") || strings.Contains(portal(sp), "79999990000") {
		t.Error("the contact goes to who was chosen and only there")
	}
	e.formOK("/painel/insumos", a, http.StatusSeeOther, "action", "cancel", "request", request)
	if strings.Contains(portal(se), "79999990000") {
		t.Error("contact kept after cancelling")
	}

	// A joint purchase.
	lot, err := supply.NewLot(t.Context(), e.pool, "forno@exemplo.test", supply.Lot{Item: "Açúcar", Kind: "mass", PackMilli: 5_000_000, PriceCents: 2000,
		MinPacks: 10, ClosesAt: time.Now().Add(time.Hour), Pickup: "Retirada no centro", Terms: "Sem cobrança; intenção."})
	if err != nil {
		t.Fatal(err)
	}
	terms := field(page(a), "terms")
	e.formOK("/painel/insumos", a, http.StatusConflict, "action", "join", "lot", lot, "terms", terms, "packs", "4")
	e.formOK("/painel/insumos", a, http.StatusSeeOther, "action", "join", "lot", lot, "terms", terms, "packs", "4", "agree", "1")
	e.formOK("/painel/insumos", b, http.StatusSeeOther, "action", "join", "lot", lot, "terms", terms, "packs", "5", "agree", "1")
	for _, who := range []string{page(a), portal(se)} {
		if strings.Contains(who, "9 embalagens") {
			t.Error("the sum of two shops tells one of them what the other asked")
		}
	}
	if strings.Contains(page(b), "participa com 4") {
		t.Error("a shop sees another's pledge")
	}
	e.exec(`INSERT INTO tenant (id, slug, display_name, company_id) SELECT gen_random_uuid(), 'loja-c', 'Loja C', company_id FROM tenant WHERE slug = 'loja-a'`)
	e.exec(`INSERT INTO group_pledge (tenant_id, lot_id, packs, terms_hash, approved_by) SELECT id, $1, 1, $2, gen_random_uuid() FROM tenant WHERE slug = 'loja-c'`, lot, terms)
	if !strings.Contains(page(a), "10 embalagens") || !strings.Contains(portal(se), "10 embalagens") {
		t.Error("three shops: the sum is told")
	}
	if err := supply.Close(t.Context(), e.pool, time.Now().Add(2*time.Hour)); err != nil {
		t.Fatal(err)
	}
	var status string
	e.admin.QueryRow(t.Context(), `SELECT status FROM group_lot`).Scan(&status)
	if status != "MET" {
		t.Errorf("closing: %s", status)
	}
	e.formOK("/painel/insumos", a, http.StatusConflict, "action", "leave", "lot", lot)

	// Suspended: out at once, offers included.
	if err := supply.SetSupplier(t.Context(), e.pool, "forno@exemplo.test", false); err != nil {
		t.Fatal(err)
	}
	if !strings.Contains(portal(se), `name="password"`) {
		t.Error("a suspended supplier stays in")
	}
	if w := e.do("GET", "/painel/insumos?insumo=farinha", "", a); strings.Contains(w.Body.String(), "Fornecedor f (") {
		t.Error("offer of a suspended supplier")
	}
}

// The assistant reads the need and prepares a request that only goes out once approved.
func TestMCPSupplies(t *testing.T) {
	t.Setenv("MC_FEATURE_SUPPLY", "on")
	t.Setenv("MC_FEATURE_SUPPLY_GROUP", "on")
	t.Setenv("MC_FEATURE_MCP_WRITE", "on")
	e := mcpSetup(t)
	a := e.login("a@exemplo.test")
	out := e.linkAssistant("a@exemplo.test", "a", "supply:read supply:write")
	for _, tool := range []string{"supply_prever_insumos", "supply_comparar_cotacoes"} {
		if got := e.call(out.Access, tool, map[string]any{}); got.Status != "ok" {
			t.Errorf("%s: %s", tool, got.raw)
		}
	}
	if got := e.call(out.Access, "supply_buscar_fornecedores", map[string]any{"insumo": "farinha"}); got.Status != "ok" {
		t.Errorf("search: %s", got.raw)
	}
	id := e.prepared(out.Access, "supply_solicitar_cotacao", map[string]any{"insumo": "Farinha", "quantidade": "10", "unidade": "kg", "cidade": "Aracaju", "uf": "SE",
		"para_quando": time.Now().AddDate(0, 0, 10).Format("2006-01-02")})
	if n := e.count(`SELECT count(*) FROM supply_request`); n != 0 {
		t.Fatalf("sent before approval: %d", n)
	}
	if code := e.approve(a, "a", id, "allow", password); code >= http.StatusBadRequest {
		t.Fatalf("approve: %d", code)
	}
	for range 2 { // the same key runs it once
		if got := e.call(out.Access, "business_executar_acao", map[string]any{"acao": id, "chave": "chave-de-insumo-mcp-1"}); got.Status != "ok" {
			t.Fatalf("run: %s", got.raw)
		}
	}
	if n := e.count(`SELECT count(*) FROM supply_request`); n != 1 {
		t.Errorf("requests: %d", n)
	}
	// Joining a joint purchase is prepared, approved and run the same way, and charges nothing.
	e.supplier("forno@exemplo.test", "SE")
	lot, err := supply.NewLot(t.Context(), e.pool, "forno@exemplo.test", supply.Lot{Item: "Açúcar", Kind: "mass", PackMilli: 5_000_000, PriceCents: 2000,
		MinPacks: 10, ClosesAt: time.Now().Add(time.Hour), Pickup: "Retirada no centro", Terms: "Sem cobrança; intenção."})
	if err != nil {
		t.Fatal(err)
	}
	join := e.prepared(out.Access, "supply_aderir_compra_coletiva", map[string]any{"lote": lot, "embalagens": 4})
	if n := e.count(`SELECT count(*) FROM group_pledge`); n != 0 {
		t.Fatalf("pledged before approval: %d", n)
	}
	if code := e.approve(a, "a", join, "allow", password); code >= http.StatusBadRequest {
		t.Fatalf("approve pledge: %d", code)
	}
	if got := e.call(out.Access, "business_executar_acao", map[string]any{"acao": join, "chave": "chave-de-lote-mcp-1"}); got.Status != "ok" {
		t.Fatalf("pledge: %s", got.raw)
	}
	if n := e.count(`SELECT count(*) FROM group_pledge WHERE packs = 4`); n != 1 {
		t.Errorf("pledges: %d", n)
	}
	t.Setenv("MC_FEATURE_SUPPLY", "")
	if w, _ := e.rpc(out.Access, "tools/list", map[string]any{}); w.Code != http.StatusForbidden {
		t.Errorf("a connection of permissions that no longer exist: %d %s", w.Code, w.Body)
	}
}
