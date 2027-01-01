package httpapi_test

import (
	"fmt"
	"net/http"
	"net/url"
	"strings"
	"testing"
	"time"

	"criedoseujeito/api/internal/intelligence"
)

// A number exists only from thirty occurrences and five independent businesses of the city, rounded to tens.
func TestDemandOnlyAboveTheThresholds(t *testing.T) {
	t.Setenv("MC_FEATURE_INTELLIGENCE", "on")
	t.Setenv("MC_FEATURE_DISCOVER", "on")
	t.Setenv("MC_FEATURE_MCP_WRITE", "")
	e := mcpSetup(t)
	a, desk := e.login("a@exemplo.test"), e.login("atendente@exemplo.test")

	// Shops of one company are one business.
	shop := func(slug, company string) {
		e.exec(`INSERT INTO tenant (id, slug, display_name, company_id, status) SELECT gen_random_uuid(), $1, $1, `+company+`, 'ATIVA' FROM tenant WHERE slug = 'loja-a'`, slug)
		e.exec(`INSERT INTO discovery_listing (public_id, tenant_id, city_key, state, listed) SELECT gen_random_uuid(), id, 'aracaju', 'SE', true FROM tenant WHERE slug = $1`, slug)
	}
	for i := range 3 {
		e.exec(`INSERT INTO company (id, name) VALUES ($1, 'Outra')`, fmt.Sprintf("00000000-0000-4000-8000-00000000000%d", i))
		shop(fmt.Sprintf("loja-x%d", i), fmt.Sprintf("'00000000-0000-4000-8000-00000000000%d'::uuid", i))
	}
	shop("loja-filial", "company_id") // same company as A: not one more
	e.exec(`INSERT INTO discovery_listing (public_id, tenant_id, city_key, state, listed) SELECT gen_random_uuid(), id, 'aracaju', 'SE', true FROM tenant WHERE slug = 'loja-a'`)

	search := func(ip, agent, query string) {
		w := e.do("GET", "/api/v1/public/discover?"+query, "", nil, "User-Agent", agent, "X-Forwarded-For", ip)
		if w.Code != http.StatusOK {
			t.Fatalf("search: %d %s", w.Code, w.Body)
		}
	}
	// The same search twice is one; a robot, a restriction of health and an unknown city are not counted.
	search("10.0.0.1", "Mozilla/5.0", "cidade=Aracaju&uf=SE&texto=bolo")
	search("10.0.0.1", "Mozilla/5.0", "cidade=Aracaju&uf=SE&texto=bolo")
	search("10.0.0.1", "Googlebot", "cidade=Aracaju&uf=SE&texto=torta")
	search("10.0.0.1", "Mozilla/5.0", "cidade=Aracaju&uf=SE&texto=torta&evitar=gluten")
	search("10.0.0.1", "Mozilla/5.0", "cidade=Meu+telefone+79999990000&texto=torta")
	if n := e.count(`SELECT count(*) FROM search_signal`); n != 1 {
		t.Fatalf("counted: %d", n)
	}

	last := time.Date(time.Now().Year(), time.Now().Month(), 1, 0, 0, 0, 0, time.UTC).AddDate(0, -1, 0)
	signals := func(category string, n int, offered bool) {
		e.exec(`INSERT INTO search_signal (seen, day, city_key, uf, category, band, offered)
			SELECT sha256(convert_to($1 || $5 || i::text, 'UTF8')), $2, 'aracaju', 'SE', $1, '', $4 FROM generate_series(1, $3::int) i`, category, last, n, offered, fmt.Sprint(offered))
	}
	month := func() {
		signals("bolo", 47, true)
		signals("bolo", 5, false)    // a gap of five: never
		signals("doce", 29, false)   // one short
		signals("torta", 35, false)  // nothing found in all of them
		signals("kit", 31, true)     // and a gap that would leave one search out of the count
		signals("kit", 30, false)    //
		signals("presente", 1, true) //
		signals("presente", 40, false)
	}
	month()
	if err := intelligence.Compile(t.Context(), e.pool, time.Now()); err != nil {
		t.Fatal(err)
	}
	view := func() string {
		w := e.do("GET", "/painel/mercado?cidade=Aracaju&uf=SE", "", a)
		if w.Code != 200 {
			t.Fatalf("page: %d %s", w.Code, w.Body)
		}
		return w.Body.String()
	}
	// A, three others: four independent businesses. Nothing.
	if got := view(); strings.Contains(got, "cerca de") {
		t.Fatalf("four businesses: %s", got)
	}
	// The raw counts are gone once compiled. With a fifth business the same month would show.
	if n := e.count(`SELECT count(*) FROM search_signal WHERE day < date_trunc('month', now())`); n != 0 {
		t.Errorf("signals kept: %d", n)
	}
	e.exec(`DELETE FROM intelligence_month`)
	e.exec(`INSERT INTO company (id, name) VALUES ('00000000-0000-4000-8000-000000000009', 'Quinta')`)
	shop("loja-x9", "'00000000-0000-4000-8000-000000000009'::uuid")
	month()
	if err := intelligence.Compile(t.Context(), e.pool, time.Now()); err != nil {
		t.Fatal(err)
	}
	got := view()
	for _, want := range []string{"Bolos: cerca de 50", "Tortas: cerca de 30", "Kits e festas: cerca de 60", "Kits e festas: cerca de 30", "Presentes: cerca de 40"} {
		if !strings.Contains(got, want) {
			t.Errorf("%q missing in %s", want, got)
		}
	}
	gaps := got[strings.Index(got, "Buscas sem nenhuma"):strings.Index(got, "Orçamento informado")]
	for _, never := range []string{"Bolos", "Doces", "Presentes"} {
		if strings.Contains(gaps, never) {
			t.Errorf("gap of %s tells the few: %s", never, gaps)
		}
	}
	if strings.Contains(got, "Doces:") || strings.Contains(got, "loja-x") {
		t.Errorf("below the threshold or a shop: %s", got)
	}

	// Export, permissions and the assistant.
	query := url.Values{"cidade": {"Aracaju"}, "uf": {"SE"}}.Encode()
	e.exec(`UPDATE plan_version SET limits = jsonb_set(limits, '{features}', coalesce(limits->'features', '{}') || '{"export":false}')`)
	if w := e.do("GET", "/painel/mercado/demanda.csv?"+query, "", a); w.Code != http.StatusForbidden {
		t.Errorf("export without it in the plan: %d", w.Code)
	}
	e.exec(`UPDATE plan_version SET limits = jsonb_set(limits, '{features,export}', 'true')`)
	if w := e.do("GET", "/painel/mercado/demanda.csv?"+query, "", a); w.Code != 200 || !strings.Contains(w.Body.String(), "SEARCH;Bolos;50") {
		t.Errorf("export: %d %s", w.Code, w.Body)
	}
	if w := e.do("GET", "/painel/mercado", "", desk); w.Code == 200 {
		t.Error("the attendant sees it")
	}
	e.formOK("/painel/mercado", a, http.StatusSeeOther, "action", "join")
	if n := e.count(`SELECT count(*) FROM intelligence_optin`); n != 1 {
		t.Errorf("joined: %d", n)
	}
	e.formOK("/painel/mercado", a, http.StatusSeeOther, "action", "leave")
	out := e.linkAssistant("a@exemplo.test", "a", "intelligence:read")
	for _, tool := range []string{"intelligence_demanda_regional", "intelligence_buscas_sem_oferta", "intelligence_tendencias"} {
		if got := e.call(out.Access, tool, map[string]any{"cidade": "Aracaju", "uf": "SE"}); got.Status != "ok" || strings.Contains(got.raw, "loja-x") {
			t.Errorf("%s: %s", tool, got.raw)
		}
	}
	if got := e.call(out.Access, "intelligence_buscas_sem_oferta", map[string]any{"cidade": "Aracaju", "uf": "SE", "categoria": "bolo"}); strings.Contains(got.raw, `"tipo":"GAP"`) {
		t.Errorf("gap of five: %s", got.raw)
	}
}

// Orders count only of the shops that took part, and never when one of them is most of the number.
func TestDemandOfOrdersNeedsShopsThatTookPart(t *testing.T) {
	e := setup(t)
	if err := intelligence.Compile(t.Context(), e.pool, time.Now()); err != nil {
		t.Fatal(err)
	}
	if n := e.count(`SELECT count(*) FROM intelligence_cell`); n != 0 {
		t.Errorf("cells: %d", n)
	}
}
