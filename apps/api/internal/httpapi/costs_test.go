package httpapi_test

import (
	"encoding/json"
	"fmt"
	"net/http"
	"strings"
	"testing"
)

type ingredientView struct {
	ID              string `json:"id"`
	Name            string `json:"name"`
	PackQty         string `json:"packQty"`
	PriceCents      int64  `json:"priceCents"`
	YieldPercent    string `json:"yieldPercent"`
	UnitCostMicro   int64  `json:"unitCostMicro"`
	ConsumptionUnit string `json:"consumptionUnit"`
	Active          bool   `json:"active"`
	Revision        int    `json:"revision"`
}

func (e *env) ingredient(cookie *http.Cookie, body string) (ingredientView, int) {
	w := e.do("POST", "/api/v1/shop/costs/ingredients", body, cookie)
	var out ingredientView
	json.Unmarshal(w.Body.Bytes(), &out)
	return out, w.Code
}

const flour = `{"name":"Farinha de trigo","kind":"mass","purchaseUnit":"kg","packQty":"1","priceCents":650,"yieldPercent":"100","source":"Atacado"}`

// The costs of a shop are the owner's, for the shop of the session, and nothing of them is public.
func TestIngredientCostsAreTheOwnersAndTheShops(t *testing.T) {
	e := setup(t)
	a, b, desk := e.login("a@exemplo.test"), e.login("b@exemplo.test"), e.login("atendente@exemplo.test")

	// Quem atende pedidos não vê custos, nem por leitura.
	for _, call := range [][2]string{{"GET", "/api/v1/shop/costs/ingredients"}, {"POST", "/api/v1/shop/costs/ingredients"},
		{"GET", "/api/v1/shop/costs/ingredients/x"}, {"PUT", "/api/v1/shop/costs/ingredients/x"},
		{"POST", "/api/v1/shop/costs/ingredients/x/deactivate"}, {"POST", "/api/v1/shop/costs/ingredients/x/reactivate"}} {
		if w := e.do(call[0], call[1], flour, desk); w.Code != http.StatusForbidden {
			t.Errorf("attendant %s %s: %d", call[0], call[1], w.Code)
		}
		if w := e.do(call[0], call[1], flour, nil); w.Code != http.StatusUnauthorized {
			t.Errorf("no session %s %s: %d", call[0], call[1], w.Code)
		}
	}

	// O dono cadastra; o custo sai das contas do servidor: R$ 6,50 por kg = R$ 0,0065 por g.
	mine, code := e.ingredient(a, flour+"")
	if code != http.StatusCreated || mine.UnitCostMicro != 6500 || mine.ConsumptionUnit != "g" || mine.PackQty != "1" || !mine.Active || mine.Revision != 1 {
		t.Fatalf("create: %d %+v", code, mine)
	}
	// Valores de custo enviados pelo navegador não valem: só os dados da embalagem entram.
	forged, _ := e.ingredient(a, `{"name":"Açúcar","kind":"mass","purchaseUnit":"kg","packQty":"1","priceCents":400,"unitCostMicro":1,"tenantId":"`+e.ids["b"]+`","tenant_id":"`+e.ids["b"]+`"}`)
	if forged.UnitCostMicro != 4000 {
		t.Errorf("the unit cost comes from the pack, not from the request: %d", forged.UnitCostMicro)
	}
	var theirs int
	e.admin.QueryRow(t.Context(), `SELECT count(*) FROM cost_ingredient WHERE tenant_id = $1`, e.ids["b"]).Scan(&theirs)
	if theirs != 0 {
		t.Errorf("a tenant id sent by the browser was obeyed: %d rows for the other shop", theirs)
	}

	// A outra empresa não enxerga nem altera, nem sabendo o id.
	if w := e.do("GET", "/api/v1/shop/costs/ingredients", "", b); !strings.Contains(w.Body.String(), `"items":[]`) || !strings.Contains(w.Body.String(), `"total":0`) {
		t.Errorf("shop B sees: %s", w.Body)
	}
	path := "/api/v1/shop/costs/ingredients/" + mine.ID
	for _, call := range [][2]string{{"GET", path}, {"PUT", path}, {"POST", path + "/deactivate"}, {"POST", path + "/reactivate"}} {
		if w := e.do(call[0], call[1], strings.Replace(flour, `"packQty"`, `"revision":1,"packQty"`, 1), b); w.Code != http.StatusNotFound {
			t.Errorf("shop B %s %s: %d, want 404", call[0], call[1], w.Code)
		}
	}
	if w := e.do("GET", "/api/v1/shop/costs/ingredients/nao-e-um-id", "", a); w.Code != http.StatusNotFound {
		t.Errorf("a bad id: %d", w.Code)
	}
	if w := e.do("GET", path, "", a); !strings.Contains(w.Body.String(), `"priceCents":650`) {
		t.Errorf("owner A: %s", w.Body)
	}

	// Nenhuma rota pública, nem o catálogo ou a vitrine, fala de custo.
	e.publish(a, 1)
	e.wa.online = true
	for _, path := range []string{"/api/v1/public/shops/loja-a", "/api/v1/public/shops/loja-a/catalog", "/loja-a"} {
		body := e.do("GET", path, "", nil).Body.String()
		for _, secret := range []string{"unitCost", "cost_ingredient", "Farinha de trigo", "Atacado", "yieldPercent"} {
			if strings.Contains(body, secret) {
				t.Errorf("%s leaks %q", path, secret)
			}
		}
	}
}

