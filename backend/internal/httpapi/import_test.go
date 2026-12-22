package httpapi_test

import (
	"io"
	"log/slog"
	"time"

	"context"
	"criedoseujeito/api/internal/retention"
	"encoding/json"
	"image/color"
	"net/http"
	"strings"
	"testing"
)

// The import key and what it opens (decision 0037, delivery A).

const importIssue = "/api/v1/admin/shops/%s/import-key"

// issueKey makes a key for a shop as the platform and returns the secret.
func (e *env) issueKey(admin *http.Cookie, shop, body string, want int) string {
	e.t.Helper()
	w := e.do("POST", "/api/v1/admin/shops/"+e.ids[shop]+"/import-key", body, admin)
	if w.Code != want {
		e.t.Fatalf("issue key for %s: %d %s", shop, w.Code, w.Body)
	}
	var out struct{ Key string }
	_ = json.Unmarshal(w.Body.Bytes(), &out)
	return out.Key
}

// agent calls an import route with a key.
func (e *env) agent(key, method, path, body string, headers ...string) (int, string) {
	e.t.Helper()
	h := append([]string{"Authorization", "Bearer " + key}, headers...)
	w := e.do(method, "/api/v1/import"+path, body, nil, h...)
	return w.Code, w.Body.String()
}

func (e *env) count(sql string, args ...any) int {
	e.t.Helper()
	var n int
	if err := e.admin.QueryRow(context.Background(), sql, args...).Scan(&n); err != nil {
		e.t.Fatal(err)
	}
	return n
}

func TestOnlyThePlatformIssuesAndRevokesTheKey(t *testing.T) {
	e := setup(t)
	admin := e.templateAdmin(t)
	owner := e.login("a@exemplo.test")
	path := "/api/v1/admin/shops/" + e.ids["a"] + "/import-key"

	// A shop, even the owner of that very shop, cannot make, see or revoke it.
	for _, m := range []string{"POST", "GET", "DELETE"} {
		if w := e.do(m, path, "", owner); w.Code != http.StatusUnauthorized {
			t.Errorf("owner %s import key: %d", m, w.Code)
		}
		if w := e.do(m, path, "", nil); w.Code != http.StatusUnauthorized {
			t.Errorf("nobody %s import key: %d", m, w.Code)
		}
	}

	key := e.issueKey(admin, "a", "", 201)
	if !strings.HasPrefix(key, "cdsj_imp_") || len(key) < 40 {
		t.Fatalf("key = %q", key)
	}
	// Only a hash is kept, and the secret is in no log or audit row.
	if e.count(`SELECT count(*) FROM import_key WHERE token_hash = convert_to($1, 'UTF8')`, key) != 0 {
		t.Error("the secret itself was stored")
	}
	if e.count(`SELECT count(*) FROM platform_audit_log WHERE action = 'IMPORT_KEY_ISSUED' AND subject = $1 AND position($2 in detail::text) = 0`, e.ids["a"], key) != 1 {
		t.Error("the issue was not audited, or the audit row holds the secret")
	}
	var lifeHours float64
	if err := e.admin.QueryRow(context.Background(), `SELECT extract(epoch FROM expires_at - created_at)/3600 FROM import_key`).Scan(&lifeHours); err != nil || lifeHours < 23.9 || lifeHours > 24.1 {
		t.Errorf("default life = %v h (%v)", lifeHours, err)
	}

	// Looking never shows the secret.
	w := e.do("GET", path, "", admin)
	var seen struct {
		Active bool
		Key    struct{ ID string }
	}
	if w.Code != 200 || json.Unmarshal(w.Body.Bytes(), &seen) != nil || !seen.Active || seen.Key.ID == "" || strings.Contains(w.Body.String(), key) {
		t.Errorf("look: %d %s", w.Code, w.Body)
	}

	// Life: 1 to 72 hours.
	for _, bad := range []string{`{"hours":0.5}`, `{"hours":-3}`, `{"hours":73}`, `{"hours":"x"}`} {
		e.issueKey(admin, "b", bad, 400)
	}
	e.issueKey(admin, "b", `{"hours":72}`, 201)
	// A shop that is not active gets none, and an unknown one is not found.
	e.exec(`UPDATE tenant SET status = 'SUSPENSA' WHERE id = $1`, e.ids["b"])
	e.issueKey(admin, "b", "", 409)
	if w := e.do("POST", "/api/v1/admin/shops/00000000-0000-0000-0000-000000000000/import-key", "", admin); w.Code != 404 {
		t.Errorf("unknown shop: %d", w.Code)
	}
	if w := e.do("POST", "/api/v1/admin/shops/x/import-key", "", admin); w.Code != 404 {
		t.Errorf("bad id: %d", w.Code)
	}

	if w := e.do("DELETE", path, "", admin); w.Code != 204 {
		t.Errorf("revoke: %d %s", w.Code, w.Body)
	}
	if w := e.do("DELETE", path, "", admin); w.Code != 404 {
		t.Errorf("revoke twice: %d", w.Code)
	}
	if e.count(`SELECT count(*) FROM platform_audit_log WHERE action = 'IMPORT_KEY_REVOKED'`) != 1 {
		t.Error("the revocation was not audited exactly once")
	}
}

