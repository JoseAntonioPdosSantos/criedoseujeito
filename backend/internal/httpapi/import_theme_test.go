package httpapi_test

import (
	"encoding/json"
	"strings"
	"testing"
)

// Colours from an external agent (decision 0037, delivery C).

const cocoa = `{"modo":"custom","cores":[{"hex":"#FBF3E9","peso":30},{"hex":"#7A2F4A","peso":25},{"hex":"#4A2B20","peso":20},{"hex":"#D9A05B","peso":8}]}`

func TestAnalyzeWritesNothingAndOnlyShowsPublishedThemes(t *testing.T) {
	e := setup(t)
	key := e.issueKey(e.templateAdmin(t), "a", "", 201)
	body := `{"cores":[{"hex":"#624026","peso":5},{"hex":"#855A38","peso":3},{"hex":"#D6A455","peso":1},{"hex":"#FFF9EE","peso":9}]}`
	code, out := e.agent(key, "POST", "/theme/analyze", body, "Content-Type", "application/json")
	if code != 200 || !strings.Contains(out, `"slug":"terrosa-e-clara"`) || !strings.Contains(out, `"roles"`) {
		t.Fatalf("analyze: %d %s", code, out)
	}
	if e.count(`SELECT count(*) FROM brand_draft`) != 0 || e.count(`SELECT count(*) FROM theme_template WHERE origin IS NOT NULL`) != 0 {
		t.Error("analyze wrote something")
	}
	for _, bad := range []string{`{"cores":[]}`, `{"cores":[{"hex":"vermelho"}]}`, `{"colors":[]}`} {
		if code, _ := e.agent(key, "POST", "/theme/analyze", bad, "Content-Type", "application/json"); code != 400 && code != 422 {
			t.Errorf("%s: %d", bad, code)
		}
	}
}

func TestACustomPaletteBecomesADraftThemeAndTheShopsDraftColours(t *testing.T) {
	e := setup(t)
	admin := e.templateAdmin(t)
	key := e.issueKey(admin, "a", "", 201)
	code, out := e.agent(key, "PUT", "/theme", cocoa, "Content-Type", "application/json")
	var r struct {
		Colors struct{ Primary, Background string }
		Theme  struct {
			Slug, Status string
			Created      bool
		}
		Findings []any
		Blocks   bool `json:"blocksPublishing"`
	}
	if code != 200 || json.Unmarshal([]byte(out), &r) != nil || r.Colors.Primary != "#7A2F4A" || !r.Theme.Created || r.Theme.Status != "DRAFT" {
		t.Fatalf("apply: %d %s", code, out)
	}
	// The theme is a DRAFT with its origin; nothing is published.
	if e.count(`SELECT count(*) FROM theme_template WHERE slug = $1 AND status = 'DRAFT' AND origin = 'import' AND origin_tenant_id = $2 AND published_revision_id IS NULL`, r.Theme.Slug, e.ids["a"]) != 1 {
		t.Error("the theme was not stored as an imported draft")
	}
	if e.count(`SELECT count(*) FROM platform_audit_log WHERE action = 'THEME_IMPORT_DRAFTED'`) != 1 || e.count(`SELECT count(*) FROM audit_log WHERE action = 'IMPORT_THEME_APPLIED' AND actor_id IS NULL AND via_import_key IS NOT NULL`) != 1 {
		t.Error("the proposal and the application were not both audited")
	}
	// The shop got a copy of the colours in its identity DRAFT; the published identity did not move.
	if e.count(`SELECT count(*) FROM brand_draft WHERE tenant_id = $1 AND config #>> '{shared,colors,primary}' = '#7A2F4A'`, e.ids["a"]) != 1 {
		t.Error("the colours are not in the shop's identity draft")
	}
	if e.count(`SELECT count(*) FROM brand_revision WHERE tenant_id = $1`, e.ids["a"]) != 0 {
		t.Error("the import published an identity")
	}
	// The same palette again does not make a second theme (and the key's daily limit is not hit).
	if code, out := e.agent(key, "PUT", "/theme", cocoa, "Content-Type", "application/json"); code != 200 || strings.Contains(out, `"created":true`) {
		t.Errorf("again: %d %s", code, out)
	}
	if e.count(`SELECT count(*) FROM theme_template WHERE origin = 'import'`) != 1 {
		t.Error("a second theme was made for the same palette")
	}
	// Another shop with the same palette reuses it and is told nothing of the draft: no slug, no name.
	keyB := e.issueKey(admin, "b", "", 201)
	code, out = e.agent(keyB, "PUT", "/theme", cocoa, "Content-Type", "application/json")
	if code != 200 || strings.Contains(out, r.Theme.Slug) || strings.Contains(out, "Importado") || e.count(`SELECT count(*) FROM theme_template WHERE origin = 'import'`) != 1 {
		t.Errorf("shop B: %d %s", code, out)
	}
	if e.count(`SELECT count(*) FROM brand_draft WHERE tenant_id = $1 AND config #>> '{shared,colors,primary}' = '#7A2F4A'`, e.ids["b"]) != 1 {
		t.Error("shop B did not get its own copy of the colours")
	}
	// The administration sees the origin.
	w := e.do("GET", "/api/v1/admin/theme-templates", "", admin)
	if w.Code != 200 || !strings.Contains(w.Body.String(), `"origin":"import"`) {
		t.Errorf("admin list: %d %s", w.Code, w.Body)
	}
}

