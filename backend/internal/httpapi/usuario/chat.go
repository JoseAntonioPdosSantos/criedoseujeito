package usuario

import (
	"errors"
	"github.com/jackc/pgx/v5"
	"net/http"

	"criedoseujeito/api/internal/attendance"
	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/shoplife"
)

// openLink exchanges the token of a customer's link for a session.
func (s *server) openLink(w http.ResponseWriter, r *http.Request) {
	var in struct {
		Token string `json:"token"`
	}
	if !comum.Decode(w, r, &in) {
		return
	}
	if !s.ByLink.Allow(comum.ClientIP(r)) {
		w.Header().Set("Retry-After", "900")
		comum.Problem(w, r, http.StatusTooManyRequests, "RATE_LIMITED", "Muitas tentativas. Aguarde alguns minutos.")
		return
	}
	session, customer, err := s.Links.Open(r.Context(), in.Token)
	if err != nil {
		s.LinkError(w, r, err)
		return
	}
	// A link the system sent is also the way into the customer's own account.
	s.StartCustomerSession(w, r, session, customer)
	full, other := s.whoIsHere(r, customer)
	comum.WriteJSON(w, http.StatusOK, struct {
		attendance.Customer
		Choose       bool `json:"choose,omitempty"`
		Full         bool `json:"full,omitempty"`
		OtherAccount bool `json:"otherAccount,omitempty"`
	}{customer, s.choosingOn(r), full, other})
}

func (s *server) customerMe(w http.ResponseWriter, r *http.Request) {
	customer, err := s.Links.Session(r.Context(), comum.CustomerToken(r))
	if err != nil {
		s.LinkError(w, r, err)
		return
	}
	// Timezone is the one the person chose in their account, told only to who is signed in as them; without it the
	// app uses the device's.
	var zone string
	full, other := s.whoIsHere(r, customer)
	if a, err := s.Accounts.Authenticate(r.Context(), comum.AccountToken(r)); err == nil && a.LoggedIn() && a.ID == customer.AccountID && customer.Verified {
		if err := s.Pool.QueryRow(r.Context(), `SELECT timezone FROM customer_account WHERE id = $1`, customer.AccountID).Scan(&zone); err != nil {
			s.Fail(w, r, err)
			return
		}
	}
	paused := ""
	err = s.Links.Records(r.Context(), comum.CustomerToken(r), func(tx pgx.Tx, _ attendance.Customer) error {
		err := shoplife.Taking(r.Context(), tx)
		if errors.Is(err, shoplife.ErrNotTaking) {
			paused = shoplife.NotTaking
			return nil
		}
		return err
	})
	if err != nil {
		s.LinkError(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, struct {
		attendance.Customer
		Timezone     string `json:"timezone,omitempty"`
		Paused       string `json:"paused,omitempty"`
		Choose       bool   `json:"choose,omitempty"`
		Full         bool   `json:"full,omitempty"`
		OtherAccount bool   `json:"otherAccount,omitempty"`
	}{customer, zone, paused, s.choosingOn(r), full, other})
}

// whoIsHere compares who is signed in on this browser with whose link this is: full when it is the same person
// with the e-mail confirmed, other when someone else is signed in, whose account is then left as it is.
func (s *server) whoIsHere(r *http.Request, c attendance.Customer) (full, other bool) {
	a, err := s.Accounts.Authenticate(r.Context(), comum.AccountToken(r))
	if err != nil || !a.LoggedIn() || c.Preview || c.AccountID == "" || !c.Verified {
		return false, false
	}
	return a.Full() && a.ID == c.AccountID, a.ID != c.AccountID
}
