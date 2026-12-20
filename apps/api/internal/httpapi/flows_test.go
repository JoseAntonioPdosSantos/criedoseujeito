package httpapi_test

import (
	"context"
	"encoding/json"
	"fmt"
	"io"
	"log/slog"
	"net/http"
	"strings"
	"testing"
	"time"

	"criedoseujeito/api/internal/chat"
	"criedoseujeito/api/internal/retention"
	"criedoseujeito/api/internal/whatsapp"
)

type flowView struct {
	ID, Name    string
	Enabled     bool
	Connections json.RawMessage
	Menu        chat.Menu
}

func (e *env) flow(c *http.Cookie, method, path, body string, want int) flowView {
	e.t.Helper()
	w := e.do(method, "/api/v1/shop/flows"+path, body, c)
	if w.Code != want {
		e.t.Fatalf("%s flows%s %s: %d %s", method, path, body, w.Code, w.Body)
	}
	var v flowView
	_ = json.Unmarshal(w.Body.Bytes(), &v)
	return v
}

// makeFlow copies the default flow, then gives the copy its own trigger and greeting.
func (e *env) makeFlow(c *http.Cookie, name, trigger, greeting string) flowView {
	e.t.Helper()
	f := e.flow(c, "POST", "", `{"name":"`+name+`","copyFrom":"default"}`, http.StatusCreated)
	f.Menu.Triggers = []string{trigger}
	f.Menu.Nodes[0].Text = greeting
	body, _ := json.Marshal(map[string]any{"name": name, "enabled": true, "menu": f.Menu})
	return e.flow(c, "PUT", "/"+f.ID, string(body), http.StatusOK)
}

// connect pairs (in the database) a connection of a shop, as the manager does once a number is linked.
func (e *env) connect(shop, phone string) string {
	e.t.Helper()
	var id string
	if err := e.admin.QueryRow(context.Background(), `INSERT INTO chat_device (tenant_id, jid, phone, label) VALUES ($1, $2, $3, $4) RETURNING id::text`,
		e.ids[shop], phone+"@s.whatsapp.net", phone, "Conexão "+phone[len(phone)-4:]).Scan(&id); err != nil {
		e.t.Fatal(err)
	}
	return id
}

func (e *env) sayOn(shop, connection, phone, text string, fromShop bool) []string {
	e.t.Helper()
	out, err := e.bot.Handle(context.Background(), e.ids[shop], chat.Incoming{Phone: phone, Name: "Ana", Text: text, FromShop: fromShop, ConnectionID: connection})
	if err != nil {
		e.t.Fatal(err)
	}
	return out
}

func (e *env) useFlow(c *http.Cookie, connection string, flowID *string, want int) {
	e.t.Helper()
	body := `{"flowId":null}`
	if flowID != nil {
		body = `{"flowId":"` + *flowID + `"}`
	}
	if w := e.do("PUT", "/api/v1/shop/whatsapp/connections/"+connection+"/flow", body, c); w.Code != want {
		e.t.Fatalf("assign %s: %d %s", body, w.Code, w.Body)
	}
}

func count(e *env, sql string, args ...any) int {
	e.t.Helper()
	var n int
	if err := e.admin.QueryRow(context.Background(), sql, args...).Scan(&n); err != nil {
		e.t.Fatal(err)
	}
	return n
}

func TestFlowsAreManagedByTheOwnerAndReadByTheDesk(t *testing.T) {
	e := setup(t)
	owner, desk := e.login("a@exemplo.test"), e.login("atendente@exemplo.test")
	f := e.makeFlow(owner, "Vendas", "vendas", "Bem-vindo às vendas")

	// The attendant reads, like the default menu, and changes nothing.
	for _, p := range []string{"", "/" + f.ID} {
		if w := e.do("GET", "/api/v1/shop/flows"+p, "", desk); w.Code != http.StatusOK {
			t.Errorf("attendant reads flows%s: %d", p, w.Code)
		}
	}
	conn := e.connect("a", "+5581911110001")
	for _, c := range [][3]string{
		{"POST", "/api/v1/shop/flows", `{"name":"X","copyFrom":"default"}`},
		{"PUT", "/api/v1/shop/flows/" + f.ID, `{"name":"X","enabled":true,"menu":{}}`},
		{"DELETE", "/api/v1/shop/flows/" + f.ID, ``},
		{"PUT", "/api/v1/shop/whatsapp/connections/" + conn + "/flow", `{"flowId":null}`},
	} {
		if w := e.do(c[0], c[1], c[2], desk); w.Code != http.StatusForbidden {
			t.Errorf("attendant %s %s: %d", c[0], c[1], w.Code)
		}
		if w := e.do(c[0], c[1], c[2], nil); w.Code != http.StatusUnauthorized {
			t.Errorf("visitor %s %s: %d", c[0], c[1], w.Code)
		}
	}
	if count(e, `SELECT count(*) FROM chat_flow WHERE tenant_id = $1`, e.ids["a"]) != 1 {
		t.Error("a refused call changed the flows")
	}
}

