package httpapi_test

import (
	"context"
	"encoding/json"
	"net/http"
	"os"
	"regexp"
	"slices"
	"strings"
	"testing"
)

// The shop's guide and its curation (decision 0059). Everything published here is synthetic and marked [TESTE]: it
// exists only in a database created and dropped by the test.

type guideEnv struct {
	*env
	boss, author, legal, technical, publisher, viewer, analyst, owner, other, attendant *http.Cookie
	ids                                                                                 map[string]string
}

func (e *env) administrator(email, profile string) (*http.Cookie, string) {
	e.t.Helper()
	e.newUser(email)
	e.exec(`INSERT INTO platform_admin (user_id, role) SELECT id, $2 FROM app_user WHERE email = $1`, email, profile)
	var id string
	if err := e.admin.QueryRow(context.Background(), `SELECT id::text FROM app_user WHERE email = $1`, email).Scan(&id); err != nil {
		e.t.Fatal(err)
	}
	return adminCookie(e.t, e, email), id
}

func newGuideEnv(t *testing.T) guideEnv {
	t.Helper()
	t.Setenv("MC_FEATURE_GUIDE", "on")
	e := setup(t)
	g := guideEnv{env: e, ids: map[string]string{}}
	for name, c := range map[string]**http.Cookie{"boss": &g.boss, "author": &g.author, "legal": &g.legal, "technical": &g.technical,
		"publisher": &g.publisher, "viewer": &g.viewer, "analyst": &g.analyst} {
		profile := map[string]string{"viewer": "VIEWER", "analyst": "ANALYST"}[name]
		if profile == "" {
			profile = "ADMIN"
		}
		*c, g.ids[name] = e.administrator(name+"@exemplo.test", profile)
	}
	for name, role := range map[string]string{"author": "AUTHOR", "legal": "REVIEWER_LEGAL", "technical": "REVIEWER_TECHNICAL", "publisher": "PUBLISHER"} {
		g.adm(g.boss, "PUT", "/people/"+g.ids[name]+"/roles", map[string]any{"roles": []string{role}}, 204)
	}
	g.owner, g.other, g.attendant = e.login("a@exemplo.test"), e.login("b@exemplo.test"), e.login("atendente@exemplo.test")
	return g
}

// adm calls the curation and answers the body.
func (g guideEnv) adm(c *http.Cookie, method, path string, body any, want int) map[string]any {
	g.t.Helper()
	raw := ""
	if body != nil {
		b, _ := json.Marshal(body)
		raw = string(b)
	} else if method != "GET" && method != "DELETE" {
		raw = "{}"
	}
	w := g.do(method, "/api/v1/admin/guide"+path, raw, c)
	if w.Code != want {
		g.t.Fatalf("%s %s %s: %d %s, want %d", method, path, raw, w.Code, w.Body, want)
	}
	out := map[string]any{}
	_ = json.Unmarshal(w.Body.Bytes(), &out)
	return out
}

func (g guideEnv) shop(c *http.Cookie, method, path, body string, want int) string {
	g.t.Helper()
	w := g.do(method, "/api/v1/shop/guide"+path, body, c)
	if w.Code != want {
		g.t.Fatalf("%s guide%s %s: %d %s, want %d", method, path, body, w.Code, w.Body, want)
	}
	return w.Body.String()
}

// source records a synthetic source and, when verified, has a reviewer check it.
func (g guideEnv) source(nature string, verified bool) string {
	g.t.Helper()
	id := g.adm(g.author, "POST", "/sources", map[string]any{"authority": "[TESTE] Órgão", "title": "[TESTE] Documento " + nature,
		"url": "https://www.gov.br/teste-sintetico", "sphere": "FEDERAL", "nature": nature}, 200)["id"].(string)
	if verified {
		g.check(id, "VERIFIED", "ACTIVE")
	}
	return id
}

func (g guideEnv) check(id, verification, status string) {
	g.t.Helper()
	g.adm(g.legal, "PUT", "/sources/"+id+"/check", map[string]any{"verification": verification, "status": status, "evidence": "conferência sintética de teste"}, 204)
}

func synthetic(title, source, category string) map[string]any {
	return map[string]any{"theme": "ALERGENICOS", "title": "[TESTE] " + title, "question": "Pergunta de teste?", "summary": "Resposta de teste.",
		"context": "Contexto de teste.", "todo": "Ação de teste.", "reason": "Motivo de teste.", "caveat": "Conteúdo sintético, só para teste.",
		"action": "REVIEW_ALLERGENS", "places": []string{"INGREDIENT", "PUBLICATION"}, "reviewBy": "2099-01-01", "checklist": []string{"Item?"},
		"claims":        []any{map[string]any{"text": "Afirmação sintética.", "category": category, "sources": []any{map[string]any{"id": source, "provision": "item 1"}}}},
		"applicability": map[string]any{"activities": []string{"ALIMENTO_PREPARADO"}}}
}

