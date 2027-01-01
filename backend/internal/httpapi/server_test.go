package httpapi_test

import (
	"context"
	"encoding/json"
	"fmt"
	"io"
	"log/slog"
	"net/http"
	"net/http/httptest"
	"strings"
	"sync"
	"testing"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"criedoseujeito/api/internal/attendance"
	"criedoseujeito/api/internal/chat"
	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/httpapi"
	"criedoseujeito/api/internal/identity"
	"criedoseujeito/api/internal/photos"
	"criedoseujeito/api/internal/tenant"
	"criedoseujeito/api/internal/testdb"
	"criedoseujeito/api/internal/whatsapp"
)

const password = "senha-de-teste-7k2"

// fakeWhatsApp records which shop each call was made for.
type fakeWhatsApp struct {
	calls []string
	sent  []string // "phone: text"
	down  bool
	// online makes Status report a connected WhatsApp.
	online bool
	// connections are what List returns, for the tests that need some.
	connections []whatsapp.Connection
	// platform is the number of the platform's connection; empty means it has none.
	platform string
	// keep makes a pairing show up in the list, as the worker does.
	keep bool
	mu   sync.Mutex
}

func (f *fakeWhatsApp) Send(_ context.Context, id, phone, text string) error {
	if f.down {
		return whatsapp.ErrNotConnected
	}
	f.sent = append(f.sent, id+" "+phone+": "+text)
	return nil
}
func (f *fakeWhatsApp) Status(_ context.Context, id string) whatsapp.Status {
	f.calls = append(f.calls, "status "+id)
	if id == whatsapp.PlatformID {
		if f.platform == "" {
			return whatsapp.Status{State: whatsapp.StateDisconnected}
		}
		return whatsapp.Status{State: whatsapp.StateConnected, Phone: f.platform}
	}
	if f.online {
		return whatsapp.Status{State: whatsapp.StateConnected}
	}
	return whatsapp.Status{State: whatsapp.StateDisconnected}
}
func (f *fakeWhatsApp) List(_ context.Context, id string) ([]whatsapp.Connection, error) {
	f.mu.Lock()
	defer f.mu.Unlock()
	f.calls = append(f.calls, "list "+id)
	if f.connections != nil {
		return f.connections, nil
	}
	return []whatsapp.Connection{}, nil
}
func (f *fakeWhatsApp) Pair(_ context.Context, id, label string) (whatsapp.Connection, error) {
	f.mu.Lock()
	defer f.mu.Unlock()
	f.calls = append(f.calls, "pair "+id)
	if f.keep {
		f.connections = append(f.connections, whatsapp.Connection{ID: fmt.Sprint(len(f.connections))})
	}
	return whatsapp.Connection{ID: "c1", Label: label, Status: whatsapp.Status{State: whatsapp.StatePairing}}, nil
}
func (f *fakeWhatsApp) Rename(_ context.Context, id, conn, label string) (whatsapp.Connection, error) {
	f.calls = append(f.calls, "rename "+id+" "+conn)
	return whatsapp.Connection{ID: conn, Label: label}, nil
}
func (f *fakeWhatsApp) Logout(_ context.Context, id, conn string) error {
	f.calls = append(f.calls, "logout "+id+" "+conn)
	return nil
}

type env struct {
	bot     *chat.Service
	wa      *fakeWhatsApp
	t       *testing.T
	handler http.Handler
	admin   *pgx.Conn
	ids     map[string]string
	pool    *pgxpool.Pool
	store   *photos.Store
	dir     string
	mail    string // where the pictures are kept
	links   *attendance.Links
}

// setup creates shops A and B, each with an owner, and an attendant in A.
func setup(t *testing.T) *env {
	t.Helper()
	return setupOn(t, testdb.New(t))
}