func TestIngredientValidation(t *testing.T) {
	e := setup(t)
	a := e.login("a@exemplo.test")
	for name, body := range map[string]string{
		"sem nome":                  `{"name":"  ","kind":"mass","purchaseUnit":"kg","packQty":"1","priceCents":100}`,
		"nome longo":                `{"name":"` + strings.Repeat("x", 81) + `","kind":"mass","purchaseUnit":"kg","packQty":"1","priceCents":100}`,
		"tipo inválido":             `{"name":"X","kind":"peso","purchaseUnit":"kg","packQty":"1","priceCents":100}`,
		"kg para líquido":           `{"name":"X","kind":"volume","purchaseUnit":"kg","packQty":"1","priceCents":100}`,
		"litro para sólido":         `{"name":"X","kind":"mass","purchaseUnit":"L","packQty":"1","priceCents":100}`,
		"quantidade zero":           `{"name":"X","kind":"mass","purchaseUnit":"kg","packQty":"0","priceCents":100}`,
		"quantidade com 4 decimais": `{"name":"X","kind":"mass","purchaseUnit":"kg","packQty":"1,2345","priceCents":100}`,
		"sem preço":                 `{"name":"X","kind":"mass","purchaseUnit":"kg","packQty":"1"}`,
		"preço negativo":            `{"name":"X","kind":"mass","purchaseUnit":"kg","packQty":"1","priceCents":-1}`,
		"preço acima do limite":     `{"name":"X","kind":"mass","purchaseUnit":"kg","packQty":"1","priceCents":100000001}`,
		"rendimento zero":           `{"name":"X","kind":"mass","purchaseUnit":"kg","packQty":"1","priceCents":100,"yieldPercent":"0"}`,
		"rendimento acima de 100":   `{"name":"X","kind":"mass","purchaseUnit":"kg","packQty":"1","priceCents":100,"yieldPercent":"100,01"}`,
		"data futura":               `{"name":"X","kind":"mass","purchaseUnit":"kg","packQty":"1","priceCents":100,"validFrom":"2999-01-01"}`,
		"data inválida":             `{"name":"X","kind":"mass","purchaseUnit":"kg","packQty":"1","priceCents":100,"validFrom":"ontem"}`,
		"unidade para unidade":      `{"name":"X","kind":"unit","purchaseUnit":"kg","packQty":"1","priceCents":100}`,
		"custo absurdo":             `{"name":"X","kind":"mass","purchaseUnit":"g","packQty":"0,001","priceCents":100000000,"yieldPercent":"0,01"}`,
	} {
		w := e.do("POST", "/api/v1/shop/costs/ingredients", body, a)
		if w.Code != http.StatusBadRequest || !strings.Contains(w.Body.String(), `"field"`) {
			t.Errorf("%s: %d %s", name, w.Code, w.Body)
		}
	}
	if w := e.do("POST", "/api/v1/shop/costs/ingredients", `{`, a); w.Code != http.StatusBadRequest {
		t.Errorf("broken json: %d", w.Code)
	}
	var n int
	e.admin.QueryRow(t.Context(), `SELECT count(*) FROM cost_ingredient`).Scan(&n)
	if n != 0 {
		t.Errorf("%d invalid supplies were saved", n)
	}
	// O mesmo nome, sem diferenciar maiúsculas, só uma vez entre os ativos.
	if _, code := e.ingredient(a, flour); code != http.StatusCreated {
		t.Fatalf("first: %d", code)
	}
	if w := e.do("POST", "/api/v1/shop/costs/ingredients", strings.Replace(flour, "Farinha de trigo", "  farinha DE trigo ", 1), a); w.Code != http.StatusBadRequest || !strings.Contains(w.Body.String(), "Já existe") {
		t.Errorf("duplicate: %d %s", w.Code, w.Body)
	}
	// Outra empresa pode ter o mesmo nome.
	if _, code := e.ingredient(e.login("b@exemplo.test"), flour); code != http.StatusCreated {
		t.Errorf("the same name in another shop: %d", code)
	}
}