func TestTheKeyOpensOnlyTheImportRoutesOfItsShop(t *testing.T) {
	e := setup(t)
	admin := e.templateAdmin(t)
	owner := e.login("a@exemplo.test")
	key := e.issueKey(admin, "a", "", 201)

	if code, body := e.agent(key, "GET", "/capabilities", ""); code != 200 {
		t.Fatalf("capabilities: %d %s", code, body)
	}
	// The key is no session: no shop or admin route takes it.
	for _, p := range []string{"/api/v1/shop/settings", "/api/v1/shop/me", "/api/v1/admin/shops", "/api/v1/shop/catalog"} {
		if w := e.do("GET", p, "", nil, "Authorization", "Bearer "+key); w.Code != http.StatusUnauthorized {
			t.Errorf("the key opened %s: %d", p, w.Code)
		}
	}
	// And a session is no key.
	if w := e.do("GET", "/api/v1/import/capabilities", "", owner); w.Code != 401 {
		t.Errorf("a shop session opened the import: %d", w.Code)
	}
	for name, h := range map[string][]string{
		"no header": nil, "empty": {"Authorization", "Bearer "}, "garbage": {"Authorization", "Bearer cdsj_imp_nope"},
		"basic": {"Authorization", "Basic " + key}, "wrong prefix": {"Authorization", "Bearer " + strings.TrimPrefix(key, "cdsj_imp_")},
		"long": {"Authorization", "Bearer cdsj_imp_" + strings.Repeat("a", 500)},
	} {
		if w := e.do("GET", "/api/v1/import/capabilities", "", nil, h...); w.Code != 401 {
			t.Errorf("%s: %d", name, w.Code)
		}
	}
	// A key in the query string or in a cookie does not count.
	if w := e.do("GET", "/api/v1/import/capabilities?key="+key, "", nil); w.Code != 401 {
		t.Errorf("key in the query string: %d", w.Code)
	}

	// Expired.
	e.exec(`UPDATE import_key SET expires_at = now() - interval '1 minute'`)
	if code, _ := e.agent(key, "GET", "/capabilities", ""); code != 401 {
		t.Errorf("expired: %d", code)
	}
	// A new key revokes the one before it.
	second := e.issueKey(admin, "a", "", 201)
	if code, _ := e.agent(second, "GET", "/capabilities", ""); code != 200 {
		t.Errorf("new key: %d", code)
	}
	third := e.issueKey(admin, "a", "", 201)
	if code, _ := e.agent(second, "GET", "/capabilities", ""); code != 401 {
		t.Errorf("the replaced key still works: %d", code)
	}
	if e.count(`SELECT count(*) FROM import_key WHERE tenant_id = $1 AND revoked_at IS NULL`, e.ids["a"]) != 1 {
		t.Error("more than one active key for a shop")
	}
	// Revoked.
	if w := e.do("DELETE", "/api/v1/admin/shops/"+e.ids["a"]+"/import-key", "", admin); w.Code != 204 {
		t.Fatalf("revoke: %d", w.Code)
	}
	if code, _ := e.agent(third, "GET", "/capabilities", ""); code != 401 {
		t.Errorf("revoked: %d", code)
	}
	// A shop that stops being active takes its key with it.
	fourth := e.issueKey(admin, "a", "", 201)
	e.exec(`UPDATE tenant SET status = 'SUSPENSA' WHERE id = $1`, e.ids["a"])
	if code, _ := e.agent(fourth, "GET", "/capabilities", ""); code != 401 {
		t.Errorf("suspended shop: %d", code)
	}
}

