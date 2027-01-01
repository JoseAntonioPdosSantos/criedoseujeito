package httpapi_test

import (
	"encoding/json"
	"net/http"
	"os"
	"regexp"
	"strings"
	"sync"
	"testing"

	"criedoseujeito/api/internal/mailer"
)

// Companies, several shops of one account, teams, transfers and franchise networks (decision 0043).

const (
	shop      = "/api/v1/shop"
	cnpjMain  = "11222333000181"
	cnpjUnit  = "11222333000262"
	cnpjOther = "11444777000161"
)

// in is a request made on the page of a shop.
func (e *env) in(shopID string, status int, method, path, body string, c *http.Cookie) string {
	e.t.Helper()
	w := e.do(method, shop+path, body, c, "X-Shop", shopID)
	if w.Code != status {
		e.t.Fatalf("%s %s in %s: %d %s", method, path, shopID, w.Code, w.Body)
	}
	return w.Body.String()
}

func (e *env) person(status int, method, path, body string, c *http.Cookie) string {
	e.t.Helper()
	return e.want(status, method, shop+path, body, c)
}

type seenShop struct {
	ID, Name, Unit, Role, CompanyID, Network string
	Open                                     bool
}

type seen struct {
	Current   string
	Shops     []seenShop
	Companies []struct {
		ID, Name, Kind, Role string
		Establishments       []string
	}
	Quota struct {
		Used, Limit int
		CanAdd      bool
	}
	Networks bool
}

func (e *env) seen(c *http.Cookie) (out seen) {
	e.t.Helper()
	if err := json.Unmarshal([]byte(e.person(200, "GET", "/me/contexts", "", c)), &out); err != nil {
		e.t.Fatal(err)
	}
	return out
}

// allow lets an account answer for more shops, as an administrator of the platform would.
func (e *env) allow(email string, n int) {
	e.t.Helper()
	e.exec(`INSERT INTO shop_limit_grant (user_id, max_shops, note, granted_by) SELECT id, $2, 'teste', id FROM app_user WHERE email = $1
		ON CONFLICT (user_id) DO UPDATE SET max_shops = excluded.max_shops`, email, n)
}

func (e *env) openAnother(c *http.Cookie, body string) string {
	e.t.Helper()
	var out struct{ ID string }
	if err := json.Unmarshal([]byte(e.person(201, "POST", "/stores", body, c)), &out); err != nil || out.ID == "" {
		e.t.Fatalf("new shop: %v", err)
	}
	return out.ID
}

var inviteLink = regexp.MustCompile(`/painel/convite#([A-Za-z0-9_-]+)`)

// mailedInvite is the code of the last invitation e-mailed to an address.
func (e *env) mailedInvite(email string) string {
	e.t.Helper()
	raw, err := os.ReadFile(mailer.Path(e.mail, email))
	if err != nil {
		e.t.Fatal(err)
	}
	m := inviteLink.FindStringSubmatch(string(raw))
	if m == nil || !strings.Contains(string(raw), "https://criedoseujeito.test/painel/convite#") {
		e.t.Fatalf("no invitation link with the configured address: %s", raw)
	}
	return m[1]
}

func (e *env) registerInvited(token string, status int) *http.Cookie {
	e.t.Helper()
	w := e.do("POST", shop+"/invitations/register", `{"token":"`+token+`","name":"Pessoa Convidada","password":"`+password+`","acceptTerms":true}`, nil)
	if w.Code != status {
		e.t.Fatalf("register: %d %s", w.Code, w.Body)
	}
	if status != http.StatusCreated {
		return nil
	}
	return w.Result().Cookies()[0]
}

func newShopBody(key, company, kind, cnpj, name, unit string) string {
	return `{"key":"` + key + `","companyId":"` + company + `","kind":"` + kind + `","cnpj":"` + cnpj + `","shopName":"` + name + `","unit":"` + unit + `","slug":""}`
}

