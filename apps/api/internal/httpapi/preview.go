package httpapi

import (
	"net/http"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/identity"
)

// openPreview gives the shop the address of its own preview, for the simulator
// of the panel and to open on a phone.
func (s *server) openPreview(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var url string
	err := s.shopTx(r, p, "PREVIEW_OPENED", func(tx pgx.Tx) (err error) {
		url, err = s.links.Preview(r.Context(), tx, p.TenantID)
		return err
	})
	if err != nil {
		s.linkError(w, r, err)
		return
	}
	writeJSON(w, http.StatusOK, map[string]string{"url": url})
}
