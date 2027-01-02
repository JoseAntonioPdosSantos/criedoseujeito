package httpapi_test

import (
	"context"
	"errors"
	"net/http"
	"testing"
	"testing/fstest"
	"time"

	"criedoseujeito/api/internal/regmonitor"
)

// The regulatory monitor over fixtures (E-V2-12).

type brokenSource struct{ calls *int }

func (b brokenSource) Fetch(context.Context) ([]regmonitor.Item, error) {
	*b.calls++
	return nil, errors.New("sem resposta")
}

func TestTheMonitorOnlyQueuesForAPerson(t *testing.T) {
	g := newGuideEnv(t)
	ctx := context.Background()
	run := func(body string) regmonitor.Result {
		t.Helper()
		r, err := regmonitor.Run(ctx, g.pool, regmonitor.Fixtures{FS: fstest.MapFS{"a.json": {Data: []byte(body)}}}, 0)
		if err != nil {
			t.Fatal(err)
		}
		return r
	}
	first := `[{"url":"https://www.gov.br/anvisa/teste","title":"[TESTE] Norma","body":"um"},{"url":"https://exemplo.test/x","title":"fora","body":""}]`
	if r := run(first); r != (regmonitor.Result{New: 1, Refused: 1}) {
		t.Fatalf("first: %+v", r)
	}
	if r := run(first); r != (regmonitor.Result{Same: 1, Refused: 1}) {
		t.Fatalf("again: %+v", r)
	}
	if r := run(`[{"url":"https://www.gov.br/anvisa/teste","title":"[TESTE] Norma","body":"dois"}]`); r.New != 1 {
		t.Fatalf("changed: %+v", r)
	}
	if n := g.count(`SELECT count(*) FROM guide_monitor_item WHERE version = 2`); n != 1 {
		t.Errorf("no second version: %d", n)
	}
	if n := g.count(`SELECT count(*) FROM guide_version`) + g.count(`SELECT count(*) FROM guide_topic`); n != 0 {
		t.Errorf("the monitor wrote content: %d", n)
	}

	calls := 0
	for range 3 {
		if _, err := regmonitor.Run(ctx, g.pool, brokenSource{&calls}, 0); err == nil {
			t.Fatal("a broken source passed")
		}
	}
	if calls != 9 {
		t.Errorf("tries: %d", calls)
	}
	if _, err := regmonitor.Run(ctx, g.pool, brokenSource{&calls}, 0); !errors.Is(err, regmonitor.ErrOpen) || calls != 9 {
		t.Errorf("no breaker: %v, %d", err, calls)
	}

	var id string
	if err := g.env.admin.QueryRow(ctx, `SELECT id::text FROM guide_monitor_item ORDER BY version DESC LIMIT 1`).Scan(&id); err != nil {
		t.Fatal(err)
	}
	home := g.adm(g.author, "GET", "", nil, 200)["monitor"].(map[string]any)
	if home["failing"] != true || len(home["items"].([]any)) != 2 {
		t.Errorf("queue: %v", home)
	}
	g.adm(g.viewer, "PUT", "/monitor/"+id, map[string]any{"status": "REVIEWED"}, 403)
	g.adm(g.boss, "PUT", "/monitor/"+id, map[string]any{"status": "REVIEWED"}, 403) // no editorial role
	g.adm(g.author, "PUT", "/monitor/"+id, map[string]any{"status": "PUBLISHED"}, 400)
	g.adm(g.author, "PUT", "/monitor/"+id, map[string]any{"status": "REVIEWED", "note": "vista"}, 204)
	if w := g.do("PUT", "/api/v1/admin/guide/monitor/"+id, `{"status":"REVIEWED"}`, g.owner); w.Code != 401 {
		t.Errorf("a shop: %d", w.Code)
	}
}

