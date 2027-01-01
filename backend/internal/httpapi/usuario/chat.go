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
	comum.WriteJSON(w, http.StatusOK, struct {
		attendance.Customer
		Choose bool `json:"choose,omitempty"`
	}{customer, s.choosingOn(r)})
}

func (s *server) customerMe(w http.ResponseWriter, r *http.Request) {
	customer, err := s.Links.Session(r.Context(), comum.CustomerToken(r))
	if err != nil {
		s.LinkError(w, r, err)
		return
	}
	// Timezone is the one the person chose in their account; without it the app uses the device's.
	var zone string
	if customer.AccountID != "" && customer.Verified {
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
		Timezone string `json:"timezone,omitempty"`
		Paused   string `json:"paused,omitempty"`
		Choose   bool   `json:"choose,omitempty"`
	}{customer, zone, paused, s.choosingOn(r)})
}
