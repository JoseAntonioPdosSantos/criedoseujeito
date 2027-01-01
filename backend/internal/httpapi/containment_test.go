package httpapi_test

// Containment and hardening of the customer's global identity (decision 0061): the switches, the limits that hold
// across instances, the trail of sensitive actions, who may end whose session and the change of number under
// concurrency. Who may see what did not change with it, by the owner's decision.

import (
	"context"
	"io"
	"log/slog"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/httpapi"
)

// Each switch is on unless turned off, and off when what is set is not understood; what does not depend on it,
// orders and the end of the account among them, goes on.
func TestContainmentSwitches(t *testing.T) {
	for name, off := range map[string]func(t *testing.T, e *env, variable, feature string){
		"the variable":     func(t *testing.T, _ *env, variable, _ string) { t.Setenv(variable, "off") },
		"an unknown value": func(t *testing.T, _ *env, variable, _ string) { t.Setenv(variable, "sim") },
		"the platform's off": func(_ *testing.T, e *env, _, feature string) {
			e.exec(`INSERT INTO platform_switch (feature, off) VALUES ($1, true)`, feature)
		},
	} {
		t.Run(name, func(t *testing.T) {
			e := setup(t)
			e.publish(e.login("a@exemplo.test"), 1)
			owner := e.register("a", ana, "ana@exemplo.test")
			_, token := e.askLink("a", ana)
			e.enter(token)
			p := newPlatform(e)
			// On when nothing says otherwise.
			if !e.allShops(owner) {
				t.Fatal("the space is not on by default")
			}
			o, _ := p.offer(proofNew, askMove, owner)

			off(t, e, "MC_FEATURE_SPACE", "space")
			if e.allShops(owner) || !strings.Contains(e.account("GET", "/me", "", owner).Body.String(), `"space":false`) {
				t.Error("space still on")
			}
			_, otherToken := e.askLink("a", stranger)
			visitor, _ := e.enter(otherToken)
			if w := e.account("POST", "/code", "", visitor); w.Code != 503 {
				t.Errorf("space off, code to a visitor: %d %s", w.Code, w.Body)
			}
			for _, call := range [][3]string{{"PUT", "/handle", `{"handle":"ana.doces","permanent":true}`},
				{"POST", "/shops/loja-a/open", ""}} {
				if w := e.account(call[0], call[1], call[2], owner); w.Code != 503 {
					t.Errorf("space off %s %s: %d %s", call[0], call[1], w.Code, w.Body)
				}
			}

			off(t, e, "MC_FEATURE_NUMBER_CHANGE", "number_change")
			for _, call := range [][3]string{{"GET", numberAt, ""}, {"POST", numberAt, rightPw}, {"POST", numberAt + "/code", `{"phone":"` + newAna + `"}`},
				{"POST", numberAt + "/verify", `{"phone":"` + newAna + `","code":"123456"}`}, {"POST", proofNew, askMove}} {
				if w := e.do(call[0], call[1], call[2], owner); w.Code != 503 {
					t.Errorf("number off %s %s: %d %s", call[0], call[1], w.Code, w.Body)
				}
			}

			off(t, e, "MC_FEATURE_PLATFORM_PROOF", "platform_proof")
			if got := p.writes(ana, o.Message); got != "" {
				t.Errorf("the platform answered while off: %q", got)
			}
			if w := e.do("POST", proofNew, askMove, owner); w.Code != 503 {
				t.Errorf("offered while off: %d", w.Code)
			}
			for _, path := range []string{"/proof", "/proof/session"} {
				if w := e.do("POST", "/api/v1/public/shops/loja-a"+path, `{}`, nil); w.Code != 503 {
					t.Errorf("shop page %s while off: %d", path, w.Code)
				}
			}
			// Orders go on: the link of the shop still opens it.
			_, token = e.askLink("a", ana)
			if _, shop := e.enter(token); shop == nil {
				t.Error("the shop stopped")
			}
			// And so do the rights: the person still ends their account.
			if w := e.account("DELETE", "", `{"currentPassword":"senha-de-teste-7k2"}`, owner); w.Code != 204 {
				t.Errorf("deletion with everything off: %d %s", w.Code, w.Body)
			}
		})
	}
}