func TestIngredientHistoryRevisionAndInactivation(t *testing.T) {
	e := setup(t)
	a := e.login("a@exemplo.test")
	i, _ := e.ingredient(a, strings.Replace(flour, `"yieldPercent":"100"`, `"yieldPercent":"80"`, 1))
	if i.UnitCostMicro != 8125 { // 6,50/kg com 80% de rendimento = R$ 8,125 por kg usável
		t.Fatalf("cost with yield: %d", i.UnitCostMicro)
	}
	path := "/api/v1/shop/costs/ingredients/" + i.ID
	put := func(rev int, price int, name string) (*httptestW, ingredientView) {
		body := fmt.Sprintf(`{"name":%q,"kind":"mass","purchaseUnit":"kg","packQty":"1","priceCents":%d,"yieldPercent":"80","source":"Mercado","revision":%d}`, name, price, rev)
		w := e.do("PUT", path, body, a)
		var out ingredientView
		json.Unmarshal(w.Body.Bytes(), &out)
		return &httptestW{w.Code, w.Body.String()}, out
	}
	// Mudou o preço: nova revisão, novo custo, e o histórico guarda o antes e o depois.
	if w, out := put(1, 800, "Farinha de trigo"); w.code != http.StatusOK || out.Revision != 2 || out.UnitCostMicro != 10_000 {
		t.Fatalf("price change: %d %s", w.code, w.body)
	}
	// Quem ainda tinha a revisão 1 aberta não sobrescreve a mudança.
	if w, _ := put(1, 900, "Farinha de trigo"); w.code != http.StatusConflict || !strings.Contains(w.body, "INGREDIENT_CHANGED") {
		t.Errorf("stale revision: %d %s", w.code, w.body)
	}
	// Só o nome muda: edição sem mudança de custo; igual ao que já está: nada muda.
	if w, out := put(2, 800, "Farinha especial"); w.code != http.StatusOK || out.Revision != 3 || out.UnitCostMicro != 10_000 {
		t.Fatalf("rename: %d %s", w.code, w.body)
	}
	if w, out := put(3, 800, "Farinha especial"); w.code != http.StatusOK || out.Revision != 3 {
		t.Errorf("nothing changed must keep the revision: %d %s", w.code, w.body)
	}

	var detail struct {
		History []struct {
			Event            string `json:"event"`
			OldPriceCents    *int64 `json:"oldPriceCents"`
			NewPriceCents    int64  `json:"newPriceCents"`
			OldUnitCostMicro *int64 `json:"oldUnitCostMicro"`
			NewUnitCostMicro int64  `json:"newUnitCostMicro"`
			ChangedBy        string `json:"changedBy"`
		} `json:"history"`
	}
	json.Unmarshal(e.do("GET", path, "", a).Body.Bytes(), &detail)
	if len(detail.History) != 3 {
		t.Fatalf("history = %+v", detail.History)
	}
	got := detail.History // do mais novo ao mais antigo
	if got[0].Event != "edited" || got[1].Event != "cost" || got[2].Event != "created" {
		t.Errorf("events = %s, %s, %s", got[0].Event, got[1].Event, got[2].Event)
	}
	if got[1].OldPriceCents == nil || *got[1].OldPriceCents != 650 || got[1].NewPriceCents != 800 ||
		*got[1].OldUnitCostMicro != 8125 || got[1].NewUnitCostMicro != 10_000 || got[1].ChangedBy != "a@exemplo.test" {
		t.Errorf("cost change = %+v", got[1])
	}
	if got[2].OldPriceCents != nil {
		t.Errorf("a creation has no previous value: %+v", got[2])
	}

	// Inativar não apaga: some da lista padrão, aparece no filtro, não se edita, e o histórico fica.
	if w := e.do("POST", path+"/deactivate", "", a); w.Code != http.StatusOK || !strings.Contains(w.Body.String(), `"active":false`) {
		t.Fatalf("deactivate: %d %s", w.Code, w.Body)
	}
	if w := e.do("GET", "/api/v1/shop/costs/ingredients", "", a); !strings.Contains(w.Body.String(), `"total":0`) {
		t.Errorf("an inactive supply stays in the default list: %s", w.Body)
	}
	if w := e.do("GET", "/api/v1/shop/costs/ingredients?status=inactive", "", a); !strings.Contains(w.Body.String(), `"total":1`) {
		t.Errorf("inactive filter: %s", w.Body)
	}
	if w, _ := put(4, 800, "Farinha especial"); w.code != http.StatusConflict || !strings.Contains(w.body, "INGREDIENT_INACTIVE") {
		t.Errorf("editing an inactive supply: %d %s", w.code, w.body)
	}
	// O nome de um inativo pode ser usado de novo; reativar o antigo, então, esbarra no nome.
	if _, code := e.ingredient(a, strings.Replace(flour, "Farinha de trigo", "Farinha especial", 1)); code != http.StatusCreated {
		t.Errorf("reusing the name of an inactive supply: %d", code)
	}
	if w := e.do("POST", path+"/reactivate", "", a); w.Code != http.StatusBadRequest {
		t.Errorf("reactivating onto a taken name: %d %s", w.Code, w.Body)
	}
	var rows int
	e.admin.QueryRow(t.Context(), `SELECT count(*) FROM cost_ingredient_history WHERE ingredient_id::text = $1`, i.ID).Scan(&rows)
	if rows != 4 { // created, cost, edited, deactivated
		t.Errorf("history rows = %d", rows)
	}
	// Auditoria: quem fez o quê.
	var audits int
	e.admin.QueryRow(t.Context(), `SELECT count(*) FROM audit_log WHERE action LIKE 'COST_INGREDIENT_%'`).Scan(&audits)
	if audits < 5 {
		t.Errorf("audit entries = %d", audits)
	}
}

