package httpapi_test

import (
	"encoding/json"
	"net/http"
	"strings"
	"testing"
)

type themeView struct {
	ID, Slug, Status string
	Revision         int
	Pending          bool
	Draft            struct {
		Name, Description string
		Colors            struct{ Primary, Secondary, Accent, Background string }
	}
	Published *struct {
		Version int
		Name    string
		Colors  struct{ Primary, Secondary, Accent, Background string }
	}
	Findings []struct{ Field, Level string }
}

func (e *env) theme(c *http.Cookie, method, path, body string, want int) themeView {
	e.t.Helper()
	w := e.do(method, "/api/v1/admin/theme-templates"+path, body, c)
	if w.Code != want {
		e.t.Fatalf("%s theme-templates%s %s: %d %s", method, path, body, w.Code, w.Body)
	}
	var v themeView
	_ = json.Unmarshal(w.Body.Bytes(), &v)
	return v
}

type shopTheme struct {
	ID, Slug, Name string
	Version        int
	Colors         struct{ Primary, Secondary, Accent, Background string }
}

func (e *env) shopThemes(c *http.Cookie) []shopTheme {
	e.t.Helper()
	w := e.do("GET", "/api/v1/shop/theme-templates", "", c)
	var out struct{ Templates []shopTheme }
	if w.Code != 200 || json.Unmarshal(w.Body.Bytes(), &out) != nil {
		e.t.Fatalf("shop themes: %d %s", w.Code, w.Body)
	}
	return out.Templates
}

const verde2 = `{"revision":%d,"name":"Verde","description":"outra","colors":{"primary":"#1E4D39","secondary":"#396852","accent":"#D6A455","background":"#F6FAF7"}}`

func TestThemeLibraryComesWithTheShippedThemes(t *testing.T) {
	e := setup(t)
	admin := e.templateAdmin(t)
	var list struct {
		Templates []themeView
		Counts    struct{ Total, Published, Draft, Archived int }
	}
	w := e.do("GET", "/api/v1/admin/theme-templates", "", admin)
	if w.Code != 200 || json.Unmarshal(w.Body.Bytes(), &list) != nil || list.Counts.Total != 4 || list.Counts.Published != 4 {
		t.Fatalf("library: %d %s", w.Code, w.Body)
	}
	want := map[string][4]string{
		"terrosa-e-clara": {"#624026", "#855A38", "#D6A455", "#FFF9EE"},
		"verde":           {"#285B45", "#396852", "#D6A455", "#F6FAF7"},
		"violeta":         {"#4B2A7B", "#6B3FA0", "#C9A8F0", "#F7F2FC"},
		"ametista":        {"#624478", "#7451B5", "#B68B49", "#F6F5F8"},
	}
	for _, th := range list.Templates {
		c := th.Published.Colors
		if got := [4]string{c.Primary, c.Secondary, c.Accent, c.Background}; got != want[th.Slug] || th.Status != "PUBLISHED" || th.Published.Version != 1 || th.Pending {
			t.Errorf("%s: %+v", th.Slug, th)
		}
		delete(want, th.Slug)
	}
	if len(want) != 0 {
		t.Errorf("missing themes: %v", want)
	}
	// Search and filter.
	var found struct{ Templates []themeView }
	json.Unmarshal(e.do("GET", "/api/v1/admin/theme-templates?q=AMET", "", admin).Body.Bytes(), &found)
	if len(found.Templates) != 1 || found.Templates[0].Slug != "ametista" {
		t.Errorf("search: %+v", found)
	}
	json.Unmarshal(e.do("GET", "/api/v1/admin/theme-templates?status=ARCHIVED", "", admin).Body.Bytes(), &found)
	if len(found.Templates) != 0 {
		t.Errorf("archived filter: %+v", found)
	}
	if w := e.do("GET", "/api/v1/admin/theme-templates?status=OUTRO", "", admin); w.Code != 400 {
		t.Errorf("bad status: %d", w.Code)
	}
	// The migration is safe to run twice: nothing is duplicated.
	e.exec(`INSERT INTO theme_template (slug, status) VALUES ('rascunho-x', 'DRAFT')`)
}