func TestFlowsLifecycle(t *testing.T) {
	e := setup(t)
	owner := e.login("a@exemplo.test")

	// Nothing is installed: a shop starts with only its default flow.
	var list struct {
		Default struct {
			Enabled     bool
			Connections int
		}
		Flows []flowView
		Max   int
	}
	w := e.do("GET", "/api/v1/shop/flows", "", owner)
	if w.Code != 200 || json.Unmarshal(w.Body.Bytes(), &list) != nil || len(list.Flows) != 0 || !list.Default.Enabled || list.Max != chat.MaxFlows {
		t.Fatalf("new shop: %d %s", w.Code, w.Body)
	}

	// A flow is made from an explicit copy, never a reference.
	e.flow(owner, "POST", "", `{"name":"Sem origem"}`, 400)
	e.flow(owner, "POST", "", `{"name":"   ","copyFrom":"default"}`, 400)
	e.flow(owner, "POST", "", `{"name":"`+strings.Repeat("x", 61)+`","copyFrom":"default"}`, 400)
	e.flow(owner, "POST", "", `{"name":"Outro","copyFrom":"nao-existe"}`, 404)
	a := e.flow(owner, "POST", "", `{"name":"  Vendas  ","copyFrom":"default"}`, http.StatusCreated)
	if a.Name != "Vendas" || !a.Enabled || len(a.Menu.Nodes) == 0 {
		t.Fatalf("copy: %+v", a)
	}
	e.flow(owner, "POST", "", `{"name":"vendas","copyFrom":"default"}`, http.StatusConflict) // names differ by more than case
	b := e.flow(owner, "POST", "", `{"name":"Pós-venda","copyFrom":"`+a.ID+`","enabled":false}`, http.StatusCreated)
	if b.Enabled || b.Menu.Nodes[0].Text != a.Menu.Nodes[0].Text {
		t.Fatalf("copy of a flow: %+v", b)
	}

	// Editing one changes neither the other nor the default.
	defaultBefore := e.do("GET", "/api/v1/shop/menu", "", owner).Body.String()
	a.Menu.Nodes[0].Text = "Só das vendas"
	body, _ := json.Marshal(map[string]any{"name": "Vendas", "enabled": true, "menu": a.Menu})
	e.flow(owner, "PUT", "/"+a.ID, string(body), 200)
	if got := e.flow(owner, "GET", "/"+b.ID, "", 200); got.Menu.Nodes[0].Text == "Só das vendas" {
		t.Error("editing a flow changed its copy")
	}
	if e.do("GET", "/api/v1/shop/menu", "", owner).Body.String() != defaultBefore {
		t.Error("editing a flow changed the default menu")
	}
	// The same checks as the default menu, and the name stays unique.
	bad, _ := json.Marshal(map[string]any{"name": "Vendas", "enabled": true, "menu": chat.Menu{PauseHours: 200}})
	e.flow(owner, "PUT", "/"+a.ID, string(bad), 400)
	rename, _ := json.Marshal(map[string]any{"name": "PÓS-VENDA", "enabled": true, "menu": a.Menu})
	e.flow(owner, "PUT", "/"+a.ID, string(rename), http.StatusConflict)
	e.flow(owner, "PUT", "/"+a.ID, `{"name":"Vendas","menu":{}}`, 400)

	w = e.do("GET", "/api/v1/shop/flows", "", owner)
	_ = json.Unmarshal(w.Body.Bytes(), &list)
	if len(list.Flows) != 2 {
		t.Fatalf("list: %s", w.Body)
	}
	e.flow(owner, "DELETE", "/"+b.ID, "", http.StatusNoContent)
	e.flow(owner, "GET", "/"+b.ID, "", 404)
	e.flow(owner, "DELETE", "/"+b.ID, "", 404)

	// The safety bound is documented and holds.
	for i := 2; i <= chat.MaxFlows; i++ {
		e.flow(owner, "POST", "", fmt.Sprintf(`{"name":"Fluxo %d","copyFrom":"default"}`, i), http.StatusCreated)
	}
	e.flow(owner, "POST", "", `{"name":"Demais","copyFrom":"default"}`, http.StatusConflict)

	for _, action := range []string{"FLOW_CREATED", "FLOW_UPDATED", "FLOW_DELETED"} {
		if count(e, `SELECT count(*) FROM audit_log WHERE tenant_id = $1 AND action = $2`, e.ids["a"], action) == 0 {
			t.Errorf("%s was not audited", action)
		}
	}
}