// setupOn is the same over a database the caller made, as one stopped at an earlier migration.
func setupOn(t *testing.T, d testdb.DB) *env {
	t.Helper()
	ctx := context.Background()
	pool, err := db.Open(ctx, d.App)
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(pool.Close)
	links, err := attendance.New(pool, strings.Repeat("ab", 32), "https://criedoseujeito.test")
	if err != nil {
		t.Fatal(err)
	}
	wa := &fakeWhatsApp{}
	mail := t.TempDir() // every e-mail the system sends becomes a file here
	t.Setenv("MC_MAIL_DIR", mail)
	dir := t.TempDir()
	store, err := photos.NewStore(dir)
	if err != nil {
		t.Fatal(err)
	}
	handler, err := httpapi.New(pool, links, wa, store, slog.New(slog.NewTextHandler(io.Discard, nil)))
	if err != nil {
		t.Fatal(err)
	}
	admin, err := pgx.Connect(ctx, d.Admin)
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { admin.Close(ctx) })
	e := &env{t: t, handler: handler, admin: admin, ids: map[string]string{}, wa: wa, bot: chat.New(pool, links), pool: pool, store: store, dir: dir, mail: mail, links: links}

	for _, s := range []string{"a", "b"} {
		uid := identity.NewUserID()
		hash, err := identity.HashPassword(uid, password)
		if err != nil {
			t.Fatal(err)
		}
		if err := tenant.CreateShop(ctx, d.Owner, "loja-"+s, "Loja "+strings.ToUpper(s), s+"@exemplo.test", uid, hash); err != nil {
			t.Fatal(err)
		}
		var id string
		if err := admin.QueryRow(ctx, `SELECT id FROM tenant WHERE slug = $1`, "loja-"+s).Scan(&id); err != nil {
			t.Fatal(err)
		}
		e.ids[s] = id
	}
	e.newUser("atendente@exemplo.test")
	e.exec(`INSERT INTO membership (user_id, tenant_id, role)
		SELECT id, $1, 'ATTENDANT' FROM app_user WHERE email = 'atendente@exemplo.test'`, e.ids["a"])
	return e
}

func (e *env) exec(sql string, args ...any) {
	e.t.Helper()
	if _, err := e.admin.Exec(context.Background(), sql, args...); err != nil {
		e.t.Fatal(err)
	}
}

func (e *env) do(method, path, body string, cookie *http.Cookie, headers ...string) *httptest.ResponseRecorder {
	r := httptest.NewRequest(method, path, strings.NewReader(body))
	if body != "" {
		r.Header.Set("Content-Type", "application/json")
	}
	for i := 0; i+1 < len(headers); i += 2 {
		r.Header.Set(headers[i], headers[i+1])
	}
	if cookie != nil {
		r.AddCookie(cookie)
	}
	w := httptest.NewRecorder()
	e.handler.ServeHTTP(w, r)
	return w
}

func (e *env) login(email string) *http.Cookie {
	e.t.Helper()
	w := e.do("POST", "/api/v1/shop/auth/login", `{"email":"`+email+`","password":"`+password+`"}`, nil)
	if w.Code != http.StatusOK {
		e.t.Fatalf("login %s: %d %s", email, w.Code, w.Body)
	}
	c := w.Result().Cookies()[0]
	if !c.HttpOnly || !c.Secure || c.SameSite != http.SameSiteLaxMode || !strings.HasPrefix(c.Name, "__Host-") {
		e.t.Errorf("weak session cookie: %+v", c)
	}
	return c
}

func (e *env) settings(c *http.Cookie) tenant.Settings {
	e.t.Helper()
	w := e.do("GET", "/api/v1/shop/settings", "", c)
	var s tenant.Settings
	if w.Code != http.StatusOK || json.Unmarshal(w.Body.Bytes(), &s) != nil {
		e.t.Fatalf("get settings: %d %s", w.Code, w.Body)
	}
	return s
}

func TestShopsAreIsolated(t *testing.T) {
	e := setup(t)
	a, b := e.login("a@exemplo.test"), e.login("b@exemplo.test")
	before := e.settings(b)

	// Shop A tries to point the request at shop B in every place it can.
	body := `{"displayName":"Primeiro Pedaço","city":"Recife","whatsapp":"(81) 91234-5678",
		"instagramUsername":"https://instagram.com/primeiro.pedaco/","instagramEnabled":true,
		"tenantId":"` + e.ids["b"] + `","tenant_id":"` + e.ids["b"] + `","slug":"loja-b","status":"ENCERRADA"}`
	w := e.do("PUT", "/api/v1/shop/settings?tenant_id="+e.ids["b"], body, a, "X-Tenant-Id", e.ids["b"])
	if w.Code != http.StatusOK {
		t.Fatalf("update: %d %s", w.Code, w.Body)
	}

	got := e.settings(a)
	want := tenant.Settings{
		Slug: "loja-a", DisplayName: "Primeiro Pedaço", Status: "ATIVA", City: "Recife",
		Whatsapp: "+5581912345678", InstagramUsername: "primeiro.pedaco", InstagramEnabled: true,
		InstagramURL: "https://www.instagram.com/primeiro.pedaco/", Timezone: "America/Sao_Paulo",
	}
	if got != want {
		t.Errorf("shop A = %+v, want %+v", got, want)
	}
	if after := e.settings(b); after != before {
		t.Errorf("shop B changed: %+v, was %+v", after, before)
	}

	var audited string
	if err := e.admin.QueryRow(context.Background(), `SELECT string_agg(tenant_id::text, ',') FROM audit_log`).Scan(&audited); err != nil {
		t.Fatal(err)
	}
	if audited != e.ids["a"] {
		t.Errorf("audit entries for %s, want one for shop A", audited)
	}
}

