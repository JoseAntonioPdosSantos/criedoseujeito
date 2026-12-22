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
// link the system sent. A person already inside the same account keeps theirs.
func (s *Server) startAccountSession(w http.ResponseWriter, r *http.Request, accountID string) {
	if accountID == "" {
		return
	}
	if have, err := s.Accounts.Authenticate(r.Context(), AccountToken(r)); err == nil && have.ID == accountID {
		return
	}
	token, err := s.Accounts.OpenSession(r.Context(), accountID, account.ViaLink)
	if err != nil {
		s.Log.Error("open the account session", "error", err)
		return // the shop still opens; only the account page asks for the link again
	}
	SetAccountCookie(w, token, int(account.LinkSessionTTL/time.Second))
}
