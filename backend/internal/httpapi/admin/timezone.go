package admin

import (
	"net/http"

	"criedoseujeito/api/internal/identity"
)

func (s *server) adminTimezone(w http.ResponseWriter, r *http.Request, a identity.Admin) {
	s.SaveTimezone(w, r, "app_user", a.UserID)
}