func TestOnePersonSeveralShops(t *testing.T) {
	t.Setenv("MC_CNPJ_PROVIDER", "")
	e := setup(t)
	owner := e.login("a@exemplo.test")
	a, b := e.ids["a"], e.ids["b"]

	first := e.seen(owner)
	if len(first.Shops) != 1 || first.Current != a || first.Quota.Used != 1 || first.Quota.Limit != 1 || first.Quota.CanAdd || len(first.Companies) != 1 || first.Networks {
		t.Fatalf("one shop: %+v", first)
	}
	company := first.Companies[0].ID
	e.person(409, "POST", "/stores", newShopBody("chave-0001", company, "PF", "", "Loja Dois", "Norte"), owner)

	e.allow("a@exemplo.test", 3)
	body := newShopBody("chave-0001", company, "PF", "", "Loja Dois", "Norte")
	second := e.openAnother(owner, body)
	// The same request again is the same shop.
	var again struct{ ID string }
	_ = json.Unmarshal([]byte(e.person(200, "POST", "/stores", body, owner)), &again)
	if again.ID != second || e.count(`SELECT count(*) FROM tenant`) != 3 {
		t.Fatalf("a repeated request opened another shop: %q %q", again.ID, second)
	}
	if n := e.count(`SELECT count(*) FROM subscription WHERE tenant_id = $1`, second); n != 1 {
		t.Fatalf("subscription of the new shop: %d", n)
	}
	if n := e.count(`SELECT count(*) FROM company_member WHERE user_id = (SELECT id FROM app_user WHERE email = 'a@exemplo.test')`); n != 1 {
		t.Fatalf("the same company was duplicated: %d", n)
	}

	// With two shops the request says which one; guessing is refused, and so is another person's.
	e.want(409, "GET", shop+"/settings", "", owner)
	e.in(a, 200, "GET", "/settings", "", owner)
	e.in(second, 200, "GET", "/settings", "", owner)
	e.in(b, 403, "GET", "/settings", "", owner)
	e.in("nao-e-uuid", 403, "GET", "/settings", "", owner)
	e.want(403, "GET", shop+"/orders?loja="+b, "", owner)
	e.in(b, 403, "PUT", "/company", `{"legalName":"Invasor"}`, owner)

	// What is written in one shop stays in it, whatever tab wrote last.
	e.in(a, 200, "PUT", "/company", `{"legalName":"Empresa Um","contactEmail":"um@exemplo.test"}`, owner)
	e.in(second, 200, "PUT", "/company", `{"legalName":"Empresa Dois","contactEmail":"dois@exemplo.test"}`, owner)
	if got := e.in(a, 200, "GET", "/company", "", owner); !strings.Contains(got, "Empresa Um") || strings.Contains(got, "Empresa Dois") {
		t.Fatalf("shop A: %s", got)
	}
	e.in(second, 204, "PUT", "/me/context", "", owner)
	if got := e.login("a@exemplo.test"); e.seen(got).Current != second {
		t.Fatal("the last shop chosen is not the one entered next")
	}

	// An owner of one shop who works at another keeps a role for each.
	other := e.login("b@exemplo.test")
	e.in(b, 201, "POST", "/team/invitations", `{"email":"a@exemplo.test","role":"PRODUCTION"}`, other)
	e.person(200, "POST", "/invitations/accept", `{"token":"`+e.mailedInvite("a@exemplo.test")+`"}`, owner)
	if got := e.in(b, 200, "GET", "/me", "", owner); !strings.Contains(got, `"PRODUCTION"`) {
		t.Fatalf("role in B: %s", got)
	}
	e.in(b, 403, "PUT", "/company", `{"legalName":"Sem poder"}`, owner)
	if got := e.in(a, 200, "GET", "/me", "", owner); !strings.Contains(got, `"OWNER"`) {
		t.Fatalf("role in A: %s", got)
	}
}