// The Radar (decision 0079): coverage per source, a dossier by fixed rules, a person's decision, and only then a
// proposal, which another reviews and a third applies. Synthetic texts only.
func TestRadarFromFixtureToProposal(t *testing.T) {
	g := newGuideEnv(t)
	ctx := context.Background()
	read := func(body string) regmonitor.Result {
		t.Helper()
		r, err := regmonitor.Run(ctx, g.pool, regmonitor.Fixtures{FS: fstest.MapFS{"a.json": {Data: []byte(body)}}}, 0)
		if err != nil {
			t.Fatal(err)
		}
		if _, err := regmonitor.Investigate(ctx, g.pool); err != nil {
			t.Fatal(err)
		}
		return r
	}
	doc := func(body string) string {
		return `[{"source":"RF-03","url":"https://www.gov.br/anvisa/radar","title":"[TESTE] Norma","published":"2027-01-01","body":"` + body + `"},
			{"source":"RF-04","error":"sem resposta"}]`
	}
	if r := read(doc("Declarar soja.")); r.New != 1 || r.Failed != 1 {
		t.Fatalf("first: %+v", r)
	}
	// A partial reading is tried again the same day, and so many times only.
	for i, want := range []bool{true, true, false} {
		due, err := regmonitor.Due(ctx, g.pool, time.Now())
		if err != nil || due != want {
			t.Fatalf("due %d: %v %v", i, due, err)
		}
		read(doc("Declarar soja."))
	}
	if n := g.count(`SELECT count(*) FROM guide_dossier`); n != 1 {
		t.Errorf("dossiers: %d", n)
	}
	radar := func() (sources map[string]map[string]any, first map[string]any) {
		out := g.adm(g.viewer, "GET", "/radar", nil, 200)
		sources = map[string]map[string]any{}
		for _, s := range out["sources"].([]any) {
			sources[s.(map[string]any)["code"].(string)] = s.(map[string]any)
		}
		return sources, out["occurrences"].([]any)[0].(map[string]any)
	}
	sources, o := radar()
	if sources["RF-03"]["lastSuccessAt"] == nil || sources["RF-04"]["lastSuccessAt"] != nil || sources["RF-04"]["lastError"] != "sem resposta" ||
		sources["RF-06"]["lastAttemptAt"] != nil {
		t.Errorf("coverage: %v", sources)
	}
	id, item := o["dossierId"].(string), o["itemId"].(string)
	proposal := map[string]any{"itemId": item, "title": "[TESTE] Mudança", "analysis": "Texto de teste.", "notice": "[TESTE] Revisem.", "allergens": []string{"soja"}}
	g.adm(g.author, "POST", "/regulatory", proposal, 409) // nobody looked at it yet
	g.adm(g.author, "POST", "/radar/"+id+"/confirm", map[string]any{"revision": 1}, 403)
	g.adm(g.viewer, "POST", "/radar/"+id+"/confirm", map[string]any{"revision": 1}, 403)
	g.adm(g.technical, "POST", "/radar/"+id+"/return", map[string]any{"revision": 1}, 400) // why
	g.adm(g.technical, "POST", "/radar/"+id+"/return", map[string]any{"revision": 1, "note": "conferir a edição"}, 204)
	g.adm(g.technical, "POST", "/radar/"+id+"/confirm", map[string]any{"revision": 1}, 409) // an old reading
	g.adm(g.technical, "POST", "/radar/"+id+"/confirm", map[string]any{"revision": 2, "note": "conferido"}, 204)
	g.adm(g.technical, "POST", "/radar/"+id+"/dismiss", map[string]any{"revision": 3, "note": "x"}, 409)
	for _, c := range []*http.Cookie{g.owner, g.attendant, nil} {
		if w := g.do("GET", "/api/v1/admin/guide/radar", "", c); w.Code != 401 {
			t.Errorf("a shop reads the radar: %d", w.Code)
		}
	}
	change := g.adm(g.author, "POST", "/regulatory", proposal, 200)["id"].(string)
	g.adm(g.author, "POST", "/regulatory/"+change+"/impact", nil, 200)
	g.adm(g.technical, "POST", "/regulatory/"+change+"/approve", map[string]any{"version": 2}, 204)
	// Who approved does not apply, even with the publisher's role.
	g.adm(g.boss, "PUT", "/people/"+g.ids["technical"]+"/roles", map[string]any{"roles": []string{"REVIEWER_TECHNICAL", "PUBLISHER"}}, 204)
	g.adm(g.technical, "POST", "/regulatory/"+change+"/activate", map[string]any{"version": 3}, 409)
	// The source changes: what was approved over the old text is not applied.
	read(doc("Declarar soja. Declarar leite."))
	_, o = radar()
	if o["version"] != float64(2) || o["priority"] != "HIGH" || o["status"] != "DRAFT" {
		t.Errorf("changed: %v", o)
	}
	g.adm(g.publisher, "POST", "/regulatory/"+change+"/activate", map[string]any{"version": 3}, 409)
	if n := g.count(`SELECT count(*) FROM guide_version`) + g.count(`SELECT count(*) FROM regulatory_change WHERE status = 'ACTIVE'`); n != 0 {
		t.Errorf("something was published: %d", n)
	}
}
