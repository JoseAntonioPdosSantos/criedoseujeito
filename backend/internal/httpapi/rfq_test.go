package httpapi_test

import (
	"context"
	"encoding/json"
	"net/http"
	"net/url"
	"strings"
	"testing"
	"time"

	"criedoseujeito/api/internal/rfq"
)

type quoteList struct {
	Quotes []struct {
		ID, Status string
		Offers     []struct{ ID, Shop, Status string }
	}
}

// A request for a quote (decision 0071) from the draft to the shop's confirmation, and the party plan that follows it.
func TestQuoteFromRequestToConfirmation(t *testing.T) {
	t.Setenv("MC_FEATURE_DISCOVER", "on")
	t.Setenv("MC_FEATURE_RFQ", "on")
	t.Setenv("MC_FEATURE_EVENTS", "on")
	base := setup(t)
	owner, other := base.listable("a", "Centro"), base.listable("b", "Várzea")
	for _, c := range []*http.Cookie{owner, other} {
		base.discovery(c, "PUT", joins)
	}
	e := giftEnv{base, owner}
	p := e.person(ana, "ana@cliente.test")

	var found struct {
		Results []struct{ Produtos []struct{ Nome string } } `json:"resultados"`
	}
	if err := json.Unmarshal(e.do("GET", "/api/v1/public/discover?cidade=sao+lourenco&uf=pe", "", nil).Body.Bytes(), &found); err != nil || len(found.Results) == 0 {
		t.Fatalf("search: %v", err)
	}
	category := found.Results[0].Produtos[0].Nome
	day := time.Now().AddDate(0, 0, 10).Format("2006-01-02")
	body := func(description string) string {
		raw, _ := json.Marshal(map[string]any{"category": category, "description": description, "city": "São Lourenço", "uf": "pe", "day": day, "quantity": 2})
		return string(raw)
	}
	for _, bad := range []string{"me chama no zap", "minha filha tem alergia a leite"} {
		e.want("POST", "/quotes", body(bad), p.account, 422)
	}
	e.want("POST", "/quotes", body("Tema jardim"), p.link, 409)
	var made struct{ ID string }
	if err := json.Unmarshal([]byte(e.want("POST", "/quotes", body("Tema jardim"), p.account, 201)), &made); err != nil {
		t.Fatal(err)
	}

	page := func(c *http.Cookie, values url.Values, want int) string {
		t.Helper()
		method, raw := "GET", ""
		if values != nil {
			method, raw = "POST", values.Encode()
		}
		w := e.do(method, "/painel/orcamentos", raw, c, "Content-Type", "application/x-www-form-urlencoded")
		if w.Code != want {
			t.Fatalf("%s %v: %d %s, want %d", method, values, w.Code, w.Body, want)
		}
		return w.Body.String()
	}
	page(owner, url.Values{"action": {"join"}}, 303)
	page(other, url.Values{"action": {"join"}}, 303)
	if got := page(owner, nil, 200); strings.Contains(got, "Tema jardim") {
		t.Error("a draft is seen")
	}
	e.want("POST", "/quotes/"+made.ID+"/publish", "", p.account, 204)
	got := page(owner, nil, 200)
	if !strings.Contains(got, "Tema jardim") || strings.Contains(got, "cliente.test") || strings.Contains(got, ana[1:]) {
		t.Fatalf("the shop's view: %s", got)
	}
	offer := url.Values{"action": {"propose"}, "request": {made.ID}, "price": {"150,00"}, "fee": {"10"}, "description": {"Duas unidades, tema jardim."}}
	page(owner, offer, 303)
	page(owner, offer, 409) // one per shop
	offer.Set("price", "200")
	page(other, offer, 303)

	list := func() (q quoteList) {
		if err := json.Unmarshal([]byte(e.want("GET", "/quotes", "", p.account, 200)), &q); err != nil {
			t.Fatal(err)
		}
		return q
	}
	q := list()
	if len(q.Quotes) != 1 || len(q.Quotes[0].Offers) != 2 {
		t.Fatalf("offers: %+v", q)
	}
	chosen := q.Quotes[0].Offers[0].ID
	accept := func(share string, want int) {
		e.want("POST", "/quotes/"+made.ID+"/accept", `{"offer":"`+chosen+`","shareContact":`+share+`}`, p.account, want)
	}
	accept("false", 409)
	accept("true", 204)
	accept("true", 409)
	if got := page(owner, nil, 200); !strings.Contains(got, ana[1:]) {
		t.Error("the chosen shop has no contact")
	}
	if got := page(other, nil, 200); strings.Contains(got, ana[1:]) || !strings.Contains(got, "Não escolhida") {
		t.Errorf("the other shop: %s", got)
	}
	var orders int
	if err := e.admin.QueryRow(context.Background(), `SELECT count(*) FROM customer_order`).Scan(&orders); err != nil || orders != 0 {
		t.Errorf("an order was made: %d %v", orders, err)
	}

	// The plan shows what the quote proves, and nothing more.
	raw, _ := json.Marshal(map[string]any{"name": "Aniversário", "city": "São Lourenço", "uf": "PE", "day": day,
		"items": []map[string]string{{"category": category, "quoteId": made.ID}, {"category": "decoração"}}})
	var saved struct{ ID string }
	if err := json.Unmarshal([]byte(e.want("PUT", "/parties", string(raw), p.account, 200)), &saved); err != nil {
		t.Fatal(err)
	}
	show := func() (v struct {
		Items  []struct{ State string }
		Totals struct {
			ConfirmedCents, PendingCents int64
			Unknown                      int
		}
	}) {
		if err := json.Unmarshal([]byte(e.want("GET", "/parties/"+saved.ID, "", p.account, 200)), &v); err != nil {
			t.Fatal(err)
		}
		return v
	}
	if v := show(); v.Items[0].State != "AGUARDANDO" || v.Items[1].State != "SEM_FORNECEDOR" || v.Totals.PendingCents != 15000 || v.Totals.Unknown != 1 {
		t.Errorf("plan: %+v", v)
	}
	page(owner, url.Values{"action": {"confirm"}, "request": {made.ID}}, 303)
	if v := show(); v.Items[0].State != "CONFIRMADO" || v.Totals.ConfirmedCents != 15000 {
		t.Errorf("confirmed: %+v", v)
	}
	// Another person reaches none of it.
	stranger := e.person(bia, "bia@cliente.test")
	e.want("GET", "/parties/"+saved.ID, "", stranger.account, 404)
	e.want("DELETE", "/quotes/"+made.ID, "", stranger.account, 404)
	if err := rfq.Sweep(context.Background(), e.pool, time.Now().AddDate(0, 3, 0)); err != nil {
		t.Fatal(err)
	}
	if got := page(owner, nil, 200); strings.Contains(got, ana[1:]) {
		t.Error("the contact stayed")
	}
}