func TestCapabilitiesTellTheAgentWhatItMayDo(t *testing.T) {
	e := setup(t)
	key := e.issueKey(e.templateAdmin(t), "a", "", 201)
	code, body := e.agent(key, "GET", "/capabilities", "")
	var c struct {
		SchemaVersion int
		Shop          struct{ Slug, Status string }
		Plan          struct {
			Limits struct{ MaxProducts, MaxProductPhotos int }
		}
		Limits    struct{ PhotoMaxBytes, StagedPhotosMax int }
		Models    []struct{ Key string }
		Allergens []string
	}
	if code != 200 || json.Unmarshal([]byte(body), &c) != nil {
		t.Fatalf("%d %s", code, body)
	}
	if c.SchemaVersion != 1 || c.Shop.Slug != "loja-a" || c.Shop.Status != "ATIVA" || c.Plan.Limits.MaxProducts == 0 ||
		c.Limits.PhotoMaxBytes != 8<<20 || c.Limits.StagedPhotosMax != 100 || len(c.Models) != 7 || len(c.Allergens) < 10 {
		t.Errorf("capabilities = %+v", c)
	}
	if strings.Contains(body, key) {
		t.Error("the answer repeats the secret")
	}
}

func TestTheProfileIsWrittenOnlyInTheKeysShopAndOnlyWhatWasSent(t *testing.T) {
	e := setup(t)
	key := e.issueKey(e.templateAdmin(t), "a", "", 201)
	owner := e.login("a@exemplo.test")
	other := e.login("b@exemplo.test")
	before, beforeA := e.settings(other), e.settings(owner)

	// The shop is the key's: nothing in the request can point somewhere else.
	code, body := e.agent(key, "PUT", "/profile?tenant_id="+e.ids["b"], `{"city":"Recife","aboutText":"Bolos de festa.","whatsapp":"(81) 91234-5678","instagramUsername":"https://instagram.com/primeiro.pedaco/","instagramEnabled":true}`, "X-Tenant-Id", e.ids["b"])
	if code != 200 {
		t.Fatalf("profile: %d %s", code, body)
	}
	got := e.settings(owner)
	if got.City != "Recife" || got.AboutText != "Bolos de festa." || got.Whatsapp != "+5581912345678" || got.InstagramUsername != "primeiro.pedaco" || !got.InstagramEnabled {
		t.Errorf("shop A = %+v", got)
	}
	if got.DisplayName != beforeA.DisplayName || got.Slug != beforeA.Slug || got.Status != beforeA.Status {
		t.Errorf("what was not sent changed: %+v, was %+v", got, beforeA)
	}
	if after := e.settings(other); after != before {
		t.Errorf("shop B changed: %+v, was %+v", after, before)
	}

	// A second call changes only what it carries; an empty text empties the field.
	if code, body = e.agent(key, "PUT", "/profile", `{"hours":"Seg a sáb","city":""}`); code != 200 {
		t.Fatalf("second: %d %s", code, body)
	}
	got = e.settings(owner)
	if got.Hours != "Seg a sáb" || got.City != "" || got.AboutText != "Bolos de festa." {
		t.Errorf("after the second call: %+v", got)
	}

	// It is audited as the key, not as a person, and only for shop A.
	if e.count(`SELECT count(*) FROM audit_log WHERE action = 'IMPORT_PROFILE_SAVED' AND actor_id IS NULL AND via_import_key IS NOT NULL AND tenant_id = $1`, e.ids["a"]) != 2 {
		t.Error("the profile writes were not audited as the key's")
	}
	if e.count(`SELECT count(*) FROM audit_log WHERE tenant_id = $1 AND via_import_key IS NOT NULL`, e.ids["b"]) != 0 {
		t.Error("shop B has an import audit row")
	}

	// What it refuses, and says why.
	for name, tc := range map[string]struct{ body, field string }{
		"unknown field":      {`{"city":"X","tenantId":"` + e.ids["b"] + `"}`, "unknown field"},
		"slug is not theirs": {`{"slug":"outro"}`, "unknown field"},
		"status":             {`{"status":"SUSPENSA"}`, "unknown field"},
		"nothing":            {`{}`, "body"},
		"long":               {`{"city":"` + strings.Repeat("a", 81) + `"}`, "city"},
		"empty name":         {`{"displayName":""}`, "displayName"},
		"bad phone":          {`{"whatsapp":"abc"}`, "whatsapp"},
		"button no profile":  {`{"instagramUsername":"","instagramEnabled":true}`, "instagramUsername"},
	} {
		code, body := e.agent(key, "PUT", "/profile", tc.body)
		if code != 400 || !strings.Contains(body, tc.field) {
			t.Errorf("%s: %d %s", name, code, body)
		}
	}
	if code, _ := e.agent(key, "PUT", "/profile", `{"city":"X"}`, "Content-Type", "text/plain"); code != 415 {
		t.Errorf("text/plain: %d", code)
	}
	if s := e.settings(owner); s.Slug != "loja-a" || s.Status != "ATIVA" {
		t.Errorf("a refused call changed the shop: %+v", s)
	}
}

