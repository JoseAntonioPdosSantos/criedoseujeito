// Who may do what in the customer's account (decision 0063). The account is an e-mail and a password: a link or
// code of a shop, without signing in, serves only to order in that shop and to make the account while there is
// none.
package usuario

import (
	"errors"
	"net/http"
	"time"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/account"
	"criedoseujeito/api/internal/attendance"
	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/ordering"
)

// afterTheDay is how long a confirmed order still counts as going on after its day, so that who has no account
// can say it arrived, review it or complain.
const afterTheDay = 7 * 24 * time.Hour

// ongoing says whether an order is still going on: waiting for the shop, or confirmed and not long past its day.
func ongoing(status, day string, now time.Time) bool {
	return status == ordering.Sent || status == ordering.Confirmed && day >= now.Add(-afterTheDay).Format("2006-01-02")
}

// loggedIn is who is signed in with e-mail and password. It answers by itself otherwise.
func (s *server) loggedIn(w http.ResponseWriter, r *http.Request) (account.Account, string, bool) {
	a, token, ok := s.accountOf(w, r)
	if ok && !a.LoggedIn() {
		needLogin(w, r)
		ok = false
	}
	return a, token, ok
}

func needLogin(w http.ResponseWriter, r *http.Request) {
	comum.Problem(w, r, http.StatusForbidden, "LOGIN_REQUIRED",
		"Entre com e-mail e senha para isto. O link ou o código da loja servem só para os pedidos dela.")
}

func needConfirmedEmail(w http.ResponseWriter, r *http.Request) {
	comum.Problem(w, r, http.StatusForbidden, "EMAIL_UNCONFIRMED", "Confirme o seu e-mail para isto, pelo link que enviamos.")
}

// fullSession says whether this browser is signed in, with the e-mail confirmed, as this very person. It is what
// opens the whole history of a shop to the session of its link.
func (s *server) fullSession(r *http.Request, accountID string) bool {
	a, err := s.Accounts.Authenticate(r.Context(), comum.AccountToken(r))
	return err == nil && a.Full() && a.ID == accountID
}

// fullHistory says whether the session of the shop may be shown everything the person ordered there: only when
// this browser is also signed in as them, with the e-mail confirmed. It answers itself when the session is gone.
func (s *server) fullHistory(w http.ResponseWriter, r *http.Request) (full, ok bool) {
	c, err := s.Links.Session(r.Context(), comum.CustomerToken(r))
	// A shop off the air has no open session to read the person from; Records still finds the orders.
	if errors.Is(err, attendance.ErrUnavailable) {
		var accountID string
		err = s.Links.Records(r.Context(), comum.CustomerToken(r), recordsAccount(&accountID))
		c.AccountID = accountID
	}
	if err != nil {
		s.OrderError(w, r, err)
		return false, false
	}
	return s.fullSession(r, c.AccountID), true
}

func recordsAccount(into *string) func(pgx.Tx, attendance.Customer) error {
	return func(_ pgx.Tx, c attendance.Customer) error {
		*into = c.AccountID
		return nil
	}
}
