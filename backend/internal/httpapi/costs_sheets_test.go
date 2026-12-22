package httpapi_test

import (
	"encoding/json"
	"fmt"
	"net/http"
	"strings"
	"testing"
)

type sheetView struct {
	ID       string `json:"id"`
	Kind     string `json:"kind"`
	Name     string `json:"name"`
	Active   bool   `json:"active"`
	Revision int    `json:"revision"`
	Result   struct {
		State         string   `json:"state"`
		TotalMicro    *int64   `json:"totalMicro"`
		UnitCostMicro *int64   `json:"unitCostMicro"`
		Missing       []string `json:"missing"`
	} `json:"result"`
}

func (e *env) sheet(method, path, body string, c *http.Cookie, want int) sheetView {
	e.t.Helper()
	w := e.do(method, "/api/v1/shop/costs/sheets"+path, body, c)
	if w.Code != want {
		e.t.Fatalf("%s sheets%s: %d %s", method, path, w.Code, w.Body)
	}
	var out sheetView
	if method == "GET" { // one sheet comes with its history
		var wrapped struct{ Sheet sheetView }
		_ = json.Unmarshal(w.Body.Bytes(), &wrapped)
		return wrapped.Sheet
	}
	_ = json.Unmarshal(w.Body.Bytes(), &out)
	return out
}

func TestSheetsAreTheOwnersAndTheShops(t *testing.T) {
	e := setup(t)
	a, b, desk := e.login("a@exemplo.test"), e.login("b@exemplo.test"), e.login("atendente@exemplo.test")
	for _, call := range [][2]string{{"GET", "/refs"}, {"GET", "/targets"}, {"GET", "/sheets"}, {"POST", "/sheets"}, {"GET", "/sheets/x"},
		{"PUT", "/sheets/x"}, {"POST", "/sheets/x/deactivate"}, {"POST", "/sheets/x/reactivate"}} {
		if w := e.do(call[0], "/api/v1/shop/costs"+call[1], "{}", desk); w.Code != http.StatusForbidden {
			t.Errorf("attendant %s %s: %d", call[0], call[1], w.Code)
		}
		if w := e.do(call[0], "/api/v1/shop/costs"+call[1], "{}", nil); w.Code != http.StatusUnauthorized {
			t.Errorf("no session %s %s: %d", call[0], call[1], w.Code)
		}
	}

	f, _ := e.ingredient(a, flour) // R$ 6,50/kg
	body := fmt.Sprintf(`{"kind":"recipe","name":"Massa","outputQty":"1","outputUnit":"kg","lines":[{"ref":"ingredient","refId":"%s","qty":"300","unit":"g","correction":"110"}]}`, f.ID)
	mine := e.sheet("POST", "", body, a, http.StatusCreated)
	// 300 g * 0,0065 * 1,10 = R$ 2,145; rende 1 kg => 2145 µR$/g
	if mine.Result.State != "complete" || mine.Result.TotalMicro == nil || *mine.Result.TotalMicro != 2_145_000 || *mine.Result.UnitCostMicro != 2145 || mine.Revision != 1 {
		t.Fatalf("create: %+v", mine)
	}
	// Outra empresa não vê nem usa a ficha, nem o insumo.
	e.sheet("GET", "/"+mine.ID, "", b, http.StatusNotFound)
	e.sheet("PUT", "/"+mine.ID, strings.Replace(body, "300", "1", 1), b, http.StatusNotFound)
	e.sheet("POST", "/"+mine.ID+"/deactivate", "", b, http.StatusNotFound)
	if w := e.do("POST", "/api/v1/shop/costs/sheets", body, b); w.Code != 400 {
		t.Errorf("another shop used my supply: %d %s", w.Code, w.Body)
	}
	var list struct{ Total int }
	json.Unmarshal(e.do("GET", "/api/v1/shop/costs/sheets", "", b).Body.Bytes(), &list)
	if list.Total != 0 {
		t.Errorf("the other shop sees %d sheets", list.Total)
	}
	var theirs int
	e.admin.QueryRow(t.Context(), `SELECT count(*) FROM cost_sheet WHERE tenant_id = $1`, e.ids["b"]).Scan(&theirs)
	if theirs != 0 {
		t.Errorf("rows landed in the other shop: %d", theirs)
	}
	// O tenant enviado pelo navegador não vale.
	forged := e.sheet("POST", "", strings.Replace(body, `"Massa"`, `"Outra","tenantId":"`+e.ids["b"]+`","tenant_id":"`+e.ids["b"]+`"`, 1), a, http.StatusCreated)
	e.admin.QueryRow(t.Context(), `SELECT count(*) FROM cost_sheet WHERE tenant_id = $1`, e.ids["b"]).Scan(&theirs)
	if theirs != 0 || forged.ID == "" {
		t.Errorf("a forged tenant id was honoured: %d", theirs)
	}
}