func TestLimitsHoldAcrossInstancesAndRestarts(t *testing.T) {
	e := setup(t)
	// Another instance of the program over the same database, which is also what a restart is.
	other, err := httpapi.New(e.pool, e.links, e.wa, e.store, slog.New(slog.NewTextHandler(io.Discard, nil)))
	if err != nil {
		t.Fatal(err)
	}
	const wrong = `{"email":"ana@exemplo.test","password":"errada-errada"}`
	for range 5 {
		if w := e.account("POST", "/login", wrong, nil); w.Code != http.StatusUnauthorized {
			t.Fatalf("try: %d", w.Code)
		}
	}
	w := httptest.NewRecorder()
	other.ServeHTTP(w, newRequest("POST", "/api/v1/account/login", wrong))
	if w.Code != http.StatusTooManyRequests {
		t.Errorf("the sixth try in another instance: %d", w.Code)
	}
	if n := e.count(`SELECT count(*) FROM rate_limit WHERE position('ana@' IN encode(key, 'escape')) > 0`); n != 0 {
		t.Errorf("the e-mail is kept readable: %d", n)
	}
	// Tries made at the same moment are all counted.
	e.exec(`DELETE FROM rate_limit`)
	codes := make(chan int, 12)
	for range 12 {
		go func() { codes <- e.account("POST", "/login", wrong, nil).Code }()
	}
	refused := 0
	for range 12 {
		if <-codes == http.StatusTooManyRequests {
			refused++
		}
	}
	if refused != 7 {
		t.Errorf("refused of twelve at once: %d", refused)
	}
}

// The trail says what was done, never a code, a number, an e-mail or a password, and the application cannot read
// or change it.
func TestSensitiveActionsLeaveATrailWithoutPersonalData(t *testing.T) {
	e := setup(t)
	e.publish(e.login("a@exemplo.test"), 1)
	owner := e.register("a", ana, "ana@exemplo.test")
	e.account("POST", "/login", `{"email":"ana@exemplo.test","password":"errada-errada"}`, nil)
	e.account("DELETE", "/sessions", "", owner)
	var trail string
	if err := e.admin.QueryRow(context.Background(), `SELECT coalesce(string_agg(row_to_json(s)::text, ' '), '') FROM security_event s`).Scan(&trail); err != nil {
		t.Fatal(err)
	}
	for _, want := range []string{"credentials.set", "login.password", "sessions.end", `"ok":false`} {
		if !strings.Contains(trail, want) {
			t.Errorf("missing %s: %s", want, trail)
		}
	}
	for _, secret := range []string{ana, "ana@", "senha-de-teste", "errada"} {
		if strings.Contains(trail, secret) {
			t.Errorf("the trail holds %q", secret)
		}
	}
	for _, q := range []string{`SELECT event FROM security_event`, `UPDATE security_event SET ok = true`, `DELETE FROM account_tombstone`} {
		if _, err := e.pool.Exec(context.Background(), q); err == nil || !strings.Contains(err.Error(), "permission denied") {
			t.Errorf("%s: %v", q, err)
		}
	}
}