func TestQuoteAndPartyToolsKeepNothing(t *testing.T) {
	t.Setenv("MC_FEATURE_DISCOVER", "on")
	t.Setenv("MC_FEATURE_RFQ", "on")
	t.Setenv("MC_FEATURE_EVENTS", "on")
	e := commerceSetup(t)
	day := time.Now().AddDate(0, 0, 10).Format("2006-01-02")
	args := map[string]any{"categoria": "Bolo", "descricao": "Tema jardim", "cidade": "São Lourenço", "uf": "PE", "data": day, "quantidade": 1}
	if a := e.buy("commerce_solicitar_orcamento", args); a.Status != "ok" || !strings.Contains(a.raw, "/conta#orcamentos/") {
		t.Errorf("preview: %s", a.raw)
	}
	args["descricao"] = "ligue 81999990000"
	if a := e.buy("commerce_solicitar_orcamento", args); a.code() != "INVALID_ARGUMENT" {
		t.Errorf("contact: %s", a.raw)
	}
	if a := e.buy("events_planejar", map[string]any{"cidade": "São Lourenço", "uf": "PE", "data": day, "itens": []string{"bolo", "balões"}}); a.Status != "ok" || !strings.Contains(a.raw, "sem_opcao") {
		t.Errorf("plan: %s", a.raw)
	}
	var n int
	if err := e.admin.QueryRow(context.Background(), `SELECT count(*) FROM rfq_request`).Scan(&n); err != nil || n != 0 {
		t.Errorf("kept: %d %v", n, err)
	}
}

// The owner's assistant reads the requests without who asked and sends a proposal only after the approval.
func TestMCPProposalNeedsApproval(t *testing.T) {
	t.Setenv("MC_FEATURE_DISCOVER", "on")
	t.Setenv("MC_FEATURE_RFQ", "on")
	t.Setenv("MC_FEATURE_MCP_WRITE", "on")
	t.Setenv("MC_FEATURE_MCP_ALERTS", "")
	base := mcpSetup(t)
	owner := base.listable("a", "Centro")
	base.discovery(owner, "PUT", joins)
	e := giftEnv{base, owner}
	p := e.person(ana, "ana@cliente.test")
	if w := e.do("POST", "/painel/orcamentos", "action=join", owner, "Content-Type", "application/x-www-form-urlencoded"); w.Code != 303 {
		t.Fatalf("join: %d %s", w.Code, w.Body)
	}
	var found struct {
		Results []struct{ Produtos []struct{ Nome string } } `json:"resultados"`
	}
	if err := json.Unmarshal(e.do("GET", "/api/v1/public/discover?cidade=sao+lourenco&uf=pe", "", nil).Body.Bytes(), &found); err != nil || len(found.Results) == 0 {
		t.Fatalf("search: %v", err)
	}
	raw, _ := json.Marshal(map[string]any{"category": found.Results[0].Produtos[0].Nome, "description": "Tema jardim", "city": "São Lourenço", "uf": "PE",
		"day": time.Now().AddDate(0, 0, 10).Format("2006-01-02"), "quantity": 1})
	var made struct{ ID string }
	if err := json.Unmarshal([]byte(e.want("POST", "/quotes", string(raw), p.account, 201)), &made); err != nil {
		t.Fatal(err)
	}
	e.want("POST", "/quotes/"+made.ID+"/publish", "", p.account, 204)

	token := e.linkAssistant("a@exemplo.test", "a", "rfq:read rfq:write").Access
	if a := e.call(token, "rfq_listar_oportunidades", map[string]any{}); a.Status != "ok" || !strings.Contains(a.raw, made.ID) || strings.Contains(a.raw, ana[1:]) {
		t.Fatalf("list: %s", a.raw)
	}
	id := e.prepared(token, "rfq_preparar_proposta", map[string]any{"pedido": made.ID, "valor_centavos": 9000, "descricao": "Uma unidade."})
	offers := func() (n int) {
		if err := e.admin.QueryRow(context.Background(), `SELECT count(*) FROM rfq_offer`).Scan(&n); err != nil {
			t.Fatal(err)
		}
		return n
	}
	if offers() != 0 {
		t.Error("sent before the approval")
	}
	if got := e.approve(e.login("a@exemplo.test"), "a", id, "allow", password); got != 303 {
		t.Fatalf("approve: %d", got)
	}
	if a := e.call(token, "business_executar_acao", map[string]any{"acao": id, "chave": "chave-proposta-1"}); a.Status != "ok" || offers() != 1 {
		t.Fatalf("run: %s", a.raw)
	}
}
