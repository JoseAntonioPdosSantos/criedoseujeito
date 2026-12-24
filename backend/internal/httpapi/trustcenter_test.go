package httpapi_test

import (
	"encoding/json"
	"net/http"
	"strings"
	"testing"

	"criedoseujeito/api/internal/identity"
)

func (e *env) staffOfPlatform(email, role string) *http.Cookie {
	e.t.Helper()
	hash, _ := identity.HashPassword(password)
	e.exec(`INSERT INTO app_user (email, password_hash) VALUES ($1, $2)`, email, hash)
	e.exec(`INSERT INTO platform_admin (user_id, role) SELECT id, $2 FROM app_user WHERE email = $1`, email, role)
	return adminCookie(e.t, e, email)
}

func TestTrustCenter(t *testing.T) {
	e := setup(t)
	shopOwner := e.login("a@exemplo.test")
	boss, analyst, viewer := e.staffOfPlatform("chefe@exemplo.test", "ADMIN"), e.staffOfPlatform("analise@exemplo.test", "ANALYST"), e.staffOfPlatform("leitura@exemplo.test", "VIEWER")
	const api = "/api/v1/admin/trust"
	a := e.ids["a"]

	for _, c := range []*http.Cookie{nil, shopOwner} {
		e.want(401, "GET", api+"/dashboard", "", c)
		e.want(401, "GET", api+"/shops/"+a, "", c)
		e.want(401, "POST", api+"/shops/"+a+"/publication", `{"action":"block","reason":"teste de acesso"}`, c)
	}
	e.want(201, "POST", "/api/v1/public/shops/loja-a/complaints", `{"reason":"LOJA_FALSA","detail":"Essa loja parece se passar por outra."}`, nil)
	if got := e.want(200, "GET", api+"/dashboard", "", viewer); !strings.Contains(got, `"COMPLAINT":1`) || !strings.Contains(got, `"mode":"shadow"`) {
		t.Fatal(got)
	}
	var cases []struct {
		ID, Kind, Status string
		Version          int
	}
	if err := json.Unmarshal([]byte(e.want(200, "GET", api+"/cases", "", viewer)), &cases); err != nil || len(cases) != 1 {
		t.Fatal(cases, err)
	}
	change := func(c *http.Cookie, want int, body string) {
		e.want(want, "PUT", api+"/cases/"+cases[0].ID, body, c)
	}
	change(viewer, 403, `{"version":1,"status":"IN_REVIEW"}`)
	change(analyst, 204, `{"version":1,"status":"IN_REVIEW","mine":true}`)
	change(analyst, 409, `{"version":1,"status":"WAITING"}`)                   // read before the change
	change(analyst, 409, `{"version":2,"status":"RESOLVED"}`)                  // closing asks for the reason
	change(analyst, 409, `{"version":2,"status":"CONTESTED","note":"motivo"}`) // not a move from here
	change(analyst, 204, `{"version":2,"status":"DISMISSED","note":"Loja conferida, é legítima."}`)

	// Only the administrator takes a shop down, with a reason, and can give it back.
	e.want(403, "POST", api+"/shops/"+a+"/publication", `{"action":"block","reason":"motivo válido"}`, analyst)
	e.want(409, "POST", api+"/shops/"+a+"/publication", `{"action":"block","reason":""}`, boss)
	e.want(204, "POST", api+"/shops/"+a+"/publication", `{"action":"block","reason":"Teste de bloqueio"}`, boss)
	e.want(404, "GET", "/api/v1/public/shops/loja-a", "", nil)
	e.want(200, "GET", "/api/v1/public/shops/loja-b", "", nil)
	e.want(204, "POST", api+"/shops/"+a+"/publication", `{"action":"unblock","reason":"Teste desfeito"}`, boss)
	e.want(200, "GET", "/api/v1/public/shops/loja-a", "", nil)
	e.want(404, "POST", api+"/shops/nao-existe/reassess", "", analyst)
	e.want(200, "POST", api+"/shops/"+a+"/reassess", "", analyst)

	var detail struct {
		Complaints []struct{ ID string }
		Audit      []struct{ Action, Actor string }
	}
	got := e.want(200, "GET", api+"/shops/"+a, "", viewer)
	if err := json.Unmarshal([]byte(got), &detail); err != nil || len(detail.Complaints) != 1 || !strings.Contains(got, `"policyVersion":1`) {
		t.Fatal(got, err)
	}
	complaint := api + "/shops/" + a + "/complaints/" + detail.Complaints[0].ID
	e.want(403, "POST", complaint, `{"status":"RESOLVED","resolution":"conferido"}`, viewer)
	// The complaint of another shop is not reached through this one.
	e.want(404, "POST", api+"/shops/"+e.ids["b"]+"/complaints/"+detail.Complaints[0].ID, `{"status":"RESOLVED","resolution":"conferido"}`, analyst)
	e.want(204, "POST", complaint, `{"status":"RESOLVED","resolution":"Falamos com a loja."}`, analyst)

	// What the platform asks to check is read by the shop; who may be invaded is signed out.
	e.want(204, "POST", api+"/shops/"+a+"/publication", `{"action":"request_verification","reason":"Confira o endereço da loja."}`, boss)
	if got := e.want(200, "GET", "/api/v1/shop/publication", "", shopOwner); !strings.Contains(got, "Confira o endereço da loja.") {
		t.Fatal(got)
	}
	e.want(403, "POST", api+"/shops/"+a+"/sessions/revoke", `{"reason":"conta invadida"}`, analyst)
	e.want(204, "POST", api+"/shops/"+a+"/sessions/revoke", `{"reason":"conta invadida"}`, boss)
	e.want(401, "GET", "/api/v1/shop/publication", "", shopOwner)
	if got := e.want(200, "GET", api+"/shops/"+a, "", viewer); !strings.Contains(got, `"kind":"ACCOUNT_COMPROMISE"`) || !strings.Contains(got, `"companies":[`) || !strings.Contains(got, `"responseHours"`) {
		t.Fatal(got)
	}
	if got := e.want(200, "GET", api+"/shops?state=PUBLISHED&sort=name&q=loja", "", viewer); !strings.Contains(got, `"slug":"loja-a"`) || !strings.Contains(got, `"lastEvent"`) {
		t.Fatal(got)
	}
	if got := e.want(200, "GET", api+"/dashboard", "", viewer); !strings.Contains(got, `"trend":[{`) {
		t.Fatal(got)
	}

	// Proof is what a person saw: it becomes a public seal and a signal, and a new document undoes it.
	e.want(204, "POST", api+"/shops/"+a+"/publication", `{"action":"confirm_identity","reason":"Documento conferido por vídeo."}`, boss)
	if got := e.want(200, "GET", "/api/v1/public/shops/loja-a/reputation", "", nil); !strings.Contains(got, "Identidade verificada") {
		t.Fatal(got)
	}
	again := e.login("a@exemplo.test")
	e.want(200, "PUT", "/api/v1/shop/publication/identity", `{"cpf":"529.982.247-25"}`, again)
	if got := e.want(200, "GET", "/api/v1/public/shops/loja-a/reputation", "", nil); strings.Contains(got, "Identidade verificada") {
		t.Fatal(got)
	}

	// The simulator answers from the same rules and writes nothing.
	before := e.count(`SELECT count(*) FROM trust_snapshot`) + e.count(`SELECT count(*) FROM trust_case`) + e.count(`SELECT count(*) FROM trust_event`)
	out := e.want(200, "POST", api+"/simulate", `{"accountCompromise":true,"companyAgeDays":-1}`, viewer)
	if !strings.Contains(out, `"band":"REVISAR"`) || before != e.count(`SELECT count(*) FROM trust_snapshot`)+e.count(`SELECT count(*) FROM trust_case`)+e.count(`SELECT count(*) FROM trust_event`) {
		t.Fatal(out)
	}
	e.want(403, "PUT", api+"/cnae", `{"code":"6204-0/00","category":"confeitaria","allow":true,"reason":"caso real"}`, analyst)
	e.want(204, "PUT", api+"/cnae", `{"code":"6204-0/00","category":"confeitaria","allow":true,"reason":"caso real"}`, boss)
	if got := e.want(200, "GET", api+"/policy", "", viewer); !strings.Contains(got, `"code":"6204000"`) || !strings.Contains(got, `"scenarios"`) {
		t.Fatal(got)
	}
	audit := e.want(200, "GET", api+"/audit", "", viewer)
	for _, action := range []string{"case.updated", "shop.block", "shop.unblock", "complaint.resolved", "shop.viewed", "policy.cnae", "shop.reassessed"} {
		if !strings.Contains(audit, action) {
			t.Errorf("audit without %s", action)
		}
	}
}