func TestLimitsCompaniesAndRace(t *testing.T) {
	t.Setenv("MC_CNPJ_PROVIDER", "")
	e := setup(t)
	owner := e.login("a@exemplo.test")
	e.allow("a@exemplo.test", 2)

	// Two requests for the last place: only one wins.
	var wg sync.WaitGroup
	codes := make([]int, 4)
	for i := range codes {
		wg.Add(1)
		go func() {
			defer wg.Done()
			codes[i] = e.do("POST", shop+"/stores", newShopBody("corrida-"+string(rune('a'+i)), "", "PJ", cnpjMain, "Corrida", ""), owner).Code
		}()
	}
	wg.Wait()
	created := 0
	for _, c := range codes {
		if c == http.StatusCreated {
			created++
		} else if c != http.StatusConflict {
			t.Fatalf("race: %v", codes)
		}
	}
	if created != 1 || e.count(`SELECT count(*) FROM tenant`) != 3 {
		t.Fatalf("race: %d created, %v", created, codes)
	}

	// A branch of the same CNPJ joins the company; another root is another company.
	e.allow("a@exemplo.test", 10)
	e.openAnother(owner, newShopBody("filial-0001", "", "PJ", cnpjUnit, "Filial", "Sul"))
	if n := e.count(`SELECT count(*) FROM company WHERE root_cnpj = '11222333'`); n != 1 {
		t.Fatalf("the branch made %d companies", n)
	}
	var company string
	for _, c := range e.seen(owner).Companies {
		if len(c.Establishments) == 2 {
			company = c.ID
		}
	}
	if company == "" {
		t.Fatal("two establishments expected")
	}
	if w := e.do("POST", shop+"/stores", newShopBody("errada-0001", company, "PJ", cnpjOther, "Outra Raiz", ""), owner); w.Code != 400 {
		t.Fatalf("another root in this company: %d %s", w.Code, w.Body)
	}
	e.openAnother(owner, newShopBody("outra-0001", "", "PJ", cnpjOther, "Outra Empresa", ""))

	// Another person typing the same CNPJ gets a company of their own, and sees nothing of this one.
	other := e.login("b@exemplo.test")
	e.allow("b@exemplo.test", 5)
	e.openAnother(other, newShopBody("copia-0001", "", "PJ", cnpjMain, "Copia", ""))
	for _, c := range e.seen(other).Companies {
		if c.ID == company {
			t.Fatal("typing a CNPJ gave access to the company of someone else")
		}
	}
	e.person(404, "GET", "/companies/"+company, "", other)
	e.person(404, "PUT", "/companies/"+company, `{"name":"Tomada"}`, other)
	if w := e.do("POST", shop+"/stores", newShopBody("intruso-01", company, "PJ", "", "Intruso", ""), other); w.Code != 404 {
		t.Fatalf("a shop in the company of someone else: %d %s", w.Code, w.Body)
	}

	// An attendant opens no shop in the company where they work, and reads no team.
	attendant := e.login("atendente@exemplo.test")
	e.person(403, "GET", "/team", "", attendant)
	e.person(403, "POST", "/team/invitations", `{"email":"x@exemplo.test","role":"ATTENDANT"}`, attendant)

	// Asking for more goes to a person of the platform.
	e.allow("a@exemplo.test", 1)
	e.person(201, "POST", "/limit-requests", `{"reason":"vou abrir uma unidade no bairro"}`, owner)
	e.person(400, "POST", "/limit-requests", `{"reason":"de novo, por favor"}`, owner)
	viewer, boss := e.staffOfPlatform("leitura@exemplo.test", "VIEWER"), e.staffOfPlatform("chefe@exemplo.test", "ADMIN")
	const api = "/api/v1/admin/trust"
	list := e.want(200, "GET", api+"/organization", "", viewer)
	if !strings.Contains(list, "a•••@exemplo.test") || strings.Contains(list, `"a@exemplo.test"`) {
		t.Fatalf("addresses are not masked: %s", list)
	}
	var pending struct{ Requests []struct{ ID, UserID string } }
	_ = json.Unmarshal([]byte(list), &pending)
	id := pending.Requests[0].UserID
	e.want(403, "PUT", api+"/people/"+id+"/limit", `{"max":9,"reason":"sem poder para isso"}`, viewer)
	e.want(403, "PUT", api+"/organization/limits", `{"unverified":9,"person":9,"company":9,"reason":"sem poder"}`, viewer)
	for _, c := range []*http.Cookie{nil, owner} {
		e.want(401, "GET", api+"/people?q=", "", c)
		e.want(401, "PUT", api+"/people/"+id+"/limit", `{"max":9,"reason":"a propria pessoa"}`, c)
	}
	e.want(204, "PUT", api+"/people/"+id+"/limit", `{"max":9,"reason":"conferido com o responsável"}`, boss)
	if s := e.seen(owner); s.Quota.Limit != 9 || !s.Quota.CanAdd {
		t.Fatalf("grant: %+v", s.Quota)
	}
	person := e.want(200, "GET", api+"/people/"+id, "", viewer)
	if strings.Contains(person, cnpjMain) || !strings.Contains(person, "11.222.333/••••-••") {
		t.Fatalf("CNPJ not masked: %s", person)
	}
	if found := e.want(200, "GET", api+"/people?q="+cnpjUnit, "", viewer); !strings.Contains(found, id) {
		t.Fatalf("search by CNPJ: %s", found)
	}
	e.want(400, "PUT", api+"/organization/limits", `{"unverified":3,"person":2,"company":5,"reason":"fora de ordem"}`, boss)
	e.want(204, "PUT", api+"/organization/limits", `{"unverified":2,"person":3,"company":6,"reason":"nova política comercial"}`, boss)
	if s := e.seen(e.login("atendente@exemplo.test")); s.Quota.Limit != 2 {
		t.Fatalf("new limit: %+v", s.Quota)
	}

	// The discount is configured, shown to the payer, and counts only the shops of that company.
	e.want(204, "PUT", api+"/organization/discounts", `{"tiers":[{"minShops":2,"percent":10}]}`, boss)
	detail := e.person(200, "GET", "/companies/"+company, "", owner)
	if !strings.Contains(detail, `"percent":10`) {
		t.Fatalf("discount: %s", detail)
	}
}