func TestFlowsNeverCrossShops(t *testing.T) {
	e := setup(t)
	a, b := e.login("a@exemplo.test"), e.login("b@exemplo.test")
	fa := e.makeFlow(a, "Vendas", "vendas", "A")
	fb := e.makeFlow(b, "Vendas", "vendas", "B") // the same name in another shop is fine
	ca, cb := e.connect("a", "+5581911110001"), e.connect("b", "+5581922220001")

	body, _ := json.Marshal(map[string]any{"name": "Roubo", "enabled": true, "menu": fb.Menu})
	e.flow(a, "GET", "/"+fb.ID, "", 404)
	e.flow(a, "PUT", "/"+fb.ID, string(body), 404)
	e.flow(a, "DELETE", "/"+fb.ID, "", 404)
	e.flow(a, "POST", "", `{"name":"Cópia","copyFrom":"`+fb.ID+`"}`, 404)
	e.useFlow(a, ca, &fb.ID, 404) // another shop's flow
	e.useFlow(a, cb, &fa.ID, 404) // another shop's connection
	e.useFlow(a, cb, nil, 404)
	if count(e, `SELECT count(*) FROM chat_device WHERE flow_id IS NOT NULL`) != 0 {
		t.Error("a cross-shop assignment was recorded")
	}
	// The database itself refuses a flow of another shop on a connection.
	if _, err := e.admin.Exec(context.Background(), `UPDATE chat_device SET flow_id = $1 WHERE id::text = $2`, fb.ID, ca); err == nil {
		t.Error("the database accepted another shop's flow on a connection")
	}
	// A message on a connection of shop B, handled for shop A, answers nothing.
	if out := e.sayOn("a", cb, ana, "Oi", false); len(out) != 0 {
		t.Errorf("another shop's connection was answered: %q", out)
	}
	// B's own flow is untouched.
	if got := e.flow(b, "GET", "/"+fb.ID, "", 200); got.Menu.Nodes[0].Text != "B" {
		t.Errorf("shop B's flow changed: %+v", got)
	}
}