func TestSheetRulesAndHistory(t *testing.T) {
	e := setup(t)
	a := e.login("a@exemplo.test")
	f, _ := e.ingredient(a, flour)
	line := fmt.Sprintf(`{"ref":"ingredient","refId":"%s","qty":"300","unit":"g"}`, f.ID)
	recipe := func(name, lines string) string {
		return `{"kind":"recipe","name":"` + name + `","outputQty":"1","outputUnit":"kg","lines":[` + lines + `]}`
	}
	// Peso, volume e unidade não se convertem.
	e.sheet("POST", "", recipe("Errada", strings.Replace(line, `"g"`, `"L"`, 1)), a, 400)
	// Não há composição nem custo manual.
	e.sheet("POST", "", recipe("Vazia", ""), a, 400)
	// Manual e composição não se somam.
	both := `{"kind":"recipe","name":"Dupla","outputQty":"1","outputUnit":"kg","manualCostCents":500,"lines":[` + line + `]}`
	e.sheet("POST", "", both, a, 400)

	base := e.sheet("POST", "", recipe("Base", line), a, http.StatusCreated)
	e.sheet("POST", "", recipe("base", line), a, 400) // o nome não se repete
	// Uma receita que usa a Base, e a Base não pode passar a usar quem a usa.
	topLine := fmt.Sprintf(`{"ref":"sheet","refId":"%s","qty":"500","unit":"g"}`, base.ID)
	top := e.sheet("POST", "", recipe("Topo", topLine), a, http.StatusCreated)
	if top.Result.State != "complete" || *top.Result.TotalMicro != 975_000 { // metade de R$ 1,95
		t.Errorf("recipe in recipe: %+v", top.Result)
	}
	loop := fmt.Sprintf(`{"ref":"sheet","refId":"%s","qty":"100","unit":"g"}`, top.ID)
	e.sheet("PUT", "/"+base.ID, fmt.Sprintf(`{"name":"Base","outputQty":"1","outputUnit":"kg","revision":1,"lines":[%s]}`, loop), a, 400)
	e.sheet("PUT", "/"+base.ID, fmt.Sprintf(`{"name":"Base","outputQty":"1","outputUnit":"kg","revision":1,"lines":[{"ref":"sheet","refId":"%s","qty":"100","unit":"g"}]}`, base.ID), a, 400)

	// Mudar o insumo muda o custo das fichas que o usam (cálculo sempre do servidor).
	e.do("PUT", "/api/v1/shop/costs/ingredients/"+f.ID, `{"name":"Farinha de trigo","kind":"mass","purchaseUnit":"kg","packQty":"1","priceCents":1300,"yieldPercent":"100","revision":1}`, a)
	if got := e.sheet("GET", "/"+top.ID, "", a, 200); *got.Result.TotalMicro != 1_950_000 {
		t.Errorf("after the supply got dearer: %+v", got.Result)
	}

	// Edição concorrente, inativação e histórico.
	upd := fmt.Sprintf(`{"name":"Base","outputQty":"2","outputUnit":"kg","revision":%%d,"lines":[%s]}`, line)
	e.sheet("PUT", "/"+base.ID, fmt.Sprintf(upd, 7), a, http.StatusConflict)
	edited := e.sheet("PUT", "/"+base.ID, fmt.Sprintf(upd, 1), a, 200)
	if edited.Revision != 2 {
		t.Errorf("revision = %d", edited.Revision)
	}
	off := e.sheet("POST", "/"+top.ID+"/deactivate", "", a, 200)
	if off.Active {
		t.Error("still active")
	}
	e.sheet("PUT", "/"+top.ID, fmt.Sprintf(`{"name":"Topo","outputQty":"1","outputUnit":"kg","revision":%d,"lines":[%s]}`, off.Revision, topLine), a, 409) // inativa não se edita
	// Receita inativa não entra em ficha nova.
	e.sheet("POST", "", recipe("Usa inativa", fmt.Sprintf(`{"ref":"sheet","refId":"%s","qty":"1","unit":"g"}`, top.ID)), a, 400)
	e.sheet("POST", "/"+top.ID+"/reactivate", "", a, 200)
	var hist struct{ History []struct{ Event string } }
	json.Unmarshal(e.do("GET", "/api/v1/shop/costs/sheets/"+top.ID, "", a).Body.Bytes(), &hist)
	if len(hist.History) != 3 || hist.History[0].Event != "reactivated" {
		t.Errorf("history: %+v", hist.History)
	}
	var audits int
	e.admin.QueryRow(t.Context(), `SELECT count(*) FROM audit_log WHERE action LIKE 'COST_SHEET_%'`).Scan(&audits)
	if audits < 5 {
		t.Errorf("audit rows: %d", audits)
	}
}

