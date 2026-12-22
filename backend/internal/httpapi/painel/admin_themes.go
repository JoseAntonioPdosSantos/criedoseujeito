package painel

import (
	"net/http"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/identity"
	"criedoseujeito/api/internal/themes"
)

// shopThemes are the themes a shop may pick: published and not archived, in the published version. Nothing of
// drafts, authors or other shops.
func (s *server) shopThemes(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var out []themes.Choice
	err := db.WithTenant(r.Context(), s.Pool, p.TenantID, func(tx pgx.Tx) (err error) {
		out, err = themes.Choices(r.Context(), tx)
		return err
	})
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, map[string]any{"templates": out})
}