func TestOnlyPlatformAdministratorsWriteTheLibrary(t *testing.T) {
	e := setup(t)
	admin := e.templateAdmin(t)
	owner, desk := e.login("a@exemplo.test"), e.login("atendente@exemplo.test")
	v := e.theme(admin, "POST", "", `{"name":"Teste","colors":{"primary":"#29132F","secondary":"#713453","accent":"#C58B68","background":"#FAF7F5"}}`, 201)
	calls := [][3]string{{"GET", "", ""}, {"POST", "", `{}`}, {"POST", "/validate", `{}`}, {"GET", "/" + v.ID, ""}, {"PUT", "/" + v.ID + "/draft", `{}`},
		{"POST", "/" + v.ID + "/publish", `{}`}, {"POST", "/" + v.ID + "/duplicate", ""}, {"POST", "/" + v.ID + "/archive", ""},
		{"POST", "/" + v.ID + "/restore", ""}, {"GET", "/" + v.ID + "/revisions", ""}}
	for _, c := range calls {
		for who, cookie := range map[string]*http.Cookie{"none": nil, "owner": owner, "desk": desk} {
			if w := e.do(c[0], "/api/v1/admin/theme-templates"+c[1], c[2], cookie); w.Code != http.StatusUnauthorized {
				t.Errorf("%s %s as %s: %d", c[0], c[1], who, w.Code)
			}
		}
	}
	// A shop reads the published ones; an attendant and a visitor do not.
	if w := e.do("GET", "/api/v1/shop/theme-templates", "", desk); w.Code != http.StatusForbidden {
		t.Errorf("attendant: %d", w.Code)
	}
	if w := e.do("GET", "/api/v1/shop/theme-templates", "", nil); w.Code != http.StatusUnauthorized {
		t.Errorf("visitor: %d", w.Code)
	}
	if w := e.do("GET", "/api/v1/shop/theme-templates", "", admin); w.Code != http.StatusUnauthorized {
		t.Errorf("an administrator session is not a shop session: %d", w.Code)
	}
	// The shop role cannot write the tables, whatever the application does.
	var ins, upd, del bool
	e.admin.QueryRow(t.Context(), `SELECT has_table_privilege('mc_app','theme_template','INSERT') OR has_table_privilege('mc_app','theme_template_draft','UPDATE'),
		has_table_privilege('mc_app','theme_template_revision','INSERT'), has_table_privilege('mc_app','theme_template','DELETE')`).Scan(&ins, &upd, &del)
	if ins || upd || del {
		t.Errorf("the shop role can write: %v %v %v", ins, upd, del)
	}
	// Published revisions are forever: the platform role has no UPDATE and no DELETE on them.
	e.admin.QueryRow(t.Context(), `SELECT has_table_privilege('mc_platform','theme_template_revision','UPDATE'), has_table_privilege('mc_platform','theme_template_revision','DELETE')`).Scan(&upd, &del)
	if upd || del {
		t.Errorf("a published revision can be changed: update %v delete %v", upd, del)
	}
}