type topicView struct {
	Revision int
	Versions []struct {
		ID, State, Hidden string
		Version           int
		Content           struct{ Title string }
		Reviews           []struct{ Decision string }
	}
}

func (g guideEnv) topic(id string) (t topicView) {
	g.t.Helper()
	b, _ := json.Marshal(g.adm(g.viewer, "GET", "/topics/"+id, nil, 200))
	if err := json.Unmarshal(b, &t); err != nil {
		g.t.Fatal(err)
	}
	return t
}

// published takes a topic from nothing to published with three different people.
func (g guideEnv) published(slug string, content map[string]any) (topic, version string) {
	g.t.Helper()
	topic = g.adm(g.author, "POST", "/topics", map[string]any{"slug": slug, "content": content}, 200)["id"].(string)
	version = g.adm(g.author, "POST", "/topics/"+topic+"/submit", map[string]any{"revision": 1}, 200)["id"].(string)
	g.adm(g.technical, "POST", "/versions/"+version+"/review", map[string]any{"kind": "TECHNICAL", "decision": "APPROVED"}, 204)
	g.adm(g.publisher, "POST", "/versions/"+version+"/publish", nil, 204)
	return topic, version
}

func (g guideEnv) profile(c *http.Cookie, activity string) {
	g.t.Helper()
	g.shop(c, "PUT", "/profile", `{"activity":"`+activity+`","packaging":"EMBALADO_NA_HORA","uf":"MS","city":"Campo Grande"}`, 204)
}

type guideOverviewView struct {
	Actions []struct {
		Item, Slug, Category, Applicability string
		Version                             int
	}
	Updates []struct {
		Slug      string
		Withdrawn bool
		Version   int
	}
	Progress struct{ Read, Total int }
}

func (g guideEnv) overview(c *http.Cookie) (o guideOverviewView) {
	g.t.Helper()
	if err := json.Unmarshal([]byte(g.shop(c, "GET", "", "", 200)), &o); err != nil {
		g.t.Fatal(err)
	}
	return o
}

var holes = regexp.MustCompile(`\{[^}]+\}`)

// Off by default: every route of the guide answers 404, to anyone, and nothing else speaks of it.
func TestGuideIsOffByDefault(t *testing.T) {
	t.Setenv("MC_FEATURE_GUIDE", "")
	e := setup(t)
	owner := e.login("a@exemplo.test")
	admin, _ := e.administrator("boss@exemplo.test", "ADMIN")
	routes := guideRoutes(t)
	if len(routes) < 19 {
		t.Fatalf("routes of the guide: %v", routes)
	}
	for _, r := range routes {
		for who, c := range map[string]*http.Cookie{"anonymous": nil, "owner": owner, "admin": admin} {
			if w := e.do(r[0], holes.ReplaceAllString(r[1], "00000000-0000-0000-0000-000000000000"), `{}`, c); w.Code != 404 {
				t.Errorf("%s %s as %s: %d", r[0], r[1], who, w.Code)
			}
		}
	}
	for path, c := range map[string]*http.Cookie{"/api/v1/shop/lifecycle": owner, "/api/v1/admin/me": admin} {
		if w := e.do("GET", path, "", c); w.Code != 200 || strings.Contains(w.Body.String(), `"guide"`) {
			t.Errorf("%s: %d %s", path, w.Code, w.Body)
		}
	}
	for _, page := range []string{"/painel/guia", "/admin/guia"} {
		if w := e.do("GET", page, "", owner); w.Code != 404 {
			t.Errorf("%s: %d", page, w.Code)
		}
	}
}

func guideRoutes(t *testing.T) (out [][2]string) {
	t.Helper()
	for _, line := range routeLines(t) {
		f := strings.Fields(line)
		if len(f) == 3 && (strings.HasPrefix(f[2], "/api/v1/shop/guide") || strings.HasPrefix(f[2], "/api/v1/admin/guide")) {
			out = append(out, [2]string{f[1], f[2]})
		}
	}
	return out
}