func TestEachConnectionAnswersWithItsOwnFlow(t *testing.T) {
	e := setup(t)
	owner := e.login("a@exemplo.test")
	sales := e.makeFlow(owner, "Vendas", "vendas", "Bem-vindo às vendas")
	after := e.makeFlow(owner, "Pós-venda", "ajuda", "Bem-vindo ao pós-venda")
	c1, c2, c3 := e.connect("a", "+5581911110001"), e.connect("a", "+5581911110002"), e.connect("a", "+5581911110003")
	e.useFlow(owner, c1, &sales.ID, 200)
	e.useFlow(owner, c3, &after.ID, 200) // c2 stays on the default flow

	has := func(out []string, text string) bool { return len(out) == 1 && strings.Contains(out[0], text) }
	// The same customer, three numbers, three different greetings; the others' words mean nothing.
	if out := e.sayOn("a", c1, ana, "vendas", false); !has(out, "Bem-vindo às vendas") {
		t.Fatalf("c1 = %q", out)
	}
	if out := e.sayOn("a", c3, ana, "ajuda", false); !has(out, "Bem-vindo ao pós-venda") {
		t.Fatalf("c3 = %q", out)
	}
	if out := e.sayOn("a", c2, ana, "Oi", false); !has(out, "*1* - Montar meu bolo") {
		t.Fatalf("c2 = %q", out)
	}
	for _, miss := range [][2]string{{c1, "Oi"}, {c1, "ajuda"}, {c3, "vendas"}, {c2, "vendas"}} {
		if out := e.sayOn("a", miss[0], ana, miss[1], false); len(out) != 0 {
			t.Errorf("%q on %s answered %q", miss[1], miss[0][:4], out)
		}
	}

	// A pause is of one connection: the shop typing on c1 silences c1 only.
	e.sayOn("a", c1, ana, "", true)
	if out := e.sayOn("a", c1, ana, "vendas", false); len(out) != 0 {
		t.Errorf("a paused connection answered %q", out)
	}
	if out := e.sayOn("a", c3, ana, "ajuda", false); !has(out, "pós-venda") {
		t.Errorf("another connection was paused too: %q", out)
	}
	if out := e.sayOn("a", c2, ana, "Oi", false); !has(out, "Montar meu bolo") {
		t.Errorf("the default flow was paused by a custom one: %q", out)
	}
	if count(e, `SELECT count(*) FROM chat_flow_contact WHERE phone = $1`, ana) != 2 || count(e, `SELECT count(*) FROM chat_contact WHERE phone = $1`, ana) != 1 {
		t.Error("each connection should keep its own state, and the default its own")
	}

	// A flow that is off is silent; it does not fall back to the default flow.
	off, _ := json.Marshal(map[string]any{"name": "Pós-venda", "enabled": false, "menu": after.Menu})
	e.flow(owner, "PUT", "/"+after.ID, string(off), 200)
	for _, text := range []string{"ajuda", "Oi"} {
		if out := e.sayOn("a", c3, ana, text, false); len(out) != 0 {
			t.Errorf("a disabled flow answered %q to %q", out, text)
		}
	}
	// The default flow being off does not turn off the custom ones, and the reverse.
	if w := e.do("PUT", "/api/v1/shop/menu", menuJSON(chat.Menu{}, false), owner); w.Code == 200 {
		t.Fatal("an invalid menu was saved")
	}
	cur := e.flow(owner, "GET", "/"+sales.ID, "", 200)
	defMenu := e.do("GET", "/api/v1/shop/menu", "", owner)
	var dm struct{ Menu chat.Menu }
	_ = json.Unmarshal(defMenu.Body.Bytes(), &dm)
	if w := e.do("PUT", "/api/v1/shop/menu", menuJSON(dm.Menu, false), owner); w.Code != 200 {
		t.Fatalf("turning the default flow off: %d %s", w.Code, w.Body)
	}
	if out := e.sayOn("a", c2, "+5581977770000", "Oi", false); len(out) != 0 {
		t.Errorf("the default flow answered while off: %q", out)
	}
	if out := e.sayOn("a", c1, "+5581977770000", cur.Menu.Triggers[0], false); !has(out, "Bem-vindo às vendas") {
		t.Errorf("a custom flow stopped with the default one: %q", out)
	}

	// An unknown connection is not answered, and a connection of another shop is not either.
	if out := e.sayOn("a", "00000000-0000-4000-8000-000000000000", ana, "vendas", false); len(out) != 0 {
		t.Errorf("unknown connection answered %q", out)
	}
}

func menuJSON(m chat.Menu, enabled bool) string {
	b, _ := json.Marshal(map[string]any{"enabled": enabled, "menu": m})
	return string(b)
}