func TestAnExistingPublishedThemeIsAppliedAndAnUnknownOneRefused(t *testing.T) {
	e := setup(t)
	key := e.issueKey(e.templateAdmin(t), "a", "", 201)
	code, out := e.agent(key, "PUT", "/theme", `{"modo":"existing","slug":"verde"}`, "Content-Type", "application/json")
	if code != 200 || !strings.Contains(out, `"#285B45"`) {
		t.Fatalf("existing: %d %s", code, out)
	}
	if e.count(`SELECT count(*) FROM brand_draft WHERE config #>> '{shared,colors,primary}' = '#285B45'`) != 1 {
		t.Error("the colours were not copied")
	}
	for body, want := range map[string]int{
		`{"modo":"existing","slug":"nao-existe"}`:                        404,
		`{"modo":"existing","slug":"verde","cores":[{"hex":"#112233"}]}`: 400,
		`{"modo":"custom"}`: 400,
		`{"modo":"outro"}`:  400,
		`{"modo":"custom","slug":"verde","cores":[{"hex":"#112233"}]}`: 400,
	} {
		if code, out := e.agent(key, "PUT", "/theme", body, "Content-Type", "application/json"); code != want && !(want == 400 && code == 422) {
			t.Errorf("%s: %d %s", body, code, out)
		}
	}
	// An archived or draft theme is not a choice.
	e.exec(`UPDATE theme_template SET status = 'ARCHIVED' WHERE slug = 'violeta'`)
	if code, _ := e.agent(key, "PUT", "/theme", `{"modo":"existing","slug":"violeta"}`, "Content-Type", "application/json"); code != 404 {
		t.Errorf("archived: %d", code)
	}
}

func TestTheLimitsOnProposedThemes(t *testing.T) {
	e := setup(t)
	key := e.issueKey(e.templateAdmin(t), "a", "", 201)
	first := `{"modo":"custom","cores":[{"hex":"#FBF3E9","peso":3},{"hex":"#7A2F4A","peso":2}]}`
	second := `{"modo":"custom","cores":[{"hex":"#F2F7F2","peso":3},{"hex":"#1F4E5F","peso":2},{"hex":"#C46A2D","peso":1}]}`
	if code, out := e.agent(key, "PUT", "/theme", first, "Content-Type", "application/json"); code != 200 {
		t.Fatalf("first: %d %s", code, out)
	}
	// A second, different palette on the same day by the same key is refused, and nothing of it is written.
	before := e.count(`SELECT count(*) FROM audit_log WHERE action = 'IMPORT_THEME_APPLIED'`)
	if code, out := e.agent(key, "PUT", "/theme", second, "Content-Type", "application/json"); code != 409 || !strings.Contains(out, "THEME_KEY_LIMIT") {
		t.Errorf("second: %d %s", code, out)
	}
	if e.count(`SELECT count(*) FROM audit_log WHERE action = 'IMPORT_THEME_APPLIED'`) != before || e.count(`SELECT count(*) FROM brand_draft WHERE config #>> '{shared,colors,primary}' = '#1F4E5F'`) != 0 {
		t.Error("a refused proposal left traces")
	}
	// The review queue has a ceiling.
	e.exec(`UPDATE theme_template SET origin_key_id = gen_random_uuid() WHERE origin = 'import'`)
	e.exec(`INSERT INTO theme_template (slug, status, origin, origin_tenant_id, origin_key_id)
		SELECT 'fila-' || n, 'DRAFT', 'import', gen_random_uuid(), gen_random_uuid() FROM generate_series(1, 199) n`)
	if code, out := e.agent(key, "PUT", "/theme", second, "Content-Type", "application/json"); code != 409 || !strings.Contains(out, "THEME_QUEUE_FULL") {
		t.Errorf("full queue: %d %s", code, out)
	}
}