func TestTeamsInvitationsAndTransfer(t *testing.T) {
	t.Setenv("MC_CNPJ_PROVIDER", "")
	e := setup(t)
	owner, other := e.login("a@exemplo.test"), e.login("b@exemplo.test")
	a, b := e.ids["a"], e.ids["b"]

	// Only the owner invites, and never to ownership.
	e.in(a, 400, "POST", "/team/invitations", `{"email":"nova@exemplo.test","role":"OWNER"}`, owner)
	sent := e.in(a, 201, "POST", "/team/invitations", `{"email":"nova@exemplo.test","role":"ATTENDANT"}`, owner)
	if strings.Contains(sent, "convite#") {
		t.Fatalf("a mailed invitation shows its link to who invited: %s", sent)
	}
	token := e.mailedInvite("nova@exemplo.test")
	if n := e.count(`SELECT count(*) FROM invitation WHERE encode(token_hash, 'escape') LIKE '%' || $1 || '%'`, token); n != 0 {
		t.Fatal("the code is kept readable")
	}
	// Holding the link is not enough for another account.
	e.person(403, "POST", "/invitations/accept", `{"token":"`+token+`"}`, other)
	nova := e.registerInvited(token, 201)
	e.in(a, 200, "GET", "/orders", "", nova)
	e.in(a, 403, "GET", "/team", "", nova)
	e.in(b, 403, "GET", "/orders", "", nova)
	e.registerInvited(token, 410) // once only

	// Removing takes effect on the very next request.
	team := e.in(a, 200, "GET", "/team", "", owner)
	var parsed struct{ Members []struct{ ID, Email string } }
	_ = json.Unmarshal([]byte(team), &parsed)
	ids := map[string]string{}
	for _, m := range parsed.Members {
		ids[m.Email] = m.ID
	}
	e.in(b, 403, "DELETE", "/team/"+ids["nova@exemplo.test"], "", owner)
	e.in(b, 404, "DELETE", "/team/"+ids["nova@exemplo.test"], "", other)
	e.in(a, 404, "DELETE", "/team/"+ids["a@exemplo.test"], "", owner) // a shop is never left without its owner
	e.in(a, 204, "DELETE", "/team/"+ids["nova@exemplo.test"], "", owner)
	e.in(a, 401, "GET", "/orders", "", nova)

	// Revoked and expired invitations are dead.
	e.in(a, 201, "POST", "/team/invitations", `{"email":"tarde@exemplo.test","role":"PRODUCTION"}`, owner)
	late := e.mailedInvite("tarde@exemplo.test")
	e.exec(`UPDATE invitation SET expires_at = now() - interval '1 minute' WHERE email = 'tarde@exemplo.test'`)
	e.registerInvited(late, 410)
	var made struct{ ID string }
	_ = json.Unmarshal([]byte(e.in(a, 201, "POST", "/team/invitations", `{"email":"tarde@exemplo.test","role":"PRODUCTION"}`, owner)), &made)
	gone := e.mailedInvite("tarde@exemplo.test")
	e.person(404, "DELETE", "/invitations/"+made.ID, "", other)
	e.person(204, "DELETE", "/invitations/"+made.ID, "", owner)
	e.registerInvited(gone, 410)

	// Someone who only follows the company sees the summary, never the operation.
	company := e.seen(owner).Companies[0].ID
	e.person(404, "POST", "/companies/"+company+"/invitations", `{"email":"z@exemplo.test"}`, other)
	e.person(201, "POST", "/companies/"+company+"/invitations", `{"email":"socia@exemplo.test"}`, owner)
	partner := e.registerInvited(e.mailedInvite("socia@exemplo.test"), 201)
	if s := e.seen(partner); len(s.Shops) != 1 || s.Shops[0].Open || s.Shops[0].Role != "" {
		t.Fatalf("a manager of the company: %+v", s.Shops)
	}
	e.person(200, "GET", "/overview", "", partner)
	e.in(a, 401, "GET", "/orders", "", partner)
	e.person(403, "GET", "/companies/"+company, "", partner)
	if w := e.do("POST", shop+"/stores", newShopBody("socia-00001", company, "PF", "", "Da Socia", ""), partner); w.Code != 403 {
		t.Fatalf("a manager opens a shop in the company: %d %s", w.Code, w.Body)
	}

	// A transfer asks the password again, the answer of the receiver, and ends every access given before.
	e.in(a, 400, "POST", "/team/transfer", `{"email":"b@exemplo.test","password":"errada-errada"}`, owner)
	e.in(a, 201, "POST", "/team/transfer", `{"email":"b@exemplo.test","password":"`+password+`"}`, owner)
	hand := e.mailedInvite("b@exemplo.test")
	e.person(400, "POST", "/invitations/accept", `{"token":"`+hand+`","password":"errada-errada"}`, other)
	e.person(409, "POST", "/invitations/accept", `{"token":"`+hand+`","password":"`+password+`"}`, other) // no room
	e.allow("b@exemplo.test", 2)
	e.person(200, "POST", "/invitations/accept", `{"token":"`+hand+`","password":"`+password+`"}`, other)
	e.in(a, 200, "GET", "/team", "", other)
	e.in(a, 401, "GET", "/settings", "", owner)
	attendant := e.do("POST", shop+"/auth/login", `{"email":"atendente@exemplo.test","password":"`+password+`"}`, nil)
	if attendant.Code != http.StatusUnauthorized {
		t.Fatalf("the team of before still enters: %d", attendant.Code)
	}
	if got := e.in(a, 200, "GET", "/company", "", other); strings.Contains(got, "a@exemplo.test") {
		t.Fatalf("what identified the previous owner stays: %s", got)
	}
	// Who had the shop keeps the account and the company, and may start again.
	back := e.login("a@exemplo.test")
	if s := e.seen(back); len(s.Shops) != 0 || !s.Quota.CanAdd {
		t.Fatalf("after giving the shop away: %+v", s)
	}
}