// REG-10, REG-T05: who may reach the guide of a shop, and the isolation between shops.
func TestGuideAccessAndIsolation(t *testing.T) {
	g := newGuideEnv(t)
	g.published("teste-um", synthetic("Um", g.source("ORIENTACAO_OFICIAL", true), "OFFICIAL"))
	g.newUser("producao@exemplo.test")
	g.exec(`INSERT INTO membership (user_id, tenant_id, role) SELECT id, $1, 'PRODUCTION' FROM app_user WHERE email = 'producao@exemplo.test'`, g.env.ids["a"])
	producer := g.login("producao@exemplo.test")
	_, link := g.askLink("a", "+5581911112222")
	account, customer := g.enter(link)
	for _, r := range guideRoutes(t) {
		path := holes.ReplaceAllString(r[1], "teste-um")
		if strings.Contains(r[1], "/admin/") {
			// No session of a shop or of a buyer reaches the curation.
			for who, c := range map[string]*http.Cookie{"anonymous": nil, "owner": g.owner, "buyer": customer, "account": account} {
				if w := g.do(r[0], path, `{}`, c); w.Code != 401 {
					t.Errorf("%s %s as %s: %d", r[0], path, who, w.Code)
				}
			}
			continue
		}
		for who, c := range map[string]*http.Cookie{"anonymous": nil, "buyer": customer, "account": account, "platform admin": g.boss} {
			if w := g.do(r[0], path, `{}`, c); w.Code != 401 {
				t.Errorf("%s %s as %s: %d %s", r[0], path, who, w.Code, w.Body)
			}
		}
		if w := g.do(r[0], path, `{}`, producer); w.Code != 403 {
			t.Errorf("%s %s as production: %d", r[0], path, w.Code)
		}
		if w := g.do(r[0], path, `{}`, g.owner, "X-Shop", g.env.ids["b"]); w.Code != 403 || !strings.Contains(w.Body.String(), "SHOP_ACCESS") {
			t.Errorf("%s %s pointing at another shop: %d %s", r[0], path, w.Code, w.Body)
		}
	}
	// The attendant reads and keeps their own progress; what the shop is, only the owner says.
	g.shop(g.attendant, "PUT", "/profile", `{"activity":"NAO_ALIMENTO"}`, 403)
	g.profile(g.owner, "ALIMENTO_PREPARADO")
	item := g.overview(g.owner).Actions[0]
	if item.Slug != "teste-um" || item.Applicability != "APPLIES" {
		t.Fatalf("actions of A: %+v", item)
	}
	g.shop(g.owner, "POST", "/state", `{"item":"`+item.Item+`","action":"read","version":1}`, 204)
	if p := g.overview(g.owner).Progress; p.Read != 1 || p.Total != 1 {
		t.Fatalf("owner: %+v", p)
	}
	// Progress is of the person in the shop; the profile is of the shop; another shop sees neither.
	if p := g.overview(g.attendant).Progress; p.Read != 0 {
		t.Errorf("attendant inherited the owner's reading: %+v", p)
	}
	if got := g.overview(g.other); got.Progress.Read != 0 || got.Actions[len(got.Actions)-1].Applicability != "UNKNOWN" {
		t.Errorf("shop B: %+v", got)
	}
	if body := g.shop(g.other, "GET", "", "", 200); strings.Contains(body, "Campo Grande") {
		t.Errorf("shop B sees the profile of A: %s", body)
	}
	if n := g.count(`SELECT count(*) FROM guide_progress WHERE tenant_id = $1`, g.env.ids["b"]); n != 0 {
		t.Errorf("progress of B: %d", n)
	}
	// Nothing of the curation travels to a shop.
	detail := g.shop(g.owner, "GET", "/topics/teste-um", "", 200)
	for _, internal := range []string{"authors", "reviews", "evidence", g.ids["author"], "author@exemplo.test"} {
		if strings.Contains(detail, internal) {
			t.Errorf("the shop reads %q: %s", internal, detail)
		}
	}
	// A report keeps no one's data, and no shop reads what was reported.
	g.shop(g.owner, "POST", "/topics/teste-um/feedback", `{"version":1,"kind":"OUTDATED","comment":"ligar (81) 99999-1234 maria@exemplo.test"}`, 204)
	var comment string
	if err := g.env.admin.QueryRow(context.Background(), `SELECT comment FROM guide_feedback`).Scan(&comment); err != nil {
		t.Fatal(err)
	}
	if strings.Contains(comment, "99999") || strings.Contains(comment, "maria") {
		t.Errorf("feedback kept personal data: %q", comment)
	}
}

