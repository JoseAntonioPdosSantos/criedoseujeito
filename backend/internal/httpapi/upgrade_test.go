package httpapi_test

import (
	"context"
	"net/http"
	"testing"

	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/identity"
	"criedoseujeito/api/internal/testdb"
)

// An account that had a password before migration 067: it keeps the password and its orders, but starts with the
// e-mail not confirmed, so it is shown nothing of other shops until the link sent at sign-in is used (0063).
func TestAccountWithPasswordFromBeforeEmailConfirmation(t *testing.T) {
	d := testdb.Before(t, "067_")
	e := setupOn(t, d)
	for _, s := range []string{"a", "b"} {
		e.publish(e.login(s+"@exemplo.test"), 1)
		e.askLink(s, ana) // the bot of the shop: a verified number, with its account
	}
	var id string
	if err := e.admin.QueryRow(context.Background(), `SELECT id FROM customer_account WHERE phone = $1`, ana).Scan(&id); err != nil {
		t.Fatal(err)
	}
	stored, err := identity.HashPassword(id, ownPassword)
	if err != nil {
		t.Fatal(err)
	}
	e.exec(`UPDATE customer_account SET email = 'antiga@exemplo.test', password_hash = $2 WHERE id = $1`, id, stored)
	e.orderIn("a", ana, "A-ANTES", "CONFIRMADO", 0, "Rua das Flores, 1")
	e.orderIn("b", ana, "B-ANTES", "ENVIADO", 0, "")

	for range 2 { // applying what is pending, and again
		if err := db.Migrate(context.Background(), d.Owner); err != nil {
			t.Fatal(err)
		}
	}
	var unconfirmed, kept bool
	if err := e.admin.QueryRow(context.Background(), `SELECT email_verified_at IS NULL, password_hash = $2 FROM customer_account WHERE id = $1`,
		id, stored).Scan(&unconfirmed, &kept); err != nil || !unconfirmed || !kept {
		t.Fatalf("after the migration: unconfirmed %v, same hash %v, %v", unconfirmed, kept, err)
	}

	w := e.account("POST", "/login", `{"email":"antiga@exemplo.test","password":"`+ownPassword+`"}`, nil)
	if w.Code != http.StatusOK {
		t.Fatalf("sign in with the password from before: %d %s", w.Code, w.Body)
	}
	session := cookieNamed(w.Result().Cookies(), accountCookie)
	if got := protocols(e.history(session, "").Orders); got != "" {
		t.Errorf("before confirming, orders shown: %q", got)
	}
	if w := e.account("DELETE", "", `{"password":"`+ownPassword+`"}`, session); w.Code != http.StatusForbidden {
		t.Errorf("deletion before confirming: %d %s", w.Code, w.Body)
	}
	e.confirmEmail("antiga@exemplo.test") // the link sent by the sign-in
	if got := e.history(session, "").Orders; len(got) != 2 {
		t.Errorf("after confirming: %q", protocols(got))
	}
}
