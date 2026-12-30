package httpapi_test

import (
	"encoding/json"
	"net/http"
	"strings"
	"testing"
)

type templateDoc struct {
	Template struct {
		Key, Name  string
		Version    int
		Active     bool
		Definition json.RawMessage
	}
	Versions []struct{ Version int }
}

func (e *env) templateAdmin(t *testing.T) *http.Cookie {
	t.Helper()
	e.newUser("chefe@exemplo.test")
	e.exec(`INSERT INTO platform_admin (user_id) SELECT id FROM app_user WHERE email = 'chefe@exemplo.test'`)
	return adminCookie(t, e, "chefe@exemplo.test")
}

func (e *env) template(t *testing.T, c *http.Cookie, key string) templateDoc {
	t.Helper()
	var d templateDoc
	w := e.do("GET", "/api/v1/admin/templates/"+key, "", c)
	if w.Code != 200 || json.Unmarshal(w.Body.Bytes(), &d) != nil {
		t.Fatalf("template %s: %d %s", key, w.Code, w.Body)
	}
	return d
}

func TestTheLibraryComesWithSevenModelsAndKeepsVersions(t *testing.T) {
	e := setup(t)
	c := e.templateAdmin(t)

	var list struct {
		Templates []struct {
			Key, Name           string
			Version, Attributes int
		}
	}
	w := e.do("GET", "/api/v1/admin/templates", "", c)
	if w.Code != 200 || json.Unmarshal(w.Body.Bytes(), &list) != nil || len(list.Templates) != 7 ||
		list.Templates[0].Name != "Bolo Confeitado" || list.Templates[6].Name != "Bolo Baby" || list.Templates[0].Version != 1 || list.Templates[0].Attributes < 5 {
		t.Fatalf("library: %d %s", w.Code, w.Body)
	}

	// Saving a model makes a new version; the old one stays as it was.
	d := e.template(t, c, "bolo-caseiro")
	save := func(version int, name string, def string) *http.Response {
		body := `{"name":"` + name + `","summary":"s","commercial":"c","position":4,"active":true,"version":` + string(rune('0'+version)) + `,"definition":` + def + `}`
		return e.do("PUT", "/api/v1/admin/templates/bolo-caseiro", body, c).Result()
	}
	if r := save(1, "Bolo Caseiro 2", string(d.Template.Definition)); r.StatusCode != 200 {
		t.Fatalf("save: %d", r.StatusCode)
	}
	d2 := e.template(t, c, "bolo-caseiro")
	if d2.Template.Version != 2 || d2.Template.Name != "Bolo Caseiro 2" || len(d2.Versions) != 2 {
		t.Fatalf("after save: %+v", d2)
	}
	var old struct{ Name string }
	if w := e.do("GET", "/api/v1/admin/templates/bolo-caseiro/versions/1", "", c); w.Code != 200 || json.Unmarshal(w.Body.Bytes(), &old) != nil || old.Name != "Bolo Caseiro" {
		t.Errorf("version 1: %d %s", w.Code, w.Body)
	}
	// Someone else saved first: the stale editor is refused and nothing changes.
	if r := save(1, "Antigo", string(d.Template.Definition)); r.StatusCode != http.StatusConflict {
		t.Errorf("stale save: %d", r.StatusCode)
	}
	if e.template(t, c, "bolo-caseiro").Template.Name != "Bolo Caseiro 2" {
		t.Error("a stale save changed the model")
	}
	// A version is final: the application's role may only add them.
	if _, err := e.pool.Exec(t.Context(), `UPDATE product_template_version SET name = 'x'`); err == nil {
		t.Error("a saved version was changed")
	}

	// A broken definition is refused with what is wrong.
	broken := strings.Replace(string(d.Template.Definition), `"interaction":"single"`, `"interaction":"voz"`, 1)
	w = e.do("PUT", "/api/v1/admin/templates/bolo-caseiro", `{"name":"x","version":2,"active":true,"definition":`+broken+`}`, c)
	if w.Code != http.StatusUnprocessableEntity || !strings.Contains(w.Body.String(), "tipo de resposta desconhecido") {
		t.Errorf("broken definition: %d %s", w.Code, w.Body)
	}
	for name, body := range map[string]string{
		"id differs":    `{"name":"x","version":2,"definition":` + strings.Replace(string(d.Template.Definition), `"id":"bolo-caseiro"`, `"id":"outro"`, 1) + `}`,
		"not a product": `{"name":"x","version":2,"definition":{"foo":1}}`,
		"no definition": `{"name":"x","version":2}`,
		"no name":       `{"name":" ","version":2,"definition":` + string(d.Template.Definition) + `}`,
	} {
		if w := e.do("PUT", "/api/v1/admin/templates/bolo-caseiro", body, c); w.Code < 400 {
			t.Errorf("%s: %d", name, w.Code)
		}
	}

	// A new model; the same key again is a conflict, and a model is never deleted.
	def := `{"id":"torta","name":"Torta","active":true,"position":0,"baseCents":null,"basePerKgCents":null,"quantity":{"min":1,"max":5,"step":1},"groups":[],"attributes":[],"rules":[]}`
	if w := e.do("POST", "/api/v1/admin/templates", `{"key":"torta","name":"Torta","version":0,"active":true,"definition":`+def+`}`, c); w.Code != http.StatusCreated {
		t.Fatalf("create: %d %s", w.Code, w.Body)
	}
	if w := e.do("POST", "/api/v1/admin/templates", `{"key":"torta","name":"Torta","version":0,"active":true,"definition":`+def+`}`, c); w.Code != http.StatusConflict {
		t.Errorf("same key: %d", w.Code)
	}
	if w := e.do("DELETE", "/api/v1/admin/templates/torta", "", c); w.Code == 200 || w.Code == 204 {
		t.Errorf("delete: %d", w.Code)
	}

	// Only the platform's administration reaches it, and the app role cannot write.
	owner := e.login("a@exemplo.test")
	for _, p := range []string{"/api/v1/admin/templates", "/api/v1/admin/templates/bolo-caseiro"} {
		if w := e.do("GET", p, "", owner); w.Code != http.StatusUnauthorized {
			t.Errorf("shop session on %s: %d", p, w.Code)
		}
	}
	if w := e.do("PUT", "/api/v1/admin/templates/bolo-caseiro", `{"name":"x","version":3,"definition":{}}`, owner); w.Code != http.StatusUnauthorized {
		t.Errorf("shop editing the library: %d", w.Code)
	}
	for _, q := range []string{`UPDATE product_template SET name = 'x'`, `INSERT INTO product_template_version (key, version, name, summary, commercial, position, active, definition) SELECT key, 99, name, summary, commercial, position, active, definition FROM product_template`, `DELETE FROM product_template`} {
		if _, err := e.pool.Exec(t.Context(), q); err == nil {
			t.Errorf("the app role wrote to the library: %s", q)
		}
	}
}