func TestFranchiseNetworksGiveNoAccess(t *testing.T) {
	t.Setenv("MC_CNPJ_PROVIDER", "")
	e := setup(t)
	brand, franchisee := e.login("a@exemplo.test"), e.login("b@exemplo.test")
	a, b := e.ids["a"], e.ids["b"]
	company := e.seen(brand).Companies[0].ID
	e.person(404, "POST", "/networks", `{"companyId":"`+company+`","name":"Rede Alheia","evidence":"não é minha empresa"}`, franchisee)
	e.person(201, "POST", "/networks", `{"companyId":"`+company+`","name":"Doces da Rede","evidence":"Registro fictício 12345 no INPI"}`, brand)
	var list struct {
		Owned []struct {
			ID, Status string
			Units      []struct{ LinkID, Shop, Operator string }
		}
		Links []struct{ LinkID, Shop string }
	}
	_ = json.Unmarshal([]byte(e.person(200, "GET", "/networks", "", brand)), &list)
	network := list.Owned[0].ID
	e.person(400, "POST", "/networks/"+network+"/invitations", `{"email":"b@exemplo.test"}`, brand) // not validated yet
	boss := e.staffOfPlatform("chefe@exemplo.test", "ADMIN")
	e.want(204, "POST", "/api/v1/admin/trust/organization/networks/"+network, `{"status":"ACTIVE","reason":"marca conferida"}`, boss)
	e.person(404, "POST", "/networks/"+network+"/invitations", `{"email":"b@exemplo.test"}`, franchisee)

	e.person(201, "POST", "/networks/"+network+"/invitations", `{"email":"b@exemplo.test"}`, brand)
	token := e.mailedInvite("b@exemplo.test")
	// The franchisee chooses a shop of their own, never another's.
	e.person(400, "POST", "/invitations/accept", `{"token":"`+token+`","shopId":"`+a+`"}`, franchisee)
	e.person(200, "POST", "/invitations/accept", `{"token":"`+token+`","shopId":"`+b+`"}`, franchisee)
	e.person(201, "POST", "/networks/"+network+"/units", `{"shopId":"`+a+`"}`, brand)

	// Being of the network gives the brand nothing of the franchisee, nor the other way round.
	e.in(b, 403, "GET", "/orders", "", brand)
	e.in(b, 403, "GET", "/team", "", brand)
	e.in(a, 403, "GET", "/orders", "", franchisee)
	if got := e.person(200, "GET", "/overview", "", brand); strings.Contains(got, b) {
		t.Fatalf("the brand reads the movement of a franchisee: %s", got)
	}
	e.person(404, "GET", "/overview?shop="+b, "", brand)
	for _, s := range e.seen(brand).Shops {
		if s.ID == b {
			t.Fatal("the shop of a franchisee is listed as the brand's")
		}
	}
	units := e.person(200, "GET", "/networks", "", brand)
	for _, secret := range []string{"b@exemplo.test", "priceCents", "orders", "document"} {
		if strings.Contains(units, secret) {
			t.Fatalf("the network shows %q: %s", secret, units)
		}
	}
	// The franchisee leaves; the shop goes on.
	_ = json.Unmarshal([]byte(e.person(200, "GET", "/networks", "", franchisee)), &list)
	if len(list.Links) != 1 {
		t.Fatalf("links of the franchisee: %+v", list)
	}
	e.person(404, "DELETE", "/networks/links/"+list.Links[0].LinkID, "", e.login("atendente@exemplo.test"))
	e.person(204, "DELETE", "/networks/links/"+list.Links[0].LinkID, "", franchisee)
	e.in(b, 200, "GET", "/settings", "", franchisee)
	if n := e.count(`SELECT count(*) FROM franchise_link WHERE status = 'ACTIVE'`); n != 1 {
		t.Fatalf("active links: %d", n)
	}
}