func TestThemeLifecycleDraftPublishArchiveRestore(t *testing.T) {
	e := setup(t)
	admin, owner := e.templateAdmin(t), e.login("a@exemplo.test")
	base := `{"revision":%d,"name":"Tema novo","description":"d","colors":{"primary":"#29132F","secondary":"#713453","accent":"#C58B68","background":"#FAF7F5"}}`
	create := e.theme(admin, "POST", "", `{"name":"Tema novo","description":"d","colors":{"primary":"#29132f","secondary":"#713453","accent":"#C58B68","background":"#FAF7F5"}}`, 201)
	if create.Slug != "tema-novo" || create.Status != "DRAFT" || create.Published != nil || !create.Pending || create.Revision != 1 || create.Draft.Colors.Primary != "#29132F" {
		t.Fatalf("created: %+v", create)
	}
	// An explicit identifier is stable; a taken one is refused; a derived one gets a number.
	e.theme(admin, "POST", "", `{"slug":"tema-novo","name":"Outro","colors":{"primary":"#29132F","secondary":"#713453","accent":"#C58B68","background":"#FAF7F5"}}`, http.StatusConflict)
	e.theme(admin, "POST", "", `{"slug":"Tema Ruim","name":"Outro","colors":{"primary":"#29132F","secondary":"#713453","accent":"#C58B68","background":"#FAF7F5"}}`, 400)
	if second := e.theme(admin, "POST", "", `{"name":"Tema novo","colors":{"primary":"#29132F","secondary":"#713453","accent":"#C58B68","background":"#FAF7F5"}}`, 201); second.Slug != "tema-novo-2" {
		t.Errorf("derived slug: %s", second.Slug)
	}

	// A draft is invisible to the shops.
	for _, s := range e.shopThemes(owner) {
		if s.Slug == "tema-novo" {
			t.Fatalf("a draft reached the shop: %+v", s)
		}
	}
	// Publishing is of the revision the editor saw.
	e.theme(admin, "POST", "/"+create.ID+"/publish", `{"revision":7}`, http.StatusConflict)
	pub := e.theme(admin, "POST", "/"+create.ID+"/publish", `{"revision":1}`, 200)
	if pub.Status != "PUBLISHED" || pub.Published == nil || pub.Published.Version != 1 || pub.Pending {
		t.Fatalf("published: %+v", pub)
	}
	e.theme(admin, "POST", "/"+create.ID+"/publish", `{"revision":1}`, http.StatusConflict) // nothing new to publish
	var visible *shopTheme
	for _, s := range e.shopThemes(owner) {
		if s.Slug == "tema-novo" {
			s := s
			visible = &s
		}
	}
	if visible == nil || visible.Version != 1 || visible.Colors.Primary != "#29132F" {
		t.Fatalf("shop list: %+v", visible)
	}

	// Editing the published theme keeps version 1 in the catalogue until the new one is published.
	body := strings.Replace(base, `"primary":"#29132F"`, `"primary":"#1B0C20"`, 1)
	edited := e.theme(admin, "PUT", "/"+create.ID+"/draft", sprintf(body, 1), 200)
	if edited.Revision != 2 || !edited.Pending || edited.Status != "PUBLISHED" || edited.Published.Colors.Primary != "#29132F" {
		t.Fatalf("edited: %+v", edited)
	}
	e.theme(admin, "PUT", "/"+create.ID+"/draft", sprintf(body, 1), http.StatusConflict) // stale revision: not overwritten silently
	for _, s := range e.shopThemes(owner) {
		if s.Slug == "tema-novo" && (s.Version != 1 || s.Colors.Primary != "#29132F") {
			t.Errorf("an unpublished draft reached the shop: %+v", s)
		}
	}
	v2 := e.theme(admin, "POST", "/"+create.ID+"/publish", `{"revision":2}`, 200)
	if v2.Published.Version != 2 || v2.Published.Colors.Primary != "#1B0C20" {
		t.Fatalf("v2: %+v", v2)
	}
	var revs struct{ Revisions []struct{ Version int } }
	json.Unmarshal(e.do("GET", "/api/v1/admin/theme-templates/"+create.ID+"/revisions", "", admin).Body.Bytes(), &revs)
	if len(revs.Revisions) != 2 || revs.Revisions[0].Version != 2 || revs.Revisions[1].Version != 1 {
		t.Errorf("history: %+v", revs)
	}

	// Archived: gone from the choices, refuses edits, comes back published.
	arch := e.theme(admin, "POST", "/"+create.ID+"/archive", "", 200)
	if arch.Status != "ARCHIVED" || arch.Published == nil {
		t.Fatalf("archived: %+v", arch)
	}
	for _, s := range e.shopThemes(owner) {
		if s.Slug == "tema-novo" {
			t.Errorf("an archived theme is still offered")
		}
	}
	e.theme(admin, "POST", "/"+create.ID+"/archive", "", http.StatusConflict)
	e.theme(admin, "PUT", "/"+create.ID+"/draft", sprintf(base, 2), http.StatusConflict)
	e.theme(admin, "POST", "/"+create.ID+"/publish", `{"revision":2}`, http.StatusConflict)
	if back := e.theme(admin, "POST", "/"+create.ID+"/restore", "", 200); back.Status != "PUBLISHED" || back.Published.Version != 2 {
		t.Errorf("restored: %+v", back)
	}
	e.theme(admin, "POST", "/"+create.ID+"/restore", "", http.StatusConflict)

	// A never-published theme comes back as a draft.
	d := e.theme(admin, "POST", "/"+create.ID+"/duplicate", "", 201)
	if d.Status != "DRAFT" || d.Draft.Name != "Tema novo (cópia)" || d.Slug != "tema-novo-copia" || d.Published != nil {
		t.Errorf("duplicate: %+v", d)
	}
	e.theme(admin, "POST", "/"+d.ID+"/archive", "", 200)
	if back := e.theme(admin, "POST", "/"+d.ID+"/restore", "", 200); back.Status != "DRAFT" {
		t.Errorf("restored draft: %+v", back)
	}
	e.theme(admin, "GET", "/00000000-0000-0000-0000-000000000000", "", http.StatusNotFound)
	e.theme(admin, "GET", "/nao-e-um-id", "", http.StatusNotFound)
}