func TestPhotosWaitForAProduct(t *testing.T) {
	e := setup(t)
	key := e.issueKey(e.templateAdmin(t), "a", "", 201)
	png := pngOf(120, 90, color.RGBA{190, 90, 70, 255})

	code, body := e.agent(key, "POST", "/photos", png, "Content-Type", "image/png")
	var ok struct {
		PhotoID       string
		Width, Height int
	}
	if code != 201 || json.Unmarshal([]byte(body), &ok) != nil || ok.PhotoID == "" || ok.Width == 0 {
		t.Fatalf("photo: %d %s", code, body)
	}
	if e.count(`SELECT count(*) FROM import_photo WHERE tenant_id = $1 AND id = $2 AND substring(content from 1 for 2) = '\xffd8'`, e.ids["a"], ok.PhotoID) != 1 {
		t.Error("the photo was not stored as a processed JPEG in shop A")
	}
	if e.count(`SELECT count(*) FROM import_photo WHERE tenant_id = $1`, e.ids["b"]) != 0 {
		t.Error("shop B has a staged photo")
	}
	// Not an image, and too large.
	if code, _ := e.agent(key, "POST", "/photos", "isto não é uma foto", "Content-Type", "image/png"); code != 422 {
		t.Errorf("text as a photo: %d", code)
	}
	if code, _ := e.agent(key, "POST", "/photos", strings.Repeat("a", 8<<20+1), "Content-Type", "image/png"); code != 413 {
		t.Errorf("9 MB: %d", code)
	}
	// The shop's staging area is bounded.
	e.exec(`INSERT INTO import_photo (tenant_id, key_id, content, width, height, expires_at)
		SELECT $1, k.id, '\xffd8'::bytea, 1, 1, now() + interval '1 hour' FROM import_key k, generate_series(1, 99) WHERE k.tenant_id = $1`, e.ids["a"])
	if code, body := e.agent(key, "POST", "/photos", png, "Content-Type", "image/png"); code != 409 || !strings.Contains(body, "TOO_MANY_STAGED") {
		t.Errorf("past the limit: %d %s", code, body)
	}
	// An expired photo no longer counts for the limit.
	e.exec(`UPDATE import_photo SET expires_at = now() - interval '1 hour' WHERE tenant_id = $1`, e.ids["a"])
	if code, _ := e.agent(key, "POST", "/photos", png, "Content-Type", "image/png"); code != 201 {
		t.Errorf("after they expired: %d", code)
	}
}