// A sheet for a part of a product needs the part to exist in the catalogue; and the cost never
// reaches the customer's side.
func TestTargetSheetsFollowTheCatalogue(t *testing.T) {
	e := setup(t)
	a := e.login("a@exemplo.test")
	e.publish(a, 1)
	doc := e.catalog("GET", "", nil, a, 200).Draft
	doc.Document.ProductTypes = append(doc.Document.ProductTypes, bouquet())
	saved := e.catalog("PUT", "", map[string]any{"revision": doc.Revision, "document": doc.Document}, a, 200)

	f, _ := e.ingredient(a, flour)
	line := fmt.Sprintf(`"outputQty":"1","outputUnit":"un","lines":[{"ref":"ingredient","refId":"%s","qty":"50","unit":"g"}]`, f.ID)
	target := func(t string) string { return `{"kind":"target","target":` + t + `,` + line + `}` }
	e.sheet("POST", "", target(`{"productId":"buque","attrId":"flor","optionId":"rosa"}`), a, http.StatusCreated)
	e.sheet("POST", "", target(`{"productId":"buque","attrId":"flor","optionId":"rosa"}`), a, 400)  // uma ficha por componente
	e.sheet("POST", "", target(`{"productId":"buque","attrId":"flor","optionId":"lirio"}`), a, 400) // opção que não existe
	e.sheet("POST", "", target(`{"productId":"nada"}`), a, 400)                                     // produto que não existe
	e.sheet("POST", "", target(`{"productId":"buque","attrId":"flor","optionId":"rosa","column":"x"}`), a, 400)
	e.sheet("POST", "", target(`{"productId":"buque"}`), a, http.StatusCreated) // a base do produto

	var got struct {
		Products []struct {
			ID         string
			Base       *struct{ State string }
			Counts     map[string]int
			Attributes []struct {
				ID      string
				Options []struct {
					ID      string
					Columns []struct{ Sheet *struct{ State string } }
				}
			}
		}
		Orphans []any
	}
	w := e.do("GET", "/api/v1/shop/costs/targets", "", a)
	if w.Code != 200 {
		t.Fatalf("targets: %d %s", w.Code, w.Body)
	}
	json.Unmarshal(w.Body.Bytes(), &got)
	var seen bool
	for _, p := range got.Products {
		if p.ID != "buque" {
			continue
		}
		seen = true
		if p.Base == nil || p.Counts["total"] != 4 || p.Counts["complete"] != 1 || p.Counts["none"] != 3 {
			t.Errorf("buque: %+v counts %v", p.Base, p.Counts)
		}
	}
	if !seen || len(got.Orphans) != 0 {
		t.Errorf("targets: seen=%v orphans=%d", seen, len(got.Orphans))
	}

	// Nada de custo na vitrine do cliente.
	e.catalog("POST", "/publish", map[string]any{"revision": saved.Draft.Revision}, a, 200)
	pub := e.do("GET", "/api/v1/public/catalog", "", e.customerOf("a", ana))
	for _, leak := range []string{"cost_sheet", "unitCostMicro", "totalMicro", "manualCostCents"} {
		if strings.Contains(pub.Body.String(), leak) {
			t.Errorf("%q reached the customer", leak)
		}
	}
}
