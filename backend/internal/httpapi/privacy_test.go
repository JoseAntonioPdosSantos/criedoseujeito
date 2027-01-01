package httpapi_test

import (
	"context"
	"encoding/json"
	"io"
	"log/slog"
	"net/http"
	"strings"
	"sync"
	"testing"
	"time"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/retention"
	"criedoseujeito/api/internal/testdb"
	"criedoseujeito/api/internal/whatsapp/sessions"
)

// Rights over one's own data (E-V2-08) and the protection of who receives presents (E-V2-09).

func (e giftEnv) switchOff(feature string, off bool) {
	e.t.Helper()
	e.exec(`INSERT INTO platform_switch (feature, off) VALUES ($1, $2) ON CONFLICT (feature) DO UPDATE SET off = excluded.off`, feature, off)
}

func TestRightsDoNotDependOnTheFunctionsBeingOn(t *testing.T) {
	e := newGiftEnv(t, true, true)
	anaP, biaP, _ := e.friends()
	if code, body := e.order(anaP, "", "chave-pedido-da-ana-01", "brigadeiro"); code != 201 {
		t.Fatalf("order: %d %s", code, body)
	}
	e.switchOff("gifts", true)
	e.switchOff("health", true)
	e.want("GET", "/gifts", "", anaP.account, 404)
	e.want("GET", "/health", "", anaP.account, 404)

	// Nobody, and a session of a link, get nothing: a link can be forwarded.
	for _, path := range []string{"/privacy"} {
		e.want("GET", path, "", nil, 401)
		if got := e.want("GET", path, "", anaP.link, 409); !strings.Contains(got, "NEED_PASSWORD") || strings.Contains(got, "amendoim") {
			t.Errorf("by link: %s", got)
		}
	}
	e.want("POST", "/privacy/export", `{"password":"`+password+`"}`, anaP.link, 409)
	e.want("DELETE", "/privacy/consents/HEALTH_SELF", "", anaP.link, 409)

	shown := e.want("GET", "/privacy", "", anaP.account, 200)
	if !strings.Contains(shown, `"health":true`) || strings.Contains(shown, "amendoim") {
		t.Errorf("summary: %s", shown)
	}
	e.want("POST", "/privacy/export", `{"password":"errada-errada-1"}`, anaP.account, 422)
	copyOf := e.want("POST", "/privacy/export", `{"password":"`+password+`"}`, anaP.account, 200)
	for _, want := range []string{"amendoim", "HEALTH_GIFT", ana, "notIncluded", `"partial":false`, `"contactName":"Ana"`} {
		if !strings.Contains(copyOf, want) {
			t.Errorf("the copy lacks %q: %s", want, copyOf)
		}
	}
	for _, other := range []string{bia, biaP.id, "bia@exemplo.test", "password_hash"} {
		if strings.Contains(copyOf, other) {
			t.Errorf("the copy holds %q", other)
		}
	}
	if theirs := e.want("POST", "/privacy/export", `{"password":"`+password+`"}`, biaP.account, 200); strings.Contains(theirs, "amendoim") || strings.Contains(theirs, ana) {
		t.Errorf("another person's copy: %s", theirs)
	}
	// Another site cannot ask for it with the person's cookie.
	if w := e.do("POST", "/api/v1/account/privacy/export", `{"password":"`+password+`"}`, anaP.account, "Sec-Fetch-Site", "cross-site"); w.Code != 403 {
		t.Errorf("cross site: %d", w.Code)
	}

	e.want("DELETE", "/privacy/consents/NADA", "", anaP.account, 404)
	e.want("DELETE", "/privacy/consents/HEALTH_SELF", "", anaP.account, 204)
	if n := e.count(`SELECT count(*) FROM account_restriction`); n != 0 {
		t.Errorf("allergies kept after withdrawal: %d", n)
	}
	if n := e.count(`SELECT count(*) FROM account_consent WHERE account_id = $1 AND revoked_at IS NULL AND purpose LIKE 'HEALTH%'`, anaP.id); n != 0 {
		t.Errorf("consents still live: %d", n)
	}
	e.want("DELETE", "/privacy/consents/GIFT", "", anaP.account, 204)
	if n := e.count(`SELECT count(*) FROM gift_grant WHERE revoked_at IS NULL`); n != 0 {
		t.Errorf("permissions still live: %d", n)
	}
	// What was done is on the trail, with nothing personal.
	if n := e.count(`SELECT count(*) FROM security_event WHERE account_id = $1 AND event IN ('privacy.export', 'privacy.revoke')`, anaP.id); n < 4 {
		t.Errorf("trail: %d", n)
	}
	// Copies are limited.
	last := 0
	for range 6 {
		last = e.account("POST", "/privacy/export", `{"password":"`+password+`"}`, anaP.account).Code
	}
	if last != http.StatusTooManyRequests {
		t.Errorf("no limit on copies: %d", last)
	}
}

