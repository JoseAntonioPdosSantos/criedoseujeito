package comum

import (
	"net/http"
	"time"

	"criedoseujeito/api/internal/account"
)

// accountCookie holds the session of the customer's own account. Like the
// shop's, it is HttpOnly and never readable by the page.
const accountCookie = "__Host-mc_account"

func SetAccountCookie(w http.ResponseWriter, token string, maxAge int) {
	http.SetCookie(w, &http.Cookie{
		Name: accountCookie, Value: token, Path: "/", MaxAge: maxAge,
		HttpOnly: true, Secure: true, SameSite: http.SameSiteLaxMode,
	})
}

func AccountToken(r *http.Request) string {
	c, err := r.Cookie(accountCookie)
	if err != nil {
		return ""
	}
	return c.Value
}

// startAccountSession gives the browser the session of the account behind a
// link the system sent by a shop. A person already inside the same account keeps theirs, unless it only shows
// another shop: then it is replaced by one of the shop whose link was opened now.
func (s *Server) startAccountSession(w http.ResponseWriter, r *http.Request, accountID, tenantID string) {
	if accountID == "" {
		return
	}
	before := AccountToken(r)
	if have, err := s.Accounts.Authenticate(r.Context(), before); err == nil && have.ID == accountID {
		// A session with the password is kept even while the switch leaves it seeing nothing across shops.
		if have.Sees(tenantID) || have.Via == account.ViaPassword {
			return
		}
		if err := s.Accounts.Logout(r.Context(), before); err != nil {
			s.Log.Error("end the account session", "error", err)
			return
		}
	}
	token, err := s.Accounts.OpenSession(r.Context(), accountID, account.ViaLink, tenantID)
	if err != nil {
		s.Log.Error("open the account session", "error", err)
		return // the shop still opens; only the account page asks for the link again
	}
	SetAccountCookie(w, token, int(account.LinkSessionTTL/time.Second))
}

// confirmedAccountSession is the session of who has just proved, by a message from the phone, to be the person: it
// sees every shop. A session with a password of the same account is kept, as it is more than this one.
func (s *Server) confirmedAccountSession(w http.ResponseWriter, r *http.Request, accountID, tenantID string) {
	if accountID == "" {
		return
	}
	before := AccountToken(r)
	if have, err := s.Accounts.Authenticate(r.Context(), before); err == nil && have.ID == accountID && have.Via == account.ViaPassword {
		return
	}
	token, err := s.Accounts.OpenSession(r.Context(), accountID, account.ViaLink, tenantID)
	if err == nil {
		err = s.Accounts.Confirm(r.Context(), token)
	}
	if err != nil {
		s.Log.Error("open the account session", "error", err)
		return
	}
	if err := s.Accounts.Logout(r.Context(), before); err != nil {
		s.Log.Error("end the account session", "error", err)
	}
	SetAccountCookie(w, token, int(account.LinkSessionTTL/time.Second))
}
