package httpapi_test

import (
	"context"
	"fmt"
	"io/fs"
	"net/url"
	"os"
	"regexp"
	"strings"
	"testing"
	"time"

	"criedoseujeito/api/internal/growth"
)

// Campaigns (decision 0070): from the person's yes to the simulator, and out again.
func TestCampaignFromYesToSimulation(t *testing.T) {
	t.Setenv("MC_FEATURE_GROWTH", "on")
	e := newGiftEnv(t, false, false)
	var people []person
	for i := range 5 {
		people = append(people, e.person(fmt.Sprintf("+55819444400%02d", i), fmt.Sprintf("p%d@cliente.test", i)))
	}
	post := func(values url.Values, want int) string {
		t.Helper()
		w := e.do("POST", "/painel/campanhas", values.Encode(), e.owner, "Content-Type", "application/x-www-form-urlencoded")
		if w.Code != want {
			t.Fatalf("%v: %d %s, want %d", values, w.Code, w.Body, want)
		}
		return w.Body.String()
	}
	yes := `{"shop":"loja-a","notice":"rascunho-1","granted":true}`
	e.want("PUT", "/marketing", yes, people[0].link, 409)
	e.want("PUT", "/marketing", `{"shop":"loja-b","notice":"rascunho-1","granted":true}`, people[0].account, 404) // a shop the person does not know
	for _, p := range people[:4] {
		e.want("PUT", "/marketing", yes, p.account, 204)
	}
	draft := url.Values{"action": {"draft"}, "segment": {"ALL"}, "subject": {"Novidade"}, "body": {"Temos bolos novos esta semana."}, "days": {"7"}}
	for field, bad := range map[string]string{"body": "chama no zap", "subject": "Para diabéticos"} {
		v := url.Values{}
		for k, x := range draft {
			v[k] = x
		}
		v.Set(field, bad)
		post(v, 422)
	}
	post(draft, 303)
	var id, digest string
	if err := e.admin.QueryRow(context.Background(), `SELECT id::text, digest FROM campaign`).Scan(&id, &digest); err != nil {
		t.Fatal(err)
	}
	approve := url.Values{"action": {"approve"}, "id": {id}, "digest": {digest}, "password": {password}}
	if got := post(approve, 409); !strings.Contains(got, "menos de 5") {
		t.Errorf("small audience: %s", got)
	}
	e.want("PUT", "/marketing", yes, people[4].account, 204)
	wrong := url.Values{"action": {"approve"}, "id": {id}, "digest": {digest}, "password": {"errada"}}
	post(wrong, 401)
	other := url.Values{"action": {"approve"}, "id": {id}, "digest": {strings.Repeat("0", 64)}, "password": {password}}
	post(other, 409)
	post(approve, 303)

	if got := e.want("GET", "/marketing", "", people[0].account, 200); !strings.Contains(got, `"on":true`) {
		t.Errorf("choices: %s", got)
	}
	// The shop never reads who: not in the page, not in the list.
	page := e.do("GET", "/painel/campanhas", "", e.owner).Body.String()
	if strings.Contains(page, "cliente.test") || strings.Contains(page, "5581944400") {
		t.Error("the page names people")
	}
	dir := t.TempDir()
	dispatch := func(now time.Time) int {
		n, err := growth.Dispatch(context.Background(), e.pool, dir, "https://exemplo.test", now)
		if err != nil {
			t.Fatal(err)
		}
		return n
	}
	// One takes it back before it goes.
	e.want("PUT", "/marketing", `{"shop":"loja-a","granted":false}`, people[0].account, 204)
	if n, _ := growth.Dispatch(context.Background(), e.pool, "", "https://exemplo.test", time.Now()); n != 0 {
		t.Error("sent without a channel")
	}
	if n := dispatch(time.Now()); n != 4 {
		t.Fatalf("sent %d, want 4", n)
	}
	if n := dispatch(time.Now()); n != 0 {
		t.Errorf("sent again: %d", n)
	}
	files, err := fs.Glob(os.DirFS(dir), "*.txt")
	if err != nil || len(files) != 4 {
		t.Fatalf("files: %v %v", files, err)
	}
	text, err := os.ReadFile(dir + "/" + files[0])
	if err != nil || strings.Contains(string(text), "cliente.test") {
		t.Fatalf("file: %s %v", text, err)
	}
	// The way out works signed out.
	way := regexp.MustCompile(`/encontre/sair/[A-Za-z0-9_-]+`).FindString(string(text))
	for _, method := range []string{"GET", "POST"} {
		if w := e.do(method, way, "", nil); w.Code != 200 {
			t.Fatalf("%s %s: %d %s", method, way, w.Code, w.Body)
		}
	}
	var on, left int
	if err := e.admin.QueryRow(context.Background(), `SELECT count(*) FILTER (WHERE revoked_at IS NULL), count(*) FILTER (WHERE revoked_at IS NOT NULL) FROM shop_optin`).
		Scan(&on, &left); err != nil || on != 3 || left != 2 {
		t.Errorf("yes: %d on, %d left, %v", on, left, err)
	}
}