// A link can be forwarded: a session of only a link ends no session, not even another of a link.
func TestASessionByLinkEndsNoSession(t *testing.T) {
	e := setup(t)
	e.publish(e.login("a@exemplo.test"), 1)
	owner := e.register("a", ana, "ana@exemplo.test")
	_, token := e.askLink("a", ana)
	first, _ := e.enter(token)
	second, _ := e.enter(token)
	if w := e.account("DELETE", "/sessions", "", first); w.Code != 403 || !strings.Contains(w.Body.String(), "LOGIN_REQUIRED") {
		t.Fatalf("end by a link: %d %s", w.Code, w.Body)
	}
	for name, c := range map[string]*http.Cookie{"password": owner, "the other link": second} {
		if w := e.account("GET", "/me", "", c); w.Code != 200 {
			t.Errorf("the %s session ended: %d", name, w.Code)
		}
	}
	// Who is signed in ends them all.
	if w := e.account("DELETE", "/sessions", "", owner); w.Code != 204 {
		t.Fatalf("end: %d", w.Code)
	}
	if w := e.account("GET", "/me", "", first); w.Code != 401 {
		t.Errorf("the link session stayed: %d", w.Code)
	}
}

// The move and the messages that make links happen at the same time: neither waits for the other for ever, and the
// move is whole or not at all. Finished orders keep the contact they were made with.
func TestTheNumberMovesWhileLinksAreMade(t *testing.T) {
	e := setup(t)
	for _, s := range []string{"a", "b"} {
		e.publish(e.login(s+"@exemplo.test"), 1)
	}
	e.askLink("b", ana)
	owner := e.register("a", ana, "ana@exemplo.test")
	e.orderIn("a", ana, "CAS-AAAA", "CANCELADO", time.Hour, "")
	e.orderIn("a", ana, "CAS-BBBB", "ENVIADO", time.Hour, "")
	p := newPlatform(e)
	p.prove(owner, newAna)
	// What the chat does when it sends a link, without its own limits on how often a contact is answered.
	shops := map[string]string{}
	for _, slug := range []string{"loja-a", "loja-b"} {
		var id string
		if err := e.admin.QueryRow(context.Background(), `SELECT id::text FROM tenant WHERE slug = $1`, slug).Scan(&id); err != nil {
			t.Fatal(err)
		}
		shops[slug] = id
	}
	done := make(chan struct{})
	go func() {
		defer close(done)
		for range 25 {
			for slug, number := range map[string]string{"loja-a": ana, "loja-b": newAna} {
				id := shops[slug]
				if err := db.WithTenant(context.Background(), e.pool, id, func(tx pgx.Tx) error {
					_, err := e.links.Ensure(context.Background(), tx, id, number, "Ana", true)
					return err
				}); err != nil {
					t.Errorf("a link while moving: %v", err)
				}
			}
		}
	}()
	codes := make(chan int, 2)
	for range 2 {
		go func() { codes <- e.do("POST", numberAt, yesMerge, owner).Code }()
	}
	first, second := <-codes, <-codes
	select {
	case <-done:
	case <-time.After(30 * time.Second):
		t.Fatal("stuck")
	}
	// The proof serves once.
	moved := 0
	for _, code := range []int{first, second} {
		if code >= 500 {
			t.Errorf("server error: %d", code)
		}
		if code == 204 {
			moved++
		}
	}
	if moved > 1 {
		t.Errorf("moved twice: %d and %d", first, second)
	}
	at := ana
	if moved == 1 {
		at = newAna
	}
	if n := e.count(`SELECT count(*) FROM customer_account WHERE email = 'ana@exemplo.test' AND phone = $1`, at); n != 1 {
		t.Errorf("the account is not whole: %d %d", first, second)
	}
	if moved == 1 {
		if n := e.count(`SELECT count(*) FROM order_pii p JOIN customer_order o ON o.id = p.order_id WHERE o.status = 'CANCELADO' AND p.phone = $1`, ana); n != 1 {
			t.Errorf("the finished order was rewritten: %d", n)
		}
		if n := e.count(`SELECT count(*) FROM order_pii p JOIN customer_order o ON o.id = p.order_id WHERE o.status = 'ENVIADO' AND p.phone = $1`, newAna); n != 1 {
			t.Errorf("the open order did not follow: %d", n)
		}
	}
}
