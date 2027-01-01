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

// startAccountSession gives the browser a session for the account behind a link or code of a shop. It is not a
// way into the account (decision 0063): it serves to make one while there is no password. Who is signed in with
// e-mail and password is left as they are, the same person or another: a link neither lowers nor replaces it.
func (s *Server) startAccountSession(w http.ResponseWriter, r *http.Request, accountID, tenantID string) {
	if accountID == "" {
		return
	}
	before := AccountToken(r)
	if have, err := s.Accounts.Authenticate(r.Context(), before); err == nil {
		if have.LoggedIn() || have.ID == accountID && have.OpenedBy == tenantID {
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