// GOV-T01, GOV-T03: roles apart, no skipping of the review, immutable versions.
func TestGuideWorkflowKeepsPeopleApart(t *testing.T) {
	g := newGuideEnv(t)
	source := g.source("ORIENTACAO_OFICIAL", false)
	content := synthetic("Fluxo", source, "OFFICIAL")

	// Without an editorial role nobody writes: neither the administrator, nor the analyst, nor the read-only profile,
	// which receives none.
	for who, c := range map[string]*http.Cookie{"admin": g.boss, "analyst": g.analyst, "viewer": g.viewer, "reviewer": g.legal, "publisher": g.publisher} {
		w := g.do("POST", "/api/v1/admin/guide/topics", `{"slug":"x","content":{"theme":"ALERGENICOS"}}`, c)
		if w.Code != 403 {
			t.Errorf("%s created a draft: %d %s", who, w.Code, w.Body)
		}
	}
	g.adm(g.boss, "PUT", "/people/"+g.ids["viewer"]+"/roles", map[string]any{"roles": []string{"AUTHOR"}}, 409)
	g.adm(g.analyst, "PUT", "/people/"+g.ids["analyst"]+"/roles", map[string]any{"roles": []string{"PUBLISHER"}}, 403)
	// Even a grant written by hand does not make the read-only profile write.
	g.exec(`INSERT INTO guide_role (user_id, role) VALUES ($1, 'AUTHOR')`, g.ids["viewer"])
	g.adm(g.viewer, "POST", "/topics", map[string]any{"slug": "x", "content": content}, 403)
	g.adm(g.viewer, "GET", "", nil, 200)

	topic := g.adm(g.author, "POST", "/topics", map[string]any{"slug": "fluxo", "content": content}, 200)["id"].(string)
	g.adm(g.author, "POST", "/topics", map[string]any{"slug": "fluxo", "content": content}, 400)
	version := g.adm(g.author, "POST", "/topics/"+topic+"/submit", map[string]any{"revision": 1}, 200)["id"].(string)
	// Nothing is skipped: not approved, it does not go out; the author neither reviews nor publishes, even with the role.
	g.adm(g.publisher, "POST", "/versions/"+version+"/publish", nil, 409)
	g.adm(g.boss, "PUT", "/people/"+g.ids["author"]+"/roles", map[string]any{"roles": []string{"AUTHOR", "REVIEWER_TECHNICAL", "PUBLISHER"}}, 204)
	g.adm(g.author, "POST", "/versions/"+version+"/review", map[string]any{"kind": "TECHNICAL", "decision": "APPROVED"}, 403)
	// A legal review alone does not satisfy food content, and a reviewer reviews only their kind.
	g.adm(g.legal, "POST", "/versions/"+version+"/review", map[string]any{"kind": "TECHNICAL", "decision": "APPROVED"}, 403)
	g.adm(g.legal, "POST", "/versions/"+version+"/review", map[string]any{"kind": "LEGAL", "decision": "APPROVED"}, 204)
	if s := g.topic(topic).Versions[0].State; s != "IN_REVIEW" {
		t.Fatalf("approved without the technical review: %s", s)
	}
	g.adm(g.technical, "POST", "/versions/"+version+"/review", map[string]any{"kind": "TECHNICAL", "decision": "APPROVED"}, 204)
	g.adm(g.author, "POST", "/versions/"+version+"/publish", nil, 403)
	g.adm(g.technical, "POST", "/versions/"+version+"/publish", nil, 403)
	// Editing after the approval sets the version aside.
	g.adm(g.author, "PUT", "/topics/"+topic+"/draft", map[string]any{"revision": 1, "content": content}, 204)
	g.adm(g.author, "PUT", "/topics/"+topic+"/draft", map[string]any{"revision": 1, "content": content}, 409)
	g.adm(g.publisher, "POST", "/versions/"+version+"/publish", nil, 409)
	if s := g.topic(topic).Versions[0].State; s != "ARCHIVED" {
		t.Fatalf("after editing: %s", s)
	}
	content["changeNote"] = "Ajuste de teste"
	version = g.adm(g.author, "POST", "/topics/"+topic+"/submit", map[string]any{"revision": 2}, 200)["id"].(string)
	g.adm(g.technical, "POST", "/versions/"+version+"/review", map[string]any{"kind": "TECHNICAL", "decision": "CHANGES"}, 400)
	g.adm(g.technical, "POST", "/versions/"+version+"/review", map[string]any{"kind": "TECHNICAL", "decision": "CHANGES", "note": "Falta a ressalva"}, 204)
	g.adm(g.publisher, "POST", "/versions/"+version+"/publish", nil, 409)
	g.adm(g.author, "PUT", "/topics/"+topic+"/draft", map[string]any{"revision": 2, "content": content}, 204)
	version = g.adm(g.author, "POST", "/topics/"+topic+"/submit", map[string]any{"revision": 3}, 200)["id"].(string)
	g.adm(g.technical, "POST", "/versions/"+version+"/review", map[string]any{"kind": "TECHNICAL", "decision": "APPROVED"}, 204)
	// The source was never verified: approved is not enough.
	g.adm(g.publisher, "POST", "/versions/"+version+"/publish", nil, 409)
	g.check(source, "VERIFIED", "ACTIVE")
	g.adm(g.publisher, "POST", "/versions/"+version+"/publish", nil, 204)
	g.adm(g.publisher, "POST", "/versions/"+version+"/publish", nil, 409)

	// What was published cannot be rewritten by the application, not even in the platform role.
	ctx := context.Background()
	for _, sql := range []string{`UPDATE guide_version SET content = '{}'`, `DELETE FROM guide_version`, `UPDATE guide_review SET decision = 'APPROVED'`, `DELETE FROM guide_review`, `UPDATE guide_source SET url = 'https://www.gov.br/outro'`} {
		for _, role := range []string{"mc_app", "mc_platform"} {
			tx, err := g.pool.Begin(ctx)
			if err != nil {
				t.Fatal(err)
			}
			if _, err := tx.Exec(ctx, "SET LOCAL ROLE "+role); err != nil {
				t.Fatal(err)
			}
			if _, err := tx.Exec(ctx, sql); err == nil || !strings.Contains(err.Error(), "permission denied") {
				t.Errorf("%s may run %s: %v", role, sql, err)
			}
			tx.Rollback(ctx)
		}
	}
	// Who did what is written down.
	var actions []string
	if err := g.env.admin.QueryRow(ctx, `SELECT array_agg(DISTINCT action) FROM platform_audit_log WHERE action LIKE 'GUIDE%'`).Scan(&actions); err != nil {
		t.Fatal(err)
	}
	for _, want := range []string{"GUIDE_ROLES", "GUIDE_SOURCE_ADD", "GUIDE_SOURCE_CHECK", "GUIDE_CREATE", "GUIDE_DRAFT", "GUIDE_SUBMIT", "GUIDE_REVIEW", "GUIDE_PUBLISH"} {
		if !slices.Contains(actions, want) {
			t.Errorf("no audit of %s: %v", want, actions)
		}
	}
}