func TestRolesAndSessions(t *testing.T) {
	e := setup(t)
	attendant := e.login("atendente@exemplo.test")
	if s := e.settings(attendant); s.Slug != "loja-a" {
		t.Errorf("attendant sees %s", s.Slug)
	}
	if w := e.do("PUT", "/api/v1/shop/settings", `{"displayName":"X"}`, attendant); w.Code != http.StatusForbidden {
		t.Errorf("attendant updating settings: %d", w.Code)
	}
	if w := e.do("GET", "/api/v1/shop/settings", "", nil); w.Code != http.StatusUnauthorized {
		t.Errorf("no session: %d", w.Code)
	}

	// Each of these ends a session that was working.
	for name, end := range map[string]func(*http.Cookie){
		"logout": func(c *http.Cookie) {
			if w := e.do("POST", "/api/v1/shop/auth/logout", "", c); w.Code != http.StatusNoContent {
				t.Errorf("logout: %d", w.Code)
			}
		},
		"idle":    func(*http.Cookie) { e.exec(`UPDATE staff_session SET last_seen_at = now() - interval '13 hours'`) },
		"expired": func(*http.Cookie) { e.exec(`UPDATE staff_session SET expires_at = now() - interval '1 second'`) },
		"membership revoked": func(*http.Cookie) {
			e.exec(`UPDATE membership SET status = 'REVOKED' WHERE tenant_id = $1`, e.ids["b"])
		},
	} {
		e.exec(`UPDATE membership SET status = 'ACTIVE'`)
		c := e.login("b@exemplo.test")
		end(c)
		if w := e.do("GET", "/api/v1/shop/me", "", c); w.Code != http.StatusUnauthorized {
			t.Errorf("after %s: %d, want 401", name, w.Code)
		}
	}
}

func TestLoginDefences(t *testing.T) {
	e := setup(t)
	attempt := func(email, pass string, headers ...string) *httptest.ResponseRecorder {
		return e.do("POST", "/api/v1/shop/auth/login", `{"email":"`+email+`","password":"`+pass+`"}`, nil, headers...)
	}

	wrong, unknown := attempt("a@exemplo.test", "senha-errada-123"), attempt("ninguem@exemplo.test", password)
	title := func(w *httptest.ResponseRecorder) string {
		var p struct{ Title, Code string }
		_ = json.Unmarshal(w.Body.Bytes(), &p)
		return p.Code + " " + p.Title
	}
	if wrong.Code != 401 || unknown.Code != 401 || title(wrong) != title(unknown) {
		t.Errorf("failures differ: %d %q / %d %q", wrong.Code, title(wrong), unknown.Code, title(unknown))
	}

	if w := attempt("a@exemplo.test", password, "Sec-Fetch-Site", "cross-site"); w.Code != http.StatusForbidden {
		t.Errorf("cross-site login: %d", w.Code)
	}
	if w := e.do("POST", "/api/v1/shop/auth/login", `{}`, nil, "Content-Type", "text/plain"); w.Code != http.StatusUnsupportedMediaType {
		t.Errorf("form-like content type: %d", w.Code)
	}

	for range 5 {
		attempt("b@exemplo.test", "senha-errada-123")
	}
	if w := attempt("B@exemplo.test ", password); w.Code != http.StatusTooManyRequests {
		t.Errorf("sixth attempt: %d, want 429", w.Code)
	}
}

// newUser is an account with the tests' password, and no shop.
func (e *env) newUser(email string) {
	e.t.Helper()
	uid := identity.NewUserID()
	hash, err := identity.HashPassword(uid, password)
	if err != nil {
		e.t.Fatal(err)
	}
	e.exec(`INSERT INTO app_user (id, email, password_hash) VALUES ($1, $2, $3)`, uid, email, hash)
}