// A containment switch is not widened by the rights: what the session may not see stays out, and that is said.
func TestACopyDoesNotWidenContainment(t *testing.T) {
	e := newGiftEnv(t, false, false)
	p := e.person(ana, "ana@exemplo.test")
	e.switchOff("space", true)
	got := e.want("POST", "/privacy/export", `{"password":"`+password+`"}`, p.account, 200)
	if !strings.Contains(got, `"partial":true`) || !strings.Contains(got, `"shops":[]`) {
		t.Errorf("contained: %s", got)
	}
}

func TestBlockingAPerson(t *testing.T) {
	e := newGiftEnv(t, true, true)
	anaP, biaP, grant := e.friends()
	caioP := e.person(caio, "caio@exemplo.test")
	given := e.state(anaP).Given
	e.want("POST", "/gifts/grants/"+grant+"/block", "", biaP.account, 404) // only who gave the permission
	e.want("POST", "/gifts/grants/"+grant+"/block", "", anaP.link, 409)
	e.want("POST", "/gifts/grants/"+given[0].ID+"/block", "", anaP.account, 204)
	if code, _ := e.menuOf(biaP, grant); code != 409 {
		t.Errorf("menu after blocking: %d", code)
	}
	// A new invitation is answered as one that does not exist, and stays for who it was meant for.
	_, token := e.invite(anaP)
	e.want("POST", "/gifts/redeem", `{"token":"`+token+`"}`, biaP.account, 404)
	e.want("POST", "/gifts/redeem", `{"token":"`+token+`"}`, caioP.account, 204)

	var state struct{ Blocked []struct{ ID string } }
	if err := json.Unmarshal([]byte(e.want("GET", "/gifts", "", anaP.account, 200)), &state); err != nil || len(state.Blocked) != 1 {
		t.Fatalf("blocked: %+v %v", state, err)
	}
	e.want("DELETE", "/gifts/blocks/"+state.Blocked[0].ID, "", biaP.account, 404)
	e.want("DELETE", "/gifts/blocks/"+state.Blocked[0].ID, "", anaP.link, 409)
	e.want("DELETE", "/gifts/blocks/"+state.Blocked[0].ID, "", anaP.account, 204)
	_, token = e.invite(anaP)
	e.want("POST", "/gifts/redeem", `{"token":"`+token+`"}`, biaP.account, 204)
}

// Blocking and accepting at the same moment never leave a live permission to a blocked person.
func TestBlockingWhileAccepting(t *testing.T) {
	e := newGiftEnv(t, true, true)
	anaP, biaP, _ := e.friends()
	_, token := e.invite(anaP)
	given := e.state(anaP).Given[0].ID
	var wg sync.WaitGroup
	wg.Add(2)
	go func() {
		defer wg.Done()
		e.account("POST", "/gifts/redeem", `{"token":"`+token+`"}`, biaP.account)
	}()
	go func() {
		defer wg.Done()
		e.account("POST", "/gifts/grants/"+given+"/block", "", anaP.account)
	}()
	wg.Wait()
	var live, blocked int
	if err := e.pool.QueryRow(context.Background(), `SELECT (SELECT count(*) FROM gift_grant WHERE owner_id = $1 AND giver_id = $2 AND revoked_at IS NULL),
		(SELECT count(*) FROM gift_block WHERE owner_id = $1 AND blocked_id = $2)`, anaP.id, biaP.id).Scan(&live, &blocked); err != nil {
		t.Fatal(err)
	}
	// Either the block found the old permission (and the new one was refused), or the acceptance ended it first and
	// the block, over an ended permission, still took effect: in both a blocked person keeps nothing.
	if blocked != 1 || live != 0 {
		t.Errorf("blocked %d, live permissions %d", blocked, live)
	}
}

