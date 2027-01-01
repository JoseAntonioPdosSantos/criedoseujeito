package httpapi_test

import (
	"context"
	"encoding/json"
	"net/http"
	"slices"
	"strconv"
	"strings"
	"testing"

	selling "criedoseujeito/api/internal/commerce"
)

// buy calls a public tool.
func (e *env) buy(tool string, args map[string]any) answer {
	e.t.Helper()
	body, err := json.Marshal(map[string]any{"jsonrpc": "2.0", "id": 1, "method": "tools/call", "params": map[string]any{"name": tool, "arguments": args}})
	if err != nil {
		e.t.Fatal(err)
	}
	w := e.do("POST", "/mcp/commerce", string(body), nil, "Accept", "application/json, text/event-stream", "Mcp-Protocol-Version", "2025-11-25")
	var out struct {
		Result struct {
			Content json.RawMessage `json:"structuredContent"`
		}
	}
	var a answer
	if w.Code != http.StatusOK || json.Unmarshal(w.Body.Bytes(), &out) != nil || json.Unmarshal(out.Result.Content, &a) != nil || a.Status == "" {
		e.t.Fatalf("%s %v: %d %s", tool, args, w.Code, w.Body)
	}
	a.raw = w.Body.String()
	return a
}

func commerceSetup(t *testing.T) *env {
	t.Helper()
	t.Setenv("MC_FEATURE_DISCOVER", "on")
	t.Setenv("MC_FEATURE_COMMERCE", "on")
	t.Setenv("MC_PUBLIC_URL", mcpOrigin)
	return setup(t)
}

func TestCommerceIsOffByDefault(t *testing.T) {
	for _, on := range [][2]string{{"", ""}, {"", "on"}, {"on", ""}} {
		t.Setenv("MC_FEATURE_DISCOVER", on[0])
		t.Setenv("MC_FEATURE_COMMERCE", on[1])
		t.Setenv("MC_PUBLIC_URL", mcpOrigin)
		e := setup(t)
		for _, r := range [][2]string{{"POST", "/mcp/commerce"}, {"GET", "/encontre/cotacao/x.y"}, {"GET", "/encontre/cotacao.js"}} {
			if w := e.do(r[0], r[1], "", nil); w.Code != http.StatusNotFound {
				t.Errorf("%v %s: %d", on, r[1], w.Code)
			}
		}
	}
}

// The answers of one size and the rest of the cake, as the tools take them.
func cakeItem(t *testing.T) map[string]any {
	t.Helper()
	_, extras := cakeParts(oneTier)
	var lines []struct {
		ProductID string `json:"productId"`
		Config    struct {
			Quantity, Tiers int
			Answers         []struct {
				Attr    string
				Tier    int
				Options []map[string]any
			}
		}
	}
	if err := json.Unmarshal([]byte(extras), &lines); err != nil || len(lines) != 1 {
		t.Fatalf("cake: %v %s", err, extras)
	}
	choices := []map[string]any{}
	for _, a := range lines[0].Config.Answers {
		choices = append(choices, map[string]any{"atributo": a.Attr, "andar": a.Tier, "opcoes": a.Options})
	}
	return map[string]any{"produto": lines[0].ProductID, "quantidade": 1, "andares": lines[0].Config.Tiers, "escolhas": choices}
}