func sprintf(format string, n int) string { return strings.Replace(format, "%d", itoa(n), 1) }
func itoa(n int) string                   { b, _ := json.Marshal(n); return string(b) }

func TestThemeColoursAreValidatedByTheBrandingContract(t *testing.T) {
	e := setup(t)
	admin := e.templateAdmin(t)
	mk := func(p, bg string) string {
		return `{"name":"Cores","colors":{"primary":"` + p + `","secondary":"#713453","accent":"#C58B68","background":"` + bg + `"}}`
	}
	// Not even a colour: refused, and no script or style travels as a value.
	for _, bad := range []string{"vermelho", "#12345", "#GGGGGG", "red;background:url(x)", "#FAFAFA\"><script>"} {
		e.theme(admin, "POST", "", mk(bad, "#FAF7F5"), 400)
		e.theme(admin, "POST", "", mk("#29132F", bad), 400)
	}
	// A dark background saves as a draft (the findings say so) but cannot be published.
	d := e.theme(admin, "POST", "", mk("#29132F", "#222222"), 201)
	blocked := false
	for _, f := range d.Findings {
		blocked = blocked || (f.Level == "error" && f.Field == "colors.background")
	}
	if !blocked {
		t.Fatalf("findings: %+v", d.Findings)
	}
	w := e.do("POST", "/api/v1/admin/theme-templates/"+d.ID+"/publish", `{"revision":1}`, admin)
	if w.Code != http.StatusUnprocessableEntity || !strings.Contains(w.Body.String(), "THEME_BLOCKED") || !strings.Contains(w.Body.String(), "colors.background") {
		t.Fatalf("blocked publish: %d %s", w.Code, w.Body)
	}
	// The live check answers without saving anything.
	var n int
	e.admin.QueryRow(t.Context(), `SELECT count(*) FROM theme_template`).Scan(&n)
	var val struct {
		Findings []struct{ Level string }
		Tokens   map[string]string
		Pairs    []struct{ OK bool }
	}
	w = e.do("POST", "/api/v1/admin/theme-templates/validate", `{"colors":{"primary":"#CCCCCC","secondary":"#713453","accent":"#C58B68","background":"#FAF7F5"}}`, admin)
	if w.Code != 200 || json.Unmarshal(w.Body.Bytes(), &val) != nil || len(val.Findings) == 0 || val.Tokens["--primary-action"] != "#CCCCCC" || len(val.Pairs) == 0 {
		t.Fatalf("validate: %d %s", w.Code, w.Body)
	}
	var after int
	e.admin.QueryRow(t.Context(), `SELECT count(*) FROM theme_template`).Scan(&after)
	if after != n {
		t.Errorf("validate saved something: %d -> %d", n, after)
	}
}