// GOV-T04, GOV-T06, REG-T02, REG-T09: expiry, source, withdrawal, new version and rollback.
func TestGuideVisibilityWithdrawalAndRollback(t *testing.T) {
	g := newGuideEnv(t)
	g.profile(g.owner, "ALIMENTO_PREPARADO")
	source := g.source("ORIENTACAO_OFICIAL", true)
	topic := g.adm(g.author, "POST", "/topics", map[string]any{"slug": "ciclo", "content": synthetic("Ciclo 1", source, "OFFICIAL")}, 200)["id"].(string)
	// A draft, a version in review and an approved one are nothing to a shop.
	hidden := func(when string) {
		t.Helper()
		g.shop(g.owner, "GET", "/topics/ciclo", "", 404)
		if body := g.shop(g.owner, "GET", "/topics", "", 200); strings.Contains(body, "Ciclo") {
			t.Errorf("%s in the library: %s", when, body)
		}
	}
	hidden("draft")
	first := g.adm(g.author, "POST", "/topics/"+topic+"/submit", map[string]any{"revision": 1}, 200)["id"].(string)
	hidden("in review")
	g.adm(g.technical, "POST", "/versions/"+first+"/review", map[string]any{"kind": "TECHNICAL", "decision": "APPROVED"}, 204)
	hidden("approved")
	g.adm(g.publisher, "POST", "/versions/"+first+"/publish", nil, 204)
	if body := g.shop(g.owner, "GET", "/topics/ciclo", "", 200); !strings.Contains(body, `"available":true`) || !strings.Contains(body, "teste-sintetico") ||
		!strings.Contains(body, `"publishedOn"`) || !strings.Contains(body, `"checkedOn"`) || !strings.Contains(body, `"provision":"item 1"`) {
		t.Fatalf("published: %s", body)
	}
	gone := func(when string, withdrawn bool) {
		t.Helper()
		body := g.shop(g.owner, "GET", "/topics/ciclo", "", 200)
		if !strings.Contains(body, `"available":false`) || strings.Contains(body, "Ciclo") || !strings.Contains(body, "indisponível") {
			t.Errorf("%s: %s", when, body)
		}
		if strings.Contains(body, `"withdrawn":true`) != withdrawn {
			t.Errorf("%s withdrawn: %s", when, body)
		}
		for _, path := range []string{"", "/topics", "/topics?q=ciclo", "/context?place=PUBLICATION"} {
			if got := g.shop(g.owner, "GET", path, "", 200); strings.Contains(got, "Ciclo") && !(path == "" && withdrawn) {
				t.Errorf("%s still in %s: %s", when, path, got)
			}
		}
	}
	// A source that stops holding hides the text at once, and comes back with the check.
	g.check(source, "UNCERTAIN", "ACTIVE")
	gone("source uncertain", false)
	if v := g.topic(topic).Versions[0]; v.Hidden != "SOURCE" {
		t.Errorf("hidden: %q", v.Hidden)
	}
	g.check(source, "VERIFIED", "ACTIVE")
	g.shop(g.owner, "GET", "/topics/ciclo", "", 200)
	// Expired.
	g.exec(`UPDATE guide_version SET content = jsonb_set(content, '{reviewBy}', '"2000-01-01"') WHERE id = $1`, first)
	gone("expired", false)
	g.exec(`UPDATE guide_version SET content = jsonb_set(content, '{reviewBy}', '"2099-01-01"') WHERE id = $1`, first)

	// A new version supersedes; the person who had read is told what changed.
	var id string
	for _, a := range g.overview(g.owner).Actions {
		if a.Slug == "ciclo" {
			id = a.Item
		}
	}
	g.shop(g.owner, "POST", "/state", `{"item":"`+id+`","action":"read","version":1}`, 204)
	second := synthetic("Ciclo 2", source, "OFFICIAL")
	g.adm(g.author, "PUT", "/topics/"+topic+"/draft", map[string]any{"revision": 1, "content": second}, 204)
	g.adm(g.author, "POST", "/topics/"+topic+"/submit", map[string]any{"revision": 2}, 400) // what changed is required
	second["changeNote"] = "Texto de teste revisto"
	g.adm(g.author, "PUT", "/topics/"+topic+"/draft", map[string]any{"revision": 2, "content": second}, 204)
	next := g.adm(g.author, "POST", "/topics/"+topic+"/submit", map[string]any{"revision": 3}, 200)["id"].(string)
	g.adm(g.technical, "POST", "/versions/"+next+"/review", map[string]any{"kind": "TECHNICAL", "decision": "APPROVED"}, 204)
	g.adm(g.publisher, "POST", "/versions/"+next+"/publish", nil, 204)
	o := g.overview(g.owner)
	if len(o.Updates) != 1 || o.Updates[0].Version != 2 || o.Progress.Read != 0 {
		t.Fatalf("after the new version: %+v", o)
	}
	g.shop(g.owner, "POST", "/state", `{"item":"`+id+`","action":"read","version":1}`, 409) // the old one
	g.shop(g.owner, "POST", "/state", `{"item":"`+id+`","action":"read","version":2}`, 204)

	// Emergency withdrawal: by the administrator too, with a reason, and no cache keeps it.
	g.adm(g.analyst, "POST", "/versions/"+next+"/withdraw", map[string]any{"reason": "teste de retirada"}, 403)
	g.adm(g.boss, "POST", "/versions/"+next+"/withdraw", map[string]any{"reason": ""}, 400)
	g.adm(g.boss, "POST", "/versions/"+next+"/withdraw", map[string]any{"reason": "teste de retirada"}, 204)
	gone("withdrawn", true)
	if o := g.overview(g.owner); len(o.Updates) != 1 || !o.Updates[0].Withdrawn {
		t.Errorf("who read is not told: %+v", o.Updates)
	}
	if w := g.do("GET", "/api/v1/shop/guide/topics/ciclo", "", g.owner); w.Header().Get("Cache-Control") != "no-store" {
		t.Errorf("cache: %q", w.Header().Get("Cache-Control"))
	}

	// Rollback: refused while it no longer holds; valid, it goes through review and publication again.
	g.check(source, "VERIFIED", "SUPERSEDED")
	g.adm(g.author, "POST", "/versions/"+first+"/restore", map[string]any{"changeNote": "volta de teste"}, 409)
	g.check(source, "VERIFIED", "ACTIVE")
	g.adm(g.publisher, "POST", "/versions/"+first+"/restore", map[string]any{"changeNote": "volta de teste"}, 403)
	back := g.adm(g.author, "POST", "/versions/"+first+"/restore", map[string]any{"changeNote": "volta de teste"}, 200)["id"].(string)
	gone("restored, not yet published", true)
	g.adm(g.technical, "POST", "/versions/"+back+"/review", map[string]any{"kind": "TECHNICAL", "decision": "APPROVED"}, 204)
	g.adm(g.publisher, "POST", "/versions/"+back+"/publish", nil, 204)
	if body := g.shop(g.owner, "GET", "/topics/ciclo", "", 200); !strings.Contains(body, "Ciclo 1") || !strings.Contains(body, `"version":3`) {
		t.Errorf("restored: %s", body)
	}
}