type httptestW struct {
	code int
	body string
}

func TestIngredientListSearchFilterAndPages(t *testing.T) {
	e := setup(t)
	a := e.login("a@exemplo.test")
	for i := range 7 {
		body := fmt.Sprintf(`{"name":"Insumo %02d","kind":"unit","purchaseUnit":"un","packQty":"10","priceCents":%d}`, i, 100+i)
		if _, code := e.ingredient(a, body); code != http.StatusCreated {
			t.Fatalf("seed %d: %d", i, code)
		}
	}
	e.ingredient(a, `{"name":"Leite 100% integral_","kind":"volume","purchaseUnit":"L","packQty":"1","priceCents":500}`)
	list := func(query string) (names []string, total int) {
		var out struct {
			Items []ingredientView `json:"items"`
			Total int              `json:"total"`
		}
		json.Unmarshal(e.do("GET", "/api/v1/shop/costs/ingredients"+query, "", a).Body.Bytes(), &out)
		for _, i := range out.Items {
			names = append(names, i.Name)
		}
		return names, out.Total
	}
	if names, total := list("?limit=3"); total != 8 || len(names) != 3 || names[0] != "Insumo 00" {
		t.Errorf("first page: %v %d", names, total)
	}
	if names, _ := list("?limit=3&offset=6"); len(names) != 2 || names[1] != "Leite 100% integral_" {
		t.Errorf("last page: %v", names)
	}
	if names, total := list("?q=INSUMO%200"); total != 7 || len(names) != 7 {
		t.Errorf("search is not case sensitive: %v %d", names, total)
	}
	// % e _ são letras comuns na busca, não curingas.
	if names, total := list("?q=100%25"); total != 1 || names[0] != "Leite 100% integral_" {
		t.Errorf("percent: %v %d", names, total)
	}
	if names, total := list("?q=%25"); total != 1 {
		t.Errorf("a lone percent must not match everything: %v %d", names, total)
	}
	if names, total := list("?q=_"); total != 1 {
		t.Errorf("a lone underscore must not match everything: %v %d", names, total)
	}
	if names, total := list("?kind=volume"); total != 1 || names[0] != "Leite 100% integral_" {
		t.Errorf("kind: %v %d", names, total)
	}
	if w := e.do("GET", "/api/v1/shop/costs/ingredients?kind=peso", "", a); w.Code != http.StatusBadRequest {
		t.Errorf("bad kind: %d", w.Code)
	}
	if names, total := list("?limit=9999"); total != 8 || len(names) != 8 {
		t.Errorf("an oversized page is capped, not refused: %v %d", names, total)
	}
}