// Several shops of one person are not evidence against them; a blocked one still follows its owner.
func TestOwnShopsAreNotAConflict(t *testing.T) {
	t.Setenv("MC_CNPJ_PROVIDER", "")
	e := setup(t)
	owner := e.login("a@exemplo.test")
	e.allow("a@exemplo.test", 3)
	second := e.openAnother(owner, newShopBody("limpa-00001", "", "PJ", cnpjMain, "Segunda Limpa", ""))
	if n := e.count(`SELECT count(*) FROM trust_case WHERE tenant_id = $1 AND kind = 'IDENTITY'`, second); n != 0 {
		t.Fatalf("a second shop opened a case: %d", n)
	}
	e.exec(`UPDATE tenant SET blocked = true WHERE id = $1`, e.ids["a"])
	third := e.openAnother(owner, newShopBody("suja-000001", "", "PJ", cnpjMain, "Terceira", ""))
	if n := e.count(`SELECT count(*) FROM trust_case WHERE tenant_id = $1 AND kind = 'IDENTITY'`, third); n != 1 {
		t.Fatalf("a shop opened after a block is not looked at: %d", n)
	}
}

// Every route of a shop, one by one: the page of a shop the person has nothing to do with is refused before anything
// is read, and the production role, which has no screens yet, gets only who they are and which shop it is.
func TestEveryShopRouteChecksTheShopAndTheRole(t *testing.T) {
	t.Setenv("MC_FEATURE_GUIDE", "on") // off, its routes do not exist (decision 0059)
	t.Setenv("MC_FEATURE_DISCOVER", "on")
	e := setup(t)
	owner := e.login("a@exemplo.test")
	e.newUser("producao@exemplo.test")
	e.exec(`INSERT INTO membership (user_id, tenant_id, role) SELECT id, $1, 'PRODUCTION' FROM app_user WHERE email = 'producao@exemplo.test'`, e.ids["a"])
	producer := e.login("producao@exemplo.test")
	raw, err := os.ReadFile("testdata/routes.txt")
	if err != nil {
		t.Fatal(err)
	}
	// What is of the person, not of a shop.
	person := regexp.MustCompile(`^/api/v1/shop/(auth|invitations|companies|stores|limit-requests|overview|networks|me/contexts)`)
	anyRole := map[string]bool{"GET /api/v1/shop/me": true, "PUT /api/v1/shop/me/context": true, "PUT /api/v1/shop/me/timezone": true,
		"GET /api/v1/shop/plan": true, "GET /api/v1/shop/settings": true,
		// Only the names of the pages that open; the kitchen's page is the production's.
		"GET /api/v1/shop/sections": true}
	checked := 0
	for _, line := range strings.Split(strings.TrimSpace(string(raw)), "\n") {
		f := strings.Fields(line)
		if len(f) != 3 || f[0] != "painel" || !strings.HasPrefix(f[2], "/api/v1/shop/") || person.MatchString(f[2]) {
			continue
		}
		method, path := f[1], holes.ReplaceAllString(f[2], "00000000-0000-0000-0000-000000000000")
		if w := e.do(method, path, `{}`, owner, "X-Shop", e.ids["b"]); w.Code != http.StatusForbidden || !strings.Contains(w.Body.String(), "SHOP_ACCESS") {
			t.Errorf("%s %s with the shop of another: %d %s", method, f[2], w.Code, w.Body)
		}
		if w := e.do(method, path, `{}`, nil, "X-Shop", e.ids["a"]); w.Code != http.StatusUnauthorized {
			t.Errorf("%s %s without a session: %d", method, f[2], w.Code)
		}
		if !anyRole[method+" "+f[2]] {
			if w := e.do(method, path, `{}`, producer); w.Code != http.StatusForbidden {
				t.Errorf("%s %s by production: %d %s", method, f[2], w.Code, w.Body)
			}
		}
		checked++
	}
	if checked < 100 {
		t.Fatalf("only %d routes checked", checked)
	}
}