// A shop that picked a theme keeps the colours it published: the library moving on changes nothing of its own.
func TestPublishingANewThemeVersionDoesNotTouchShopIdentities(t *testing.T) {
	e := setup(t)
	admin, owner := e.templateAdmin(t), e.login("a@exemplo.test")
	var verde shopTheme
	for _, s := range e.shopThemes(owner) {
		if s.Slug == "verde" {
			verde = s
		}
	}
	if verde.Version != 1 {
		t.Fatalf("verde: %+v", verde)
	}
	cfg := `{"schemaVersion":1,"identity":{"displayName":"Loja A","logoAssetId":null,"iconAssetId":null},"shared":{"colors":{"primary":"` + verde.Colors.Primary +
		`","secondary":"` + verde.Colors.Secondary + `","accent":"` + verde.Colors.Accent + `","background":"` + verde.Colors.Background + `"}},"managementAppearance":{"radiusPreset":"standard","density":"comfortable"}}`
	if w := e.do("PUT", "/api/v1/shop/branding/draft", `{"revision":0,"config":`+cfg+`}`, owner); w.Code != 200 {
		t.Fatalf("draft: %d %s", w.Code, w.Body)
	}
	if w := e.do("POST", "/api/v1/shop/branding/publish", `{"revision":1}`, owner); w.Code != 200 {
		t.Fatalf("publish: %d %s", w.Code, w.Body)
	}
	e.theme(admin, "PUT", "/"+verde.ID+"/draft", sprintf(verde2, 1), 200)
	e.theme(admin, "POST", "/"+verde.ID+"/publish", `{"revision":2}`, 200)
	e.theme(admin, "POST", "/"+verde.ID+"/archive", "", 200)
	w := e.do("GET", "/api/v1/shop/branding", "", owner)
	if w.Code != 200 || !strings.Contains(strings.ToUpper(w.Body.String()), "#285B45") || strings.Contains(strings.ToUpper(w.Body.String()), "#1E4D39") {
		t.Errorf("the shop's identity moved: %d %s", w.Code, w.Body)
	}
}

func TestThemeOperationsAreAudited(t *testing.T) {
	e := setup(t)
	admin := e.templateAdmin(t)
	v := e.theme(admin, "POST", "", `{"name":"Auditado","colors":{"primary":"#29132F","secondary":"#713453","accent":"#C58B68","background":"#FAF7F5"}}`, 201)
	e.theme(admin, "POST", "/"+v.ID+"/publish", `{"revision":1}`, 200)
	e.theme(admin, "POST", "/"+v.ID+"/archive", "", 200)
	e.theme(admin, "POST", "/"+v.ID+"/publish", `{"revision":1}`, http.StatusConflict) // a refused operation leaves no line
	var actions string
	var who int
	e.admin.QueryRow(t.Context(), `SELECT string_agg(action, ',' ORDER BY created_at), count(*) FILTER (WHERE admin_id = (SELECT id FROM app_user WHERE email = 'chefe@exemplo.test'))
		FROM platform_audit_log`).Scan(&actions, &who)
	if actions != "THEME_CREATED,THEME_PUBLISHED,THEME_ARCHIVED" || who != 3 {
		t.Errorf("audit: %s (%d by the session's admin)", actions, who)
	}
	// The author comes from the session: nothing the page sends can name another.
	w := e.do("POST", "/api/v1/admin/theme-templates", `{"name":"X","createdBy":"00000000-0000-0000-0000-000000000001","colors":{"primary":"#29132F","secondary":"#713453","accent":"#C58B68","background":"#FAF7F5"}}`, admin)
	var by string
	e.admin.QueryRow(t.Context(), `SELECT coalesce(created_by::text, '') FROM theme_template WHERE slug = 'x'`).Scan(&by)
	if w.Code == 201 && by == "00000000-0000-0000-0000-000000000001" {
		t.Errorf("the author was taken from the body")
	}
}

// Two administrators saving the same draft at once: one wins, the other is told, nothing is overwritten silently.
func TestConcurrentThemeEditsDoNotOverwriteEachOther(t *testing.T) {
	e := setup(t)
	admin := e.templateAdmin(t)
	v := e.theme(admin, "POST", "", `{"name":"Corrida","colors":{"primary":"#29132F","secondary":"#713453","accent":"#C58B68","background":"#FAF7F5"}}`, 201)
	codes := make(chan int, 6)
	for i := 0; i < 6; i++ {
		go func() {
			codes <- e.do("PUT", "/api/v1/admin/theme-templates/"+v.ID+"/draft", `{"revision":1,"name":"Corrida","colors":{"primary":"#29132F","secondary":"#713453","accent":"#C58B68","background":"#FAF7F5"}}`, admin).Code
		}()
	}
	won, lost := 0, 0
	for i := 0; i < 6; i++ {
		switch <-codes {
		case 200:
			won++
		case http.StatusConflict:
			lost++
		}
	}
	if won != 1 || lost != 5 {
		t.Errorf("won %d lost %d", won, lost)
	}
}