// The owner's assistant reads counts and, once approved, keeps a draft: nothing is approved or queued by it.
func TestMCPCampaignIsOnlyADraft(t *testing.T) {
	t.Setenv("MC_FEATURE_GROWTH", "on")
	t.Setenv("MC_FEATURE_MCP_WRITE", "on")
	t.Setenv("MC_FEATURE_MCP_ALERTS", "")
	e := mcpSetup(t)
	cookie := e.login("a@exemplo.test")
	e.publish(cookie, 6)
	owner := e.linkAssistant("a@exemplo.test", "a", "growth:read campaign:write")
	desk := e.linkAssistant("atendente@exemplo.test", "a", "growth:read campaign:write schedule:read")
	if names := strings.Join(e.toolNames(desk.Access), " "); strings.Contains(names, "growth_") {
		t.Errorf("attendant: %s", names)
	}
	if a := e.call(owner.Access, "growth_segmentar", map[string]any{}); a.Status != "ok" || !strings.Contains(a.raw, "menos de 5") {
		t.Errorf("segments: %s", a.raw)
	}
	if a := e.call(owner.Access, "growth_oportunidades", map[string]any{}); a.Status != "ok" {
		t.Errorf("opportunities: %s", a.raw)
	}
	if a := e.call(owner.Access, "growth_resultados", map[string]any{}); a.Status != "ok" || !strings.Contains(a.raw, "simulador") {
		t.Errorf("results: %s", a.raw)
	}
	id := e.prepared(owner.Access, "growth_preparar_campanha", map[string]any{"publico": "ALL", "assunto": "Novidade", "mensagem": "Temos bolos novos."})
	if got := e.approve(cookie, "a", id, "allow", password); got != 303 {
		t.Fatalf("approve: %d", got)
	}
	// A plan that lost the campaigns after the approval does not let the change run.
	plan := func(features string) {
		e.exec(`UPDATE plan_version SET limits = jsonb_set(limits, '{features}', $2::jsonb) WHERE id IN
			(SELECT plan_version_id FROM subscription WHERE tenant_id::text = $1)`, e.ids["a"], features)
	}
	plan(`{"growth": false}`)
	if a := e.call(owner.Access, "business_executar_acao", map[string]any{"acao": id, "chave": "chave-campanha-1"}); a.code() != "PLAN_LIMIT" {
		t.Errorf("run without the plan: %s", a.raw)
	}
	plan(`{}`)
	if a := e.call(owner.Access, "business_executar_acao", map[string]any{"acao": id, "chave": "chave-campanha-1"}); a.Status != "ok" {
		t.Fatalf("run: %s", a.raw)
	}
	var status string
	var queued int
	if err := e.admin.QueryRow(context.Background(), `SELECT status, (SELECT count(*) FROM campaign_delivery) FROM campaign`).Scan(&status, &queued); err != nil || status != "DRAFT" || queued != 0 {
		t.Errorf("campaign: %s %d %v", status, queued, err)
	}
}
