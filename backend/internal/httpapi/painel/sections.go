package painel

// Which pages of the panel exist for who is signed in, so that the side menu links only to what would open. The pages
// check again by themselves.

import (
	"net/http"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/feature"
	"criedoseujeito/api/internal/growth"
	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/identity"
	"criedoseujeito/api/internal/plans"
	"criedoseujeito/api/internal/protect"
)

func (s *server) sections(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	out := []string{}
	on := func(name string) bool { return feature.On(r.Context(), s.Pool, name) }
	owner := p.Role == identity.RoleOwner
	if owner || p.Role == identity.RoleProduction {
		// As the page itself: while something recorded is still owed it opens even with the function off.
		open := on(feature.Protect)
		if !open {
			if err := db.WithTenant(r.Context(), s.Pool, p.TenantID, func(tx pgx.Tx) error {
				protected, err := protect.Protected(r.Context(), tx)
				open = len(protected) > 0
				return err
			}); err != nil {
				s.Fail(w, r, err)
				return
			}
		}
		if open {
			out = append(out, "kitchen")
		}
	}
	if owner {
		if on(feature.Growth) {
			current, err := plans.Of(r.Context(), s.Pool, p.TenantID)
			if err != nil {
				s.Fail(w, r, err)
				return
			}
			if current.Includes(growth.Included) {
				out = append(out, "campaigns")
			}
		}
		if on(feature.RFQ) {
			out = append(out, "quotes")
		}
		if on(feature.Supply) {
			out = append(out, "supply")
		}
		if on(feature.Intelligence) {
			out = append(out, "market")
		}
		if on(feature.Connect) {
			out = append(out, "integrations")
		}
	}
	comum.WriteJSON(w, http.StatusOK, map[string]any{"sections": out})
}