// A model belongs to a segment, and a shop only sees and receives the models of its own (decision 0048).
func TestModelsAreOfferedByTheSegmentOfTheShop(t *testing.T) {
	e := setup(t)
	admin := e.templateAdmin(t)
	do := func(method, path, body string, want int) {
		t.Helper()
		if w := e.do(method, "/api/v1/admin"+path, body, admin); w.Code != want {
			t.Fatalf("%s %s: %d %s", method, path, w.Code, w.Body)
		}
	}
	do("POST", "/segments", `{"key":"beleza","name":"Beleza","position":1}`, http.StatusCreated)
	do("POST", "/segments", `{"key":"outra","name":"Beleza","position":2}`, http.StatusConflict)
	do("PUT", "/segments/beleza", `{"name":"Beleza e estética","position":1}`, http.StatusOK)
	do("PUT", "/segments/nada", `{"name":"Nada"}`, http.StatusNotFound)
	if w := e.do("POST", "/api/v1/admin/segments", `{"key":"x","name":"X"}`, e.login("a@exemplo.test")); w.Code != http.StatusUnauthorized {
		t.Fatalf("a shop created a segment: %d", w.Code)
	}

	model := `{"key":"unhas","name":"Unhas em gel","active":true,"definition":{"id":"unhas","name":"Unhas em gel","active":true,"position":0,"baseCents":null,"basePerKgCents":null,"quantity":{"min":1,"max":1,"step":1},"groups":[],"attributes":[],"rules":[]}`
	do("POST", "/templates", model+`,"segment":"inexistente"}`, http.StatusBadRequest)
	do("POST", "/templates", model+`,"segment":"beleza"}`, http.StatusCreated)
	// Saving again without saying the segment keeps it.
	do("PUT", "/templates/unhas", model+`,"version":1}`, http.StatusOK)
	if e.count(`SELECT count(*) FROM product_template WHERE key = 'unhas' AND segment_key = 'beleza'`) != 1 {
		t.Fatal("the segment of the model was lost")
	}
	if e.count(`SELECT count(*) FROM product_template WHERE segment_key = 'confeitaria'`) != 7 {
		t.Error("the models of before are all of confectionery")
	}

	offered := func(owner *http.Cookie) string {
		w := e.do("GET", "/api/v1/shop/library", "", owner)
		if w.Code != http.StatusOK {
			t.Fatalf("library: %d %s", w.Code, w.Body)
		}
		return w.Body.String()
	}
	owner := e.login("a@exemplo.test")
	if body := offered(owner); strings.Contains(body, "Unhas em gel") || !strings.Contains(body, "bolo-confeitado") {
		t.Error("a confectionery is offered what belongs to another segment")
	}
	e.exec(`UPDATE tenant SET segment_key = 'beleza' WHERE id = '` + e.ids["a"] + `'`)
	if body := offered(owner); !strings.Contains(body, "Unhas em gel") || strings.Contains(body, "bolo-confeitado") {
		t.Error("the shop of another segment does not get its own models only")
	}
}
