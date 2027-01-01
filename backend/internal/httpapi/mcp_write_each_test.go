package httpapi_test

import (
	"context"
	"strconv"
	"strings"
	"testing"
)

// Each remaining change is prepared, approved and made, and does what its preview said and nothing else.
func TestMCPEachChange(t *testing.T) {
	t.Setenv("MC_FEATURE_MCP_WRITE", "on")
	e := mcpSetup(t)
	cookie := e.login("a@exemplo.test")
	e.publish(cookie, 6)
	customer := e.customerOf("a", ana)
	day := e.days(customer, cakeQuery(oneTier)).Days[0]
	total, ceiling := e.price(customer)
	body := strings.Replace(orderBody(day, total, ""), `"ceilingCents":`+strconv.FormatInt(total*11/10, 10), `"ceilingCents":`+strconv.FormatInt(ceiling, 10), 1)
	code, order := e.submit(customer, key1, body)
	if code != 201 {
		t.Fatalf("order: %d", code)
	}
	e.exec(`UPDATE customer_order SET status = 'CONFIRMADO' WHERE protocol = $1`, order.Protocol)
	e.exec(`INSERT INTO ready_item (tenant_id, name, price_cents) VALUES ($1, 'Brownie', 900)`, e.ids["a"])
	var review string
	if err := e.admin.QueryRow(context.Background(), `INSERT INTO review (tenant_id, scope, origin, rating, comment, status, display_name, channel)
		VALUES ($1, 'SHOP', 'EXTERNAL', 5, 'Ótimo', 'PUBLISHED', 'Cliente', 'OUTRO') RETURNING id::text`, e.ids["a"]).Scan(&review); err != nil {
		t.Fatal(err)
	}
	owner := e.linkAssistant("a@exemplo.test", "a", "schedule:write ready:write reviews:write pricing:write catalog:write orders:cancel")
	n := 0
	change := func(tool string, args map[string]any) answer {
		t.Helper()
		n++
		id := e.prepared(owner.Access, tool, args)
		if got := e.approve(cookie, "a", id, "allow", password); got != 303 {
			t.Fatalf("%s approve: %d", tool, got)
		}
		a := e.call(owner.Access, "business_executar_acao", map[string]any{"acao": id, "chave": "chave-muda-" + strconv.Itoa(n)})
		if a.code() != "ok" {
			t.Fatalf("%s: %s", tool, a.raw)
		}
		return a
	}
	is := func(what, sql string, args ...any) {
		t.Helper()
		var ok bool
		if err := e.admin.QueryRow(context.Background(), sql, args...).Scan(&ok); err != nil || !ok {
			t.Errorf("%s: %v %v", what, ok, err)
		}
	}
	change("business_atualizar_pronta_entrega", map[string]any{"item": "brownie", "quantidade_a_somar": 4, "preco_centavos": 1000})
	is("ready", `SELECT i.price_cents = 1000 AND s.quantity = 4 FROM ready_item i JOIN ready_stock s ON s.item_id = i.id WHERE i.tenant_id::text = $1`, e.ids["a"])
	change("business_responder_avaliacao", map[string]any{"avaliacao": review, "resposta": "Obrigada!"})
	is("reply", `SELECT reply = 'Obrigada!' FROM review WHERE id::text = $1`, review)

	// A new consent replaces the one before: the menu is read and changed by the same one.
	reader := e.linkAssistant("a@exemplo.test", "a", "catalog:read pricing:write catalog:write schedule:write ready:write reviews:write orders:cancel")
	listed := e.call(reader.Access, "business_cardapio", map[string]any{})
	products, _ := listed.Data["produtos"].([]any)
	if len(products) == 0 {
		t.Fatalf("menu: %s", listed.raw)
	}
	owner = reader
	product := products[0].(map[string]any)["id"].(string)
	published := `SELECT document::text FROM catalog WHERE tenant_id::text = $1 AND status = 'PUBLISHED'`
	var before string
	if err := e.admin.QueryRow(context.Background(), published, e.ids["a"]).Scan(&before); err != nil {
		t.Fatal(err)
	}
	change("business_atualizar_preco", map[string]any{"produto": product, "preco_por_kg_centavos": 9900})
	change("business_atualizar_cardapio", map[string]any{"produto": product, "descricao": "Feito no dia"})
	is("draft", `SELECT document::text LIKE '%9900%' AND document::text LIKE '%Feito no dia%' FROM catalog WHERE tenant_id::text = $1 AND status = 'DRAFT'`, e.ids["a"])
	var after string
	if err := e.admin.QueryRow(context.Background(), published, e.ids["a"]).Scan(&after); err != nil || after != before {
		t.Errorf("the published menu changed: %v", err)
	}
	change("business_cancelar_pedido", map[string]any{"pedido": order.Protocol, "motivo": "Forno quebrado"})
	is("cancel", `SELECT status = 'CANCELADO' FROM customer_order WHERE protocol = $1`, order.Protocol)
}
