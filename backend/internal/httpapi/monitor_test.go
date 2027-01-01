package httpapi_test

import (
	"context"
	"errors"
	"testing"
	"testing/fstest"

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