// REG-T01, REG-T03, REG-T04, REG-T07: context, applicability and that reading changes nothing of the catalog.
func TestGuideContextProgressAndDomain(t *testing.T) {
	g := newGuideEnv(t)
	source := g.source("ORIENTACAO_OFICIAL", true)
	g.published("preparo", synthetic("Preparo", source, "OFFICIAL"))
	other := synthetic("Outro ramo", source, "PRACTICE")
	other["applicability"] = map[string]any{"activities": []string{"NAO_ALIMENTO"}}
	g.published("outro-ramo", other)
	city := synthetic("Outra cidade", source, "PRACTICE")
	city["applicability"] = map[string]any{"activities": []string{"ALIMENTO_PREPARADO"}, "cities": []string{"PE/Recife"}}
	g.published("outra-cidade", city)

	// The shop saves a menu with options whose allergens nobody reviewed.
	menu := reviewed(t)
	for _, options := range menu.Options {
		options[0].Reviewed = false
	}
	g.catalog("PUT", "", map[string]any{"revision": 0, "document": menu}, g.owner, 200)
	snapshot := func() string {
		var s string
		if err := g.env.admin.QueryRow(context.Background(), `SELECT md5(string_agg(t::text, '' ORDER BY t::text)) FROM catalog t`).Scan(&s); err != nil {
			t.Fatal(err)
		}
		return s
	}
	before := snapshot()

	// Nothing said: what depends on it is undetermined, a city rule is not shown.
	list := g.shop(g.owner, "GET", "/topics", "", 200)
	if !strings.Contains(list, "Preparo") || !strings.Contains(list, `"applicability":"UNKNOWN"`) || strings.Contains(list, "Outra cidade") {
		t.Fatalf("unknown profile: %s", list)
	}
	g.profile(g.owner, "NAO_ALIMENTO")
	if list = g.shop(g.owner, "GET", "/topics", "", 200); strings.Contains(list, "Preparo") || !strings.Contains(list, "Outro ramo") {
		t.Fatalf("not food: %s", list)
	}
	g.profile(g.owner, "ALIMENTO_PREPARADO")
	list = g.shop(g.owner, "GET", "/topics", "", 200)
	if !strings.Contains(list, "Preparo") || strings.Contains(list, "Outro ramo") || strings.Contains(list, "Outra cidade") {
		t.Fatalf("food: %s", list)
	}
	// A version that only does not apply is not called unavailable.
	g.shop(g.owner, "GET", "/topics/outro-ramo", "", 404)
	if got := g.shop(g.owner, "GET", "/topics?q=PREPARO&theme=ALERGENICOS&sphere=FEDERAL", "", 200); !strings.Contains(got, "Preparo") {
		t.Errorf("search: %s", got)
	}
	if got := g.shop(g.owner, "GET", "/topics?q=inexistente", "", 200); !strings.Contains(got, `"items":[]`) {
		t.Errorf("search: %s", got)
	}

	// The pending review comes from the catalog, first, as a rule of the platform; never more than three actions.
	o := g.overview(g.owner)
	if len(o.Actions) < 2 || len(o.Actions) > 3 || o.Actions[0].Item != "sys:allergens" || o.Actions[0].Category != "PLATFORM" {
		t.Fatalf("actions: %+v", o.Actions)
	}
	context := func(place string) string { return g.shop(g.owner, "GET", "/context?place="+place, "", 200) }
	if got := context("PUBLICATION"); !strings.Contains(got, "sys:allergens") || !strings.Contains(got, "Preparo") {
		t.Errorf("publication: %s", got)
	}
	if got := context("SHEET"); !strings.Contains(got, `"cards":[]`) {
		t.Errorf("sheet: %s", got)
	}
	g.shop(g.owner, "GET", "/context?place=VITRINE", "", 400)

	// Later and dismiss only quiet the card.
	id, pending := o.Actions[1].Item, o.Actions[0].Version
	state := func(item, action string, version, want int) {
		t.Helper()
		b, _ := json.Marshal(map[string]any{"item": item, "action": action, "version": version})
		g.shop(g.owner, "POST", "/state", string(b), want)
	}
	state(id, "open", 1, 204)
	state(id, "follow", 1, 204)
	state(id, "snooze", 1, 204)
	state("sys:allergens", "read", pending, 404) // reading never reviews
	state("sys:allergens", "dismiss", pending, 204)
	if got := context("PUBLICATION"); !strings.Contains(got, `"cards":[]`) {
		t.Errorf("put aside: %s", got)
	}
	// Later ends; dismissed stays until there is something new.
	g.exec(`UPDATE guide_progress SET snoozed_until = now() - interval '1 minute'`)
	if got := context("PUBLICATION"); !strings.Contains(got, "Preparo") || strings.Contains(got, "sys:allergens") {
		t.Errorf("after the snooze: %s", got)
	}
	state(id, "read", 1, 204)
	state(id, "unread", 1, 204)
	state(id, "read", 1, 204)
	if p := g.overview(g.owner).Progress; p.Read != 1 || p.Total != 1 {
		t.Errorf("progress: %+v", p)
	}
	state(id, "apagar", 1, 400)
	state("00000000-0000-0000-0000-000000000000", "read", 1, 404)

	// Reading everything changed nothing of the catalog, and the operation goes on as before: the unreviewed option
	// still keeps the menu from being published, whatever was read.
	if after := snapshot(); after != before {
		t.Error("the guide changed the catalog")
	}
	for _, body := range []string{g.shop(g.owner, "GET", "", "", 200), g.shop(g.owner, "GET", "/topics/preparo", "", 200)} {
		for _, claim := range []string{"compatível", "sem alergênicos", "certificad", "conformidade\":"} {
			if strings.Contains(strings.ToLower(body), claim) {
				t.Errorf("the guide claims %q: %s", claim, body)
			}
		}
	}
	if n := g.count(`SELECT coalesce(sum(n), 0) FROM guide_stat WHERE event IN ('OPENED', 'FOLLOWED', 'SNOOZED', 'READ')`); n < 4 {
		t.Errorf("counts: %d", n)
	}
	if n := g.count(`SELECT count(*) FROM information_schema.columns WHERE table_name = 'guide_stat' AND column_name IN ('tenant_id', 'user_id')`); n != 0 {
		t.Error("the counts are tied to someone")
	}
}

