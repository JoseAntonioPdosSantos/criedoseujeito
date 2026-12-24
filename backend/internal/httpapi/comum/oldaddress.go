package comum

import (
	"net/http"
	"strings"

	"criedoseujeito/api/internal/tenant"
)

// oldAddresses sends who opens an address a shop used to have to the one it has now (decision 0044): the public page
// and the customer's app. The browser keeps what comes after "#", so links already sent still open.
func (s *Server) oldAddresses(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		slug, rest, _ := strings.Cut(strings.TrimPrefix(r.URL.Path, "/"), "/")
		if (r.Method == http.MethodGet || r.Method == http.MethodHead) && (rest == "" || rest == "a") && tenant.ValidSlug(slug) {
			var now string
			// No row is the common case: the address is in use, or was never anyone's.
			if err := s.Pool.QueryRow(r.Context(), `SELECT t.slug FROM tenant_old_slug o JOIN tenant t ON t.id = o.tenant_id WHERE o.slug = $1`, slug).Scan(&now); err == nil {
				to := "/" + now
				if rest != "" {
					to += "/" + rest
				}
				if r.URL.RawQuery != "" {
					to += "?" + r.URL.RawQuery
				}
				// Temporary: the shop may take the address back.
				w.Header().Set("Cache-Control", "no-store")
				http.Redirect(w, r, to, http.StatusTemporaryRedirect)
				return
			}
		}
		next.ServeHTTP(w, r)
	})
}