func TestMovingAConnectionForgetsOnlyItsOwnConversations(t *testing.T) {
	e := setup(t)
	owner := e.login("a@exemplo.test")
	f1 := e.makeFlow(owner, "Um", "um", "Fluxo um")
	f2 := e.makeFlow(owner, "Dois", "dois", "Fluxo dois")
	c1, c2 := e.connect("a", "+5581911110001"), e.connect("a", "+5581911110002")
	e.useFlow(owner, c1, &f1.ID, 200)
	e.useFlow(owner, c2, &f1.ID, 200) // two numbers may share one flow
	e.sayOn("a", c1, ana, "um", false)
	e.sayOn("a", c2, ana, "um", false)
	if count(e, `SELECT count(*) FROM chat_flow_contact`) != 2 {
		t.Fatal("expected a conversation per connection")
	}

	var moved struct{ Reset bool }
	w := e.do("PUT", "/api/v1/shop/whatsapp/connections/"+c1+"/flow", `{"flowId":"`+f2.ID+`"}`, owner)
	_ = json.Unmarshal(w.Body.Bytes(), &moved)
	if w.Code != 200 || !moved.Reset {
		t.Fatalf("move: %d %s", w.Code, w.Body)
	}
	if count(e, `SELECT count(*) FROM chat_flow_contact WHERE connection_id::text = $1`, c1) != 0 || count(e, `SELECT count(*) FROM chat_flow_contact WHERE connection_id::text = $1`, c2) != 1 {
		t.Error("moving a connection must forget its own conversations and no other")
	}
	// Assigning what is already assigned changes nothing.
	w = e.do("PUT", "/api/v1/shop/whatsapp/connections/"+c2+"/flow", `{"flowId":"`+f1.ID+`"}`, owner)
	_ = json.Unmarshal(w.Body.Bytes(), &moved)
	if w.Code != 200 || moved.Reset || count(e, `SELECT count(*) FROM chat_flow_contact WHERE connection_id::text = $1`, c2) != 1 {
		t.Errorf("a repeated assignment reset something: %s", w.Body)
	}

	// An old state under another flow is never read by the new one.
	e.exec(`UPDATE chat_flow_contact SET flow_id = $1 WHERE connection_id::text = $2`, f2.ID, c2)
	if out := e.sayOn("a", c2, ana, "um", false); len(out) != 1 {
		t.Errorf("stale state from another flow was kept: %q", out)
	}

	// A flow in use cannot be removed; it names who uses it. Moving them back to the default frees it.
	w = e.do("DELETE", "/api/v1/shop/flows/"+f1.ID, "", owner)
	if w.Code != http.StatusConflict || !strings.Contains(w.Body.String(), "FLOW_IN_USE") || !strings.Contains(w.Body.String(), c2) {
		t.Fatalf("delete in use: %d %s", w.Code, w.Body)
	}
	if count(e, `SELECT count(*) FROM chat_flow WHERE id::text = $1`, f1.ID) != 1 {
		t.Error("a flow in use was removed")
	}
	e.useFlow(owner, c2, nil, 200)
	e.flow(owner, "DELETE", "/"+f1.ID, "", http.StatusNoContent)
	if count(e, `SELECT count(*) FROM chat_flow_contact WHERE connection_id::text = $1`, c2) != 0 {
		t.Error("going back to the default flow kept the custom conversation")
	}

	// Removing the connection takes its conversations and its assignment with it.
	e.sayOn("a", c1, ana, "dois", false)
	if count(e, `SELECT count(*) FROM chat_flow_contact`) == 0 {
		t.Fatal("expected a conversation")
	}
	e.exec(`DELETE FROM chat_device WHERE id::text = $1`, c1)
	if count(e, `SELECT count(*) FROM chat_flow_contact`) != 0 {
		t.Error("a removed connection left conversations behind")
	}
	e.flow(owner, "DELETE", "/"+f2.ID, "", http.StatusNoContent)
	if count(e, `SELECT count(*) FROM audit_log WHERE tenant_id = $1 AND action = 'WHATSAPP_FLOW_ASSIGNED'`, e.ids["a"]) < 4 {
		t.Error("assignments were not audited")
	}
}