// The switch turns everything off at once, and removing a shop takes what it said.
func TestGuideSwitch(t *testing.T) {
	g := newGuideEnv(t)
	g.overview(g.owner)
	g.exec(`INSERT INTO platform_switch (feature, off) VALUES ('guide', true)`)
	g.shop(g.owner, "GET", "", "", 404)
	g.adm(g.boss, "GET", "", nil, 404)
	if w := g.do("GET", "/api/v1/shop/lifecycle", "", g.owner); strings.Contains(w.Body.String(), `"guide"`) {
		t.Errorf("menu while off: %s", w.Body)
	}
	g.exec(`DELETE FROM platform_switch`)
	g.overview(g.owner)
}

func routeLines(t *testing.T) []string {
	t.Helper()
	raw, err := os.ReadFile("testdata/routes.txt")
	if err != nil {
		t.Fatal(err)
	}
	return strings.Split(strings.TrimSpace(string(raw)), "\n")
}

// E-V2-11: nobody grants themselves a part, addresses of colleagues are for who manages them, the manager's allergen
// warning is the owner's, reports are kept apart by the database and triaged by someone with a role.
func TestGuideSegregationAndWhoSeesWhat(t *testing.T) {
	g := newGuideEnv(t)
	g.adm(g.boss, "PUT", "/people/"+g.ids["boss"]+"/roles", map[string]any{"roles": []string{"PUBLISHER"}}, 409)
	if n := g.count(`SELECT count(*) FROM guide_role WHERE user_id = $1`, g.ids["boss"]); n != 0 {
		t.Errorf("granted to oneself: %d", n)
	}

	mails := func(c *http.Cookie) string {
		raw, _ := json.Marshal(g.adm(c, "GET", "", nil, 200)["people"])
		return string(raw)
	}
	if !strings.Contains(mails(g.boss), "legal@exemplo.test") {
		t.Error("the administrator cannot tell who is who")
	}
	if got := mails(g.analyst); strings.Contains(got, "legal@exemplo.test") || !strings.Contains(got, "analyst@exemplo.test") {
		t.Errorf("addresses shown to an analyst: %s", got)
	}

	// A catalog with something unreviewed: the card is for who can solve it.
	doc := reviewed(t)
	for _, options := range doc.Options {
		for i := range options {
			options[i].Reviewed = false
		}
	}
	g.catalog("PUT", "", map[string]any{"revision": 0, "document": doc}, g.owner, 200)
	if !strings.Contains(g.shop(g.owner, "GET", "", "", 200), "sys:allergens") {
		t.Fatal("the owner has no allergen card")
	}
	for _, path := range []string{"", "/context?place=PRODUCT"} {
		if strings.Contains(g.shop(g.attendant, "GET", path, "", 200), "sys:allergens") {
			t.Errorf("the attendant was shown the owner's warning at %q", path)
		}
	}
	g.shop(g.attendant, "POST", "/state", `{"item":"sys:allergens","version":1,"action":"dismiss"}`, 404)

	source := g.source("ORIENTACAO_OFICIAL", true)
	ahead := synthetic("Segregação", source, "OFFICIAL")
	ahead["legalFrom"] = "2099-01-01"
	g.published("segregacao", ahead)
	// A rule with a date of its own ahead reaches the shop with that date, so that it is said as a future change.
	if got := g.shop(g.owner, "GET", "/topics/segregacao", "", 200); !strings.Contains(got, `"legalFrom":"2099-01-01"`) {
		t.Errorf("the future date is lost: %s", got)
	}
	g.shop(g.owner, "POST", "/topics/segregacao/feedback", `{"version":1,"kind":"OUTDATED","comment":"conferir"}`, 204)
	var report string
	if err := g.env.admin.QueryRow(context.Background(), `SELECT id::text FROM guide_feedback`).Scan(&report); err != nil {
		t.Fatal(err)
	}
	g.adm(g.boss, "PUT", "/feedback/"+report, map[string]any{"note": "x"}, 403)
	g.adm(g.legal, "PUT", "/feedback/"+report, map[string]any{"note": "visto"}, 204)
	if n := g.count(`SELECT count(*) FROM guide_feedback WHERE status = 'TRIAGED' AND triaged_by = $1`, g.ids["legal"]); n != 1 {
		t.Errorf("triage: %d", n)
	}

	// The database refuses a report written in another shop's name, whatever the program asks.
	ctx := context.Background()
	tx, err := g.pool.Begin(ctx)
	if err != nil {
		t.Fatal(err)
	}
	defer tx.Rollback(ctx)
	if _, err := tx.Exec(ctx, `SELECT set_config('app.tenant_id', $1, true)`, g.env.ids["a"]); err != nil {
		t.Fatal(err)
	}
	if _, err := tx.Exec(ctx, `INSERT INTO guide_feedback (tenant_id, topic_id, version, kind) SELECT $1, id, 1, 'USEFUL' FROM guide_topic`, g.env.ids["b"]); err == nil || !strings.Contains(err.Error(), "row-level security") {
		t.Errorf("another shop's report: %v", err)
	}
}

// A part taken back stops counting at the next request.
func TestAGuideRoleTakenBackStopsAtOnce(t *testing.T) {
	g := newGuideEnv(t)
	source := g.source("ORIENTACAO_OFICIAL", true)
	topic := g.adm(g.author, "POST", "/topics", map[string]any{"slug": "retirada", "content": synthetic("Retirada", source, "OFFICIAL")}, 200)["id"].(string)
	g.adm(g.boss, "PUT", "/people/"+g.ids["author"]+"/roles", map[string]any{"roles": []string{}}, 204)
	g.adm(g.author, "POST", "/topics/"+topic+"/submit", map[string]any{"revision": 1}, 403)
}
