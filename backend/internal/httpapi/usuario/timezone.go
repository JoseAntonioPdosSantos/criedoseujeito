package usuario

import (
	"net/http"
)

func (s *server) accountTimezone(w http.ResponseWriter, r *http.Request) {
	if a, _, ok := s.accountOf(w, r); ok {
		s.SaveTimezone(w, r, "customer_account", a.ID)
	}
}
