package comum

import (
	"errors"
	"net/http"

	"criedoseujeito/api/internal/attendance"
)

const CustomerCookie = "__Host-mc_customer"

func CustomerToken(r *http.Request) string {
	c, err := r.Cookie(CustomerCookie)
	if err != nil {
		return ""
	}
	return c.Value
}

func (s *Server) LinkError(w http.ResponseWriter, r *http.Request, err error) {
	if errors.Is(err, attendance.ErrUnavailable) {
		Problem(w, r, http.StatusNotFound, "LINK_UNAVAILABLE", "Este link não está mais ativo")
		return
	}
	s.Fail(w, r, err)
}