func TestTheLogoGoesToTheDraftAndNothingIsPublished(t *testing.T) {
	e := setup(t)
	key := e.issueKey(e.templateAdmin(t), "a", "", 201)
	publishedBefore := e.count(`SELECT count(*) FROM brand_revision`)

	code, body := e.agent(key, "POST", "/brand/logo", pngOf(300, 300, color.RGBA{98, 64, 38, 255}), "Content-Type", "image/png")
	var out struct {
		AssetID       string
		DraftRevision int
	}
	if code != 201 || json.Unmarshal([]byte(body), &out) != nil || out.AssetID == "" || out.DraftRevision < 1 {
		t.Fatalf("logo: %d %s", code, body)
	}
	if e.count(`SELECT count(*) FROM brand_draft WHERE tenant_id = $1 AND position($2 in config::text) > 0`, e.ids["a"], out.AssetID) != 1 {
		t.Error("the draft of shop A does not point to the logo")
	}
	if e.count(`SELECT count(*) FROM brand_draft WHERE tenant_id = $1`, e.ids["b"]) != 0 || e.count(`SELECT count(*) FROM brand_asset WHERE tenant_id = $1`, e.ids["b"]) != 0 {
		t.Error("shop B got a draft or an image")
	}
	if e.count(`SELECT count(*) FROM brand_revision`) != publishedBefore {
		t.Error("the logo was published")
	}
	if e.count(`SELECT count(*) FROM audit_log WHERE action = 'IMPORT_LOGO_SET' AND actor_id IS NULL AND via_import_key IS NOT NULL AND tenant_id = $1`, e.ids["a"]) != 1 {
		t.Error("the logo was not audited as the key's")
	}
	// An image that cannot be used changes nothing.
	if code, _ := e.agent(key, "POST", "/brand/logo", "nada", "Content-Type", "image/png"); code != 422 {
		t.Errorf("text as a logo: %d", code)
	}
	if e.count(`SELECT count(*) FROM brand_asset WHERE tenant_id = $1`, e.ids["a"]) != 1 {
		t.Error("a refused image left an asset behind")
	}
}

func TestTheKeyHasALimitOfCalls(t *testing.T) {
	e := setup(t)
	admin := e.templateAdmin(t)
	key := e.issueKey(admin, "a", "", 201)
	for i := 1; i <= 120; i++ {
		if code, _ := e.agent(key, "GET", "/capabilities", ""); code != 200 {
			t.Fatalf("call %d: %d", i, code)
		}
	}
	w := e.do("GET", "/api/v1/import/capabilities", "", nil, "Authorization", "Bearer "+key)
	if w.Code != 429 || w.Header().Get("Retry-After") == "" {
		t.Errorf("past the limit: %d %v", w.Code, w.Header())
	}
	// Another shop's key is not affected.
	other := e.issueKey(admin, "b", "", 201)
	if code, _ := e.agent(other, "GET", "/capabilities", ""); code != 200 {
		t.Errorf("another key: %d", code)
	}
}

func TestTheSweepRemovesOnlyStagedPhotosThatExpired(t *testing.T) {
	e := setup(t)
	key := e.issueKey(e.templateAdmin(t), "a", "", 201)
	png := pngOf(80, 60, color.RGBA{190, 90, 70, 255})
	for i := 0; i < 2; i++ {
		if code, _ := e.agent(key, "POST", "/photos", png, "Content-Type", "image/png"); code != 201 {
			t.Fatalf("photo %d: %d", i, code)
		}
	}
	e.exec(`UPDATE import_photo SET expires_at = now() - interval '1 minute' WHERE id = (SELECT id FROM import_photo ORDER BY created_at LIMIT 1)`)
	log := slog.New(slog.NewTextHandler(io.Discard, nil))
	if err := retention.Sweep(t.Context(), e.pool, e.store, log, time.Now()); err != nil {
		t.Fatal(err)
	}
	if n := e.count(`SELECT count(*) FROM import_photo`); n != 1 {
		t.Errorf("%d staged photos left, want the one that did not expire", n)
	}
}