func TestChoosingForSomeoneIsBoundedAndSaysNothing(t *testing.T) {
	e := newGiftEnv(t, true, true)
	_, biaP, grant := e.friends()
	r := newRequest("GET", "/api/v1/public/catalog", "")
	r.Header.Set("X-Choosing-For", grant)
	r.AddCookie(biaP.shop)
	r.AddCookie(biaP.account)
	w := serve(e.env, r)
	if w.Code != 200 || w.Header().Get("Cache-Control") != "no-store" {
		t.Errorf("menu for someone: %d cache %q", w.Code, w.Header().Get("Cache-Control"))
	}
	last, body := 0, ""
	for range 300 {
		last, body = e.menuOf(biaP, grant)
	}
	if last != 409 || !strings.Contains(body, "GIFT_UNAVAILABLE") {
		t.Errorf("after 300 requests: %d %s", last, body)
	}
	if code, _ := e.menuOf(biaP, ""); code != 200 {
		t.Errorf("ordinary buying: %d", code)
	}
}

// The dry run of the WhatsApp store (E-V2-08) counts and changes nothing.
func TestTheWhatsAppStoreIsOnlyCounted(t *testing.T) {
	ctx := context.Background()
	d := testdb.New(t)
	conn, err := pgx.Connect(ctx, d.Chat)
	if err != nil {
		t.Fatal(err)
	}
	defer conn.Close(ctx)
	pool, err := db.Open(ctx, d.App)
	if err != nil {
		t.Fatal(err)
	}
	defer pool.Close()
	// The library creates its own tables, as the worker does.
	if _, err := sessions.New(ctx, d.Chat, pool, nil, slog.New(slog.NewTextHandler(io.Discard, nil))); err != nil {
		t.Fatal(err)
	}
	now := time.Now()
	for _, stmt := range []string{
		`INSERT INTO whatsmeow_privacy_tokens (our_jid, their_jid, token, timestamp) VALUES ('a', '5581999990000@s.whatsapp.net', '\x00', 1)`,
		`INSERT INTO whatsmeow_lid_map (lid, pn) VALUES ('1', '+5581999990000')`,
	} {
		if _, err := conn.Exec(ctx, stmt); err != nil {
			t.Fatal(err)
		}
	}
	report, err := retention.WhatsAppReport(ctx, conn, 30*24*time.Hour, 100, now)
	if err != nil {
		t.Fatal(err)
	}
	got := map[string]retention.WhatsAppTable{}
	for _, r := range report {
		got[r.Table] = r
	}
	if r := got["whatsmeow_privacy_tokens"]; r.WouldDelete != 1 || r.Numbers != 1 {
		t.Errorf("tokens: %+v", r)
	}
	if r := got["whatsmeow_lid_map"]; r.Dated || r.WouldDelete != 0 || r.Plus != 1 {
		t.Errorf("map: %+v", r)
	}
	var left int
	if err := conn.QueryRow(ctx, `SELECT (SELECT count(*) FROM whatsmeow_privacy_tokens) + (SELECT count(*) FROM whatsmeow_lid_map)`).Scan(&left); err != nil || left != 2 {
		t.Errorf("rows were deleted: %d %v", left, err)
	}
	if _, err := retention.WhatsAppReport(ctx, conn, 0, 100, now); err == nil {
		t.Error("a limit of nothing was accepted")
	}
}