// A shop the platform is looking at does not change hands; and what a person made or proved does not outlive them.
func TestTransferAndRevocationLeaveNothingBehind(t *testing.T) {
	t.Setenv("MC_CNPJ_PROVIDER", "")
	e := setup(t)
	owner, other := e.login("a@exemplo.test"), e.login("b@exemplo.test")
	a := e.ids["a"]
	e.allow("b@exemplo.test", 3)
	ask := `{"email":"b@exemplo.test","password":"` + password + `"}`

	e.exec(`UPDATE tenant SET blocked = true WHERE id = $1`, a)
	e.in(a, 400, "POST", "/team/transfer", ask, owner)
	e.exec(`UPDATE tenant SET blocked = false WHERE id = $1`, a)
	e.in(a, 201, "POST", "/team/transfer", ask, owner)
	hand := e.mailedInvite("b@exemplo.test")
	// Blocked after the invitation: still refused.
	e.exec(`UPDATE tenant SET blocked = true WHERE id = $1`, a)
	e.person(400, "POST", "/invitations/accept", `{"token":"`+hand+`","password":"`+password+`"}`, other)
	e.exec(`UPDATE tenant SET blocked = false WHERE id = $1`, a)

	e.exec(`UPDATE store_profile SET whatsapp_e164 = '+5567999990000', address_street = 'Rua de Casa', address_public = true WHERE tenant_id = $1`, a)
	e.person(200, "POST", "/invitations/accept", `{"token":"`+hand+`","password":"`+password+`"}`, other)
	if n := e.count(`SELECT count(*) FROM store_profile WHERE tenant_id = $1 AND whatsapp_e164 IS NULL AND address_street = '' AND NOT address_public`, a); n != 1 {
		t.Fatal("contacts of who had the shop are still published")
	}

	// Removing someone takes back the invitation waiting for them.
	e.in(a, 201, "POST", "/team/invitations", `{"email":"nova@exemplo.test","role":"ATTENDANT"}`, other)
	nova := e.registerInvited(e.mailedInvite("nova@exemplo.test"), 201)
	e.in(a, 201, "POST", "/team/invitations", `{"email":"nova@exemplo.test","role":"PRODUCTION"}`, other)
	again := e.mailedInvite("nova@exemplo.test")
	var team struct{ Members []struct{ ID, Email string } }
	_ = json.Unmarshal([]byte(e.in(a, 200, "GET", "/team", "", other)), &team)
	for _, m := range team.Members {
		if m.Email == "nova@exemplo.test" {
			e.in(a, 204, "DELETE", "/team/"+m.ID, "", other)
		}
	}
	e.person(410, "POST", "/invitations/accept", `{"token":"`+again+`"}`, nova)
}

func TestAFailedShopLeavesNothing(t *testing.T) {
	t.Setenv("MC_CNPJ_PROVIDER", "")
	e := setup(t)
	owner := e.login("a@exemplo.test")
	e.allow("a@exemplo.test", 3)
	count := func() [3]int {
		return [3]int{e.count(`SELECT count(*) FROM tenant`), e.count(`SELECT count(*) FROM company`), e.count(`SELECT count(*) FROM subscription`)}
	}
	before := count()
	// The address is taken: the company that would be created for it is not left behind.
	body := strings.Replace(newShopBody("falha-00001", "", "PJ", cnpjOther, "Qualquer", ""), `"slug":""`, `"slug":"loja-b"`, 1)
	if w := e.do("POST", shop+"/stores", body, owner); w.Code != http.StatusBadRequest {
		t.Fatalf("taken address: %d %s", w.Code, w.Body)
	}
	if after := count(); after != before {
		t.Fatalf("left behind: %v, was %v", after, before)
	}
}