func TestConnectionListShowsTheFlowOfEach(t *testing.T) {
	e := setup(t)
	owner := e.login("a@exemplo.test")
	f := e.makeFlow(owner, "Vendas", "vendas", "Oi")
	c1, c2 := e.connect("a", "+5581911110001"), e.connect("a", "+5581911110002")
	e.useFlow(owner, c1, &f.ID, 200)
	e.wa.connections = []whatsapp.Connection{
		{ID: c1, Label: "Comercial", Status: whatsapp.Status{State: whatsapp.StateConnected}},
		{ID: c2, Label: "Balcão", Status: whatsapp.Status{State: whatsapp.StateConnected}},
		{ID: "pareando", Label: "Nova", Status: whatsapp.Status{State: whatsapp.StatePairing}},
	}
	var out struct {
		Items []struct {
			ID       string
			Label    string
			State    string
			FlowID   *string
			FlowName string
		}
		Max int
	}
	w := e.do("GET", "/api/v1/shop/whatsapp", "", owner)
	if w.Code != 200 || json.Unmarshal(w.Body.Bytes(), &out) != nil || len(out.Items) != 3 || out.Max != whatsapp.MaxConnections {
		t.Fatalf("list: %d %s", w.Code, w.Body)
	}
	if out.Items[0].FlowID == nil || *out.Items[0].FlowID != f.ID || out.Items[0].FlowName != "Vendas" || out.Items[0].State != "connected" || out.Items[0].Label != "Comercial" {
		t.Errorf("c1: %+v", out.Items[0])
	}
	if out.Items[1].FlowID != nil || out.Items[2].FlowID != nil {
		t.Errorf("the others follow the default flow: %+v %+v", out.Items[1], out.Items[2])
	}
}

func TestCustomConversationsFollowTheRetentionRules(t *testing.T) {
	e := setup(t)
	owner := e.login("a@exemplo.test")
	f := e.makeFlow(owner, "Vendas", "vendas", "Oi")
	c1 := e.connect("a", "+5581911110001")
	e.useFlow(owner, c1, &f.ID, 200)

	// Idle for a month: forgotten by the sweep, as the default flow's are.
	e.exec(`INSERT INTO chat_flow_contact (tenant_id, connection_id, phone, flow_id, updated_at) VALUES ($1, $2::uuid, '+5581900009999', $3::uuid, now() - interval '60 days')`, e.ids["a"], c1, f.ID)
	e.exec(`INSERT INTO chat_flow_contact (tenant_id, connection_id, phone, flow_id) VALUES ($1, $2::uuid, '+5581900008888', $3::uuid)`, e.ids["a"], c1, f.ID)
	if err := retention.Sweep(t.Context(), e.pool, e.store, slogDiscard(), time.Now()); err != nil {
		t.Fatal(err)
	}
	if count(e, `SELECT count(*) FROM chat_flow_contact WHERE phone = '+5581900009999'`) != 0 || count(e, `SELECT count(*) FROM chat_flow_contact WHERE phone = '+5581900008888'`) != 1 {
		t.Error("the sweep should forget only what is idle")
	}

	// Erasing a customer takes the conversations of every connection with them.
	if out := e.sayOn("a", c1, ana, "vendas", false); len(out) != 1 {
		t.Fatalf("greeting: %q", out)
	}
	var links struct{ Items []struct{ ID, Phone string } }
	_ = json.Unmarshal(e.do("GET", "/api/v1/shop/links", "", owner).Body.Bytes(), &links)
	if len(links.Items) == 0 {
		e.askLink("a", ana)
		_ = json.Unmarshal(e.do("GET", "/api/v1/shop/links", "", owner).Body.Bytes(), &links)
	}
	if len(links.Items) == 0 {
		t.Fatal("no link to erase")
	}
	e.exec(`INSERT INTO chat_flow_contact (tenant_id, connection_id, phone, flow_id) VALUES ($1, $2::uuid, $3, $4::uuid) ON CONFLICT DO NOTHING`, e.ids["a"], c1, strings.TrimSpace(links.Items[0].Phone), f.ID)
	if w := e.do("POST", "/api/v1/shop/links/"+links.Items[0].ID+"/erase", "", owner); w.Code != 200 {
		t.Fatalf("erase: %d %s", w.Code, w.Body)
	}
	if count(e, `SELECT count(*) FROM chat_flow_contact WHERE phone = $1`, links.Items[0].Phone) != 0 {
		t.Error("erasing a customer left their custom conversation behind")
	}
}

func slogDiscard() *slog.Logger { return slog.New(slog.NewTextHandler(io.Discard, nil)) }
