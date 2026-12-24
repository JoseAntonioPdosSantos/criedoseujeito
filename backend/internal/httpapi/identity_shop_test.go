package httpapi_test

import (
	"encoding/json"
	"net/http"
	"strings"
	"testing"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/tenant"
)

type identityView struct {
	Name, Slug string
	Committed  bool
	OldSlugs   []string
}

func (e *env) rename(c *http.Cookie, body string, want int) identityView {
	e.t.Helper()
	w := e.do("PUT", "/api/v1/shop/identity", body, c)
	if w.Code != want {
		e.t.Fatalf("rename %s: %d, want %d: %s", body, w.Code, want, w.Body)
	}
	var v identityView
	_ = json.Unmarshal(w.Body.Bytes(), &v)
	return v
}

// location is where a page address sends, or empty when it is served as it is.
func (e *env) location(path string) string {
	e.t.Helper()
	w := e.do("GET", path, "", nil)
	if w.Code != http.StatusTemporaryRedirect {
		return ""
	}
	return w.Header().Get("Location")
}

func TestShopNameAndAddressAreFreeUntilTheShopIsOut(t *testing.T) {
	e := setup(t)
	a := e.login("a@exemplo.test")
	e.exec(`UPDATE tenant SET published = false, committed_at = NULL`)

	for i, body := range []string{`{"name":"Doces da Maria","slug":"doces-da-mria"}`, `{"slug":"doces-da-maria"}`} {
		if v := e.rename(a, body, 200); v.Committed || len(v.OldSlugs) != 0 {
			t.Fatalf("free change %d: %+v", i, v)
		}
	}
	// Nobody could have seen the typo: it is released and does not redirect.
	if to := e.location("/doces-da-mria"); to != "" {
		t.Fatalf("released address redirects to %s", to)
	}
	for _, bad := range []string{`{"name":"  .  "}`, `{"slug":"painel"}`, `{"slug":"Com Espaço"}`, `{"slug":"loja-b"}`} {
		e.rename(a, bad, 400)
	}
	attendant := e.login("atendente@exemplo.test")
	e.rename(attendant, `{"name":"Outra"}`, 403)

	// The shop's own preview commits to nothing; a link to a customer does.
	link := func(phone string) {
		e.exec(`INSERT INTO customer_link (tenant_id, phone, token_enc, expires_at) VALUES ($1, $2, '\x00', now())`, e.ids["a"], phone)
	}
	link("+999000000000")
	if v := e.rename(a, `{"slug":"doces-maria"}`, 200); v.Committed {
		t.Fatal("the preview committed the shop")
	}
	link("+5567999990001")
	if v := e.rename(a, `{"slug":"maria-doces"}`, 200); !v.Committed || len(v.OldSlugs) != 1 || e.location("/doces-maria") != "/maria-doces" {
		t.Fatalf("after a link to a customer: %+v", v)
	}
	e.rename(a, `{"name":"De Novo"}`, 400)
}

func TestACommittedShopKeepsItsOldAddress(t *testing.T) {
	e := setup(t)
	a, b := e.login("a@exemplo.test"), e.login("b@exemplo.test")
	e.exec(`UPDATE tenant SET published = false, committed_at = NULL`)
	e.exec(`UPDATE tenant SET published = true WHERE id = $1`, e.ids["a"])

	v := e.rename(a, `{"name":"Loja Certa","slug":"loja-certa"}`, 200)
	if !v.Committed || len(v.OldSlugs) != 1 || v.OldSlugs[0] != "loja-a" {
		t.Fatalf("after the change: %+v", v)
	}
	for from, to := range map[string]string{"/loja-a": "/loja-certa", "/loja-a/a?x=1": "/loja-certa/a?x=1"} {
		if got := e.location(from); got != to {
			t.Errorf("%s goes to %q, want %q", from, got, to)
		}
	}
	if to := e.location("/loja-certa"); to != "" {
		t.Errorf("the current address redirects to %s", to)
	}
	// Nobody else takes it, by rename or by opening a shop.
	e.rename(b, `{"slug":"loja-a"}`, 400)
	if w := e.do("GET", "/api/v1/public/signup/slug?name=Loja+A", "", nil); w.Code != 200 {
		t.Fatalf("suggestion: %d", w.Code)
	}
	err := pgx.BeginFunc(t.Context(), e.admin, func(tx pgx.Tx) error {
		_, err := tenant.OpenShop(t.Context(), tx, tenant.Shop{Slug: "loja-a", Name: "Impostora", Email: "impostora@exemplo.test", Source: "CLI"}, "")
		return err
	})
	if err == nil || !strings.Contains(err.Error(), "kept") {
		t.Errorf("a kept address was taken: %v", err)
	}
	// One change in 30 days, then another; going back to an own address is allowed.
	e.rename(a, `{"slug":"loja-a"}`, 400)
	e.exec(`UPDATE tenant SET identity_changed_at = now() - interval '31 days' WHERE id = $1`, e.ids["a"])
	v = e.rename(a, `{"slug":"loja-a"}`, 200)
	if len(v.OldSlugs) != 1 || v.OldSlugs[0] != "loja-certa" || e.location("/loja-certa") != "/loja-a" {
		t.Fatalf("back to the first: %+v", v)
	}
	// A blocked shop stays as it is.
	e.exec(`UPDATE tenant SET identity_changed_at = NULL, blocked = true WHERE id = $1`, e.ids["a"])
	e.rename(a, `{"name":"Outro Nome"}`, 400)
}

func TestTheThemeFollowsTheNewNameOnlyWhenItRepeatedTheOld(t *testing.T) {
	e := setup(t)
	a, b := e.login("a@exemplo.test"), e.login("b@exemplo.test")
	for c, name := range map[*http.Cookie]string{a: "Loja A", b: "Nome do Tema"} {
		e.brand("PUT", "/draft", `{"revision":0,"config":`+config(name, "", aurora, "#D7A2B5", "#D7A2B5", "#FFF8FA")+`}`, c, 200)
		e.brand("POST", "/publish", `{"revision":1}`, c, 200)
		e.exec(`UPDATE tenant SET display_name = $1 WHERE slug = 'loja-a'`, "Loja A")
	}
	e.rename(a, `{"name":"Doceria Aurora"}`, 200)
	e.rename(b, `{"name":"Doceria Brisa"}`, 200)
	for slug, want := range map[string]string{"loja-a": "Doceria Aurora", "loja-b": "Nome do Tema"} {
		if n := e.count(`SELECT count(*) FROM (SELECT r.config FROM brand_revision r JOIN tenant t ON t.id = r.tenant_id WHERE t.slug = $1
			ORDER BY r.version DESC LIMIT 1) x WHERE config #>> '{identity,displayName}' = $2`, slug, want); n != 1 {
			t.Errorf("theme name of %s is not %q", slug, want)
		}
	}
}
