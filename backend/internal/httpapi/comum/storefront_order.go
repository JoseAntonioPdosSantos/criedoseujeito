package comum

import (
	"net/http"
	"time"

	"criedoseujeito/api/internal/attendance"
)

func TooMany(w http.ResponseWriter, r *http.Request, text string) {
	w.Header().Set("Retry-After", "900")
	Problem(w, r, http.StatusTooManyRequests, "RATE_LIMITED", text)
}

// StartCustomerSession sets the cookies a verified link gives.
func (s *Server) StartCustomerSession(w http.ResponseWriter, r *http.Request, session string, customer attendance.Customer) {
	setCustomerCookie(w, session)
	if customer.Verified && !customer.Preview {
		s.startAccountSession(w, r, customer.AccountID, customer.TenantID)
	}
}

func setCustomerCookie(w http.ResponseWriter, session string) {
	http.SetCookie(w, &http.Cookie{
		Name: CustomerCookie, Value: session, Path: "/", MaxAge: int(attendance.SessionTTL / time.Second),
		HttpOnly: true, Secure: true, SameSite: http.SameSiteLaxMode,
	})
}

// StartProvenSession sets the cookies of who sent the proof from the phone itself (decision 0060).
func (s *Server) StartProvenSession(w http.ResponseWriter, r *http.Request, session string, customer attendance.Customer) {
	setCustomerCookie(w, session)
	if customer.Verified && !customer.Preview {
		s.confirmedAccountSession(w, r, customer.AccountID, customer.TenantID)
	}
}