func TestCommerceSearchSimulateAndQuote(t *testing.T) {
	e := commerceSetup(t)
	a := e.listable("a", "Centro")
	e.listable("b", "Várzea") // never opts in
	e.discovery(a, "PUT", joins)

	found := e.buy("commerce_buscar_lojas", map[string]any{"cidade": "São Lourenço"})
	results, _ := found.Data["resultados"].([]any)
	if found.code() != "ok" || len(results) != 1 {
		t.Fatalf("search: %s", found.raw)
	}
	shop := results[0].(map[string]any)["loja"].(map[string]any)["loja"].(string)
	// The same ranking and the same shops as the page.
	if web := e.find("cidade=S%C3%A3o+Louren%C3%A7o"); len(web.Results) != 1 || web.Results[0].Shop.ID != shop {
		t.Errorf("channels differ: %s %s", web.raw, found.raw)
	}
	item := cakeItem(t)
	day := e.days(e.customerOf("a", ana), cakeQuery(oneTier)).Days[0]
	request := func(extra map[string]any) map[string]any {
		out := map[string]any{"loja": shop, "itens": []any{item}}
		for k, v := range extra {
			out[k] = v
		}
		return out
	}
	simulated := e.buy("commerce_simular_pedido", request(map[string]any{"data": day}))
	sim, _ := simulated.Data["simulacao"].(map[string]any)
	if simulated.code() != "ok" || sim["completo"] != true || sim["data_disponivel"] != true || sim["total_estimado_centavos"].(float64) <= 0 {
		t.Fatalf("simulate: %s", simulated.raw)
	}
	for tool, args := range map[string]map[string]any{
		"commerce_validar_configuracao":          request(nil),
		"commerce_consultar_disponibilidade":     request(map[string]any{"data": day}),
		"commerce_combinar_produtos_entre_lojas": {"pedidos": []any{request(nil), request(map[string]any{"data": day})}},
		"commerce_buscar_por_orcamento":          {"cidade": "São Lourenço", "orcamento_centavos": 100000},
	} {
		if x := e.buy(tool, args); x.code() != "ok" || strings.Contains(x.raw, e.ids["a"]) {
			t.Errorf("%s: %s", tool, x.raw)
		}
	}
	options := e.buy("commerce_obter_opcoes_personalizacao", map[string]any{"loja": shop, "produto": item["produto"]})
	products := e.buy("commerce_ver_produtos", map[string]any{"loja": shop})
	compared := e.buy("commerce_comparar_produtos", map[string]any{"data": day, "produtos": []any{
		map[string]any{"loja": shop, "produto": item["produto"]}, map[string]any{"loja": shop, "produto": "nao-existe"}}})
	seen := e.buy("commerce_ver_loja", map[string]any{"loja": shop})
	gifted := e.buy("commerce_montar_presente", map[string]any{"cidade": "São Lourenço", "orcamento_centavos": 100000, "itens": []any{"bolo"}})
	intent := e.buy("commerce_buscar_por_intencao", map[string]any{"cidade": "São Lourenço", "palavras": []any{"bolo", "xyz"}})
	for _, x := range []answer{options, products, compared, seen, gifted, intent, simulated, found} {
		if x.code() != "ok" {
			t.Errorf("tool: %s", x.raw)
		}
		for _, secret := range []string{e.ids["a"], "@exemplo.test", "allergensReviewedBy", "custo"} {
			if strings.Contains(x.raw, secret) {
				t.Errorf("a public answer tells %q: %s", secret, x.raw)
			}
		}
	}
	for _, bad := range []answer{
		e.buy("commerce_ver_loja", map[string]any{"loja": "lj_AAAAAAAAAAAAAAAAAAAAAAAAAA"}),
		e.buy("commerce_ver_loja", map[string]any{"loja": shop, "tenant_id": e.ids["b"]}),
		e.buy("commerce_simular_pedido", map[string]any{"loja": shop, "itens": []any{map[string]any{"produto": "nao-existe"}}}),
		e.buy("commerce_simular_pedido", request(map[string]any{"entrega": true})),
	} {
		if bad.code() == "ok" {
			t.Errorf("accepted: %s", bad.raw)
		}
	}

	// A link: no order, no hold of the date, the same address for the same key.
	link := request(map[string]any{"data": day, "chave": "pedido-0001"})
	first := e.buy("commerce_gerar_link_de_confirmacao", link)
	url, _ := first.Data["endereco"].(string)
	if first.code() != "ok" || !strings.HasPrefix(url, mcpOrigin+"/encontre/cotacao/"+shop+".") {
		t.Fatalf("link: %s", first.raw)
	}
	if again := e.buy("commerce_gerar_link_de_confirmacao", link); again.Data["endereco"] != url {
		t.Errorf("repeated: %s", again.raw)
	}
	other := request(map[string]any{"data": day, "chave": "pedido-0001", "entrega": false, "regiao": "x"})
	if x := e.buy("commerce_gerar_link_de_confirmacao", other); x.code() == "ok" {
		t.Errorf("one key, two requests: %s", x.raw)
	}
	count := func(sql string) (n int) {
		if err := e.admin.QueryRow(context.Background(), sql).Scan(&n); err != nil {
			t.Fatal(err)
		}
		return n
	}
	if quotes, orders := count(`SELECT count(*) FROM commerce_quote`), count(`SELECT count(*) FROM customer_order`); quotes != 1 || orders != 0 {
		t.Errorf("quotes %d, orders %d", quotes, orders)
	}

	path := strings.TrimPrefix(url, mcpOrigin)
	page := e.do("GET", path, "", nil)
	if page.Code != 200 || !strings.Contains(page.Body.String(), "Continuar na loja") || strings.Contains(page.Body.String(), "Algo mudou") {
		t.Fatalf("review: %d %s", page.Code, page.Body)
	}
	cookies := page.Result().Cookies()
	if w := e.do("GET", path+"x", "", nil); w.Code != http.StatusNotFound {
		t.Errorf("a made up link: %d", w.Code)
	}

	// The order made afterwards in the shop is counted as coming from the quote, without changing it.
	customer := e.customerOf("a", ana)
	total, ceiling := e.price(customer)
	body := orderBody(day, total, "")
	body = strings.Replace(body, `"ceilingCents":`+strconv.FormatInt(total*11/10, 10), `"ceilingCents":`+strconv.FormatInt(ceiling, 10), 1)
	w := e.do("POST", "/api/v1/public/orders", body, customer, "Idempotency-Key", key1, "Cookie", cookies[0].Name+"="+cookies[0].Value+"; "+customer.Name+"="+customer.Value)
	if w.Code != http.StatusCreated {
		t.Fatalf("order: %d %s", w.Code, w.Body)
	}
	if got := count(`SELECT count(*) FROM commerce_quote WHERE status = 'CONFIRMED' AND order_id IS NOT NULL`); got != 1 {
		t.Errorf("attributed: %d", got)
	}

	// A change of price asks to look again; expiry and leaving the search end the link.
	e.exec(`UPDATE commerce_quote SET total_cents = total_cents + 1`)
	if w := e.do("GET", path, "", nil); !strings.Contains(w.Body.String(), "Algo mudou") {
		t.Errorf("changed value not said: %d", w.Code)
	}
	e.exec(`UPDATE commerce_quote SET expires_at = now() - interval '1 second'`)
	if w := e.do("GET", path, "", nil); w.Code != http.StatusNotFound {
		t.Errorf("expired: %d", w.Code)
	}
	e.exec(`UPDATE commerce_quote SET expires_at = now() + interval '10 minutes'`)
	e.exec(`UPDATE discovery_profile SET opted_in = false`)
	if w := e.do("GET", path, "", nil); w.Code != http.StatusNotFound {
		t.Errorf("after leaving the search: %d", w.Code)
	}
	if x := e.buy("commerce_ver_loja", map[string]any{"loja": shop}); x.code() != "DATA_UNAVAILABLE" {
		t.Errorf("after leaving: %s", x.raw)
	}
	e.exec(`INSERT INTO mcp_block (kind, value) VALUES ('ALL', '')`)
	if w := e.do("POST", "/mcp/commerce", "{}", nil); w.Code != http.StatusServiceUnavailable {
		t.Errorf("blocked: %d", w.Code)
	}
}

func TestCommerceToolsDoNotFollowOrders(t *testing.T) {
	names := []string{}
	for _, tool := range selling.Tools() {
		names = append(names, tool.Name)
	}
	if len(names) != 13 || slices.Contains(names, "commerce_acompanhar_pedido") {
		t.Errorf("%d tools: %v", len(names), names)
	}
}