func TestLimitByProofAndClosedShops(t *testing.T) {
	e := setup(t)
	owner := e.login("a@exemplo.test")
	limit := func() (int, int) { q := e.seen(owner).Quota; return q.Used, q.Limit }
	want := func(used, max int) {
		t.Helper()
		if u, l := limit(); u != used || l != max {
			t.Fatalf("quota %d of %d, want %d of %d", u, l, used, max)
		}
	}
	want(1, 1)
	// Closing the shop does not free the place.
	e.exec(`UPDATE tenant SET status = 'ENCERRADA' WHERE id = $1`, e.ids["a"])
	if s := e.do("POST", shop+"/auth/login", `{"email":"a@exemplo.test","password":"`+password+`"}`, nil); s.Code != http.StatusUnauthorized {
		t.Fatalf("closed shop logs in: %d", s.Code)
	}
	want(1, 1)
	e.exec(`UPDATE tenant SET status = 'ATIVA' WHERE id = $1`, e.ids["a"])
	e.exec(`INSERT INTO account_identity AS i (user_id, cpf_mac, identity_proved_at) SELECT id, '\x07', now() FROM app_user WHERE email = 'a@exemplo.test'
		ON CONFLICT (user_id) DO UPDATE SET cpf_mac = '\x07', identity_proved_at = now()`)
	want(1, 2)
	// Another account of the same proved person shares the count.
	e.exec(`INSERT INTO account_identity AS i (user_id, cpf_mac, identity_proved_at) SELECT id, '\x07', now() FROM app_user WHERE email = 'b@exemplo.test'
		ON CONFLICT (user_id) DO UPDATE SET cpf_mac = '\x07', identity_proved_at = now()`)
	want(2, 2)
	// A proved representation gives the company limit; who is above a lowered limit keeps what they have.
	e.exec(`UPDATE tenant SET representation_proved_at = now(), kind = 'PJ' WHERE id = $1`, e.ids["a"])
	want(2, 5)
	// An attendant answers for no shop.
	attendant := e.login("atendente@exemplo.test")
	if q := e.seen(attendant).Quota; q.Used != 0 {
		t.Fatalf("an attendant counts: %+v", q)
	}
}

func TestEachShopHasItsThemeAndTheLastShopFallsBack(t *testing.T) {
	t.Setenv("MC_CNPJ_PROVIDER", "")
	e := setup(t)
	owner := e.login("a@exemplo.test")
	e.allow("a@exemplo.test", 2)
	a := e.ids["a"]
	second := e.openAnother(owner, newShopBody("tema-000001", "", "PF", "", "Segunda", ""))
	for id, c := range map[string][2]string{a: {"Aurora", aurora}, second: {"Brisa", brisa}} {
		e.brand("PUT", "/draft", `{"revision":0,"config":`+config(c[0], "", c[1], "#D7A2B5", "#D7A2B5", "#FFF8FA")+`}`, owner, 200, "X-Shop", id)
		e.brand("POST", "/publish", `{"revision":1}`, owner, 200, "X-Shop", id)
	}
	for id, c := range map[string][2]string{a: {"Aurora", aurora}, second: {"Brisa", brisa}} {
		got := strings.ToLower(e.in(id, 200, "GET", "/theme", "", owner))
		if !strings.Contains(got, strings.ToLower(c[0])) || !strings.Contains(got, strings.ToLower(c[1])) {
			t.Errorf("theme of %s: %s", c[0], got)
		}
	}
	// The shop chosen last stops being theirs: they enter the other one, never the lost one.
	e.in(second, 204, "PUT", "/me/context", "", owner)
	e.exec(`UPDATE membership SET status = 'REVOKED' WHERE tenant_id = $1`, second)
	again := e.login("a@exemplo.test")
	if s := e.seen(again); s.Current != a {
		t.Fatalf("after losing the last shop: %q, want %q", s.Current, a)
	}
}

// Decision 0055: where the platform asks for the choice, another shop goes to it as the first one does.
func TestAnotherShopGoesToTheChoiceOfThePlan(t *testing.T) {
	t.Setenv("MC_CNPJ_PROVIDER", "")
	e := setup(t)
	owner := e.login("a@exemplo.test")
	company := e.seen(owner).Companies[0].ID
	e.allow("a@exemplo.test", 3)
	if out := e.person(201, "POST", "/stores", newShopBody("chave-0001", company, "PF", "", "Loja Dois", "Norte"), owner); strings.Contains(out, "next") {
		t.Fatalf("with the choice off: %s", out)
	}
	e.exec(`UPDATE platform_default SET value = value || '{"choosePlanAtSignup": true}' WHERE key = 'commercial'`)
	if out := e.person(201, "POST", "/stores", newShopBody("chave-0002", company, "PF", "", "Loja Três", "Sul"), owner); !strings.Contains(out, `"next":"/painel/plano?escolher=1"`) {
		t.Fatalf("with the choice on: %s", out)
	}
}
