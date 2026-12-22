package comum

import (
	"net/http"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/catalog"
	"criedoseujeito/api/internal/db"
)

// The shop's side of the model library (decision 0013): see the models, copy
// one into the catalogue, and take a newer version of a copy a piece at a time.

// SeedShop gives a new shop its first draft with a copy of every library model.
// The shop exists either way; if this fails it is logged and the shop can still
// add the models by hand from its library page.
func (s *Server) SeedShop(r *http.Request, slug string) {
	var id string
	if err := s.Pool.QueryRow(r.Context(), `SELECT id FROM tenant WHERE slug = $1`, slug).Scan(&id); err == nil {
		err = db.WithTenant(r.Context(), s.Pool, id, func(tx pgx.Tx) error { return catalog.SeedDraft(r.Context(), tx) })
		if err != nil {
			s.Log.Error("seed the library models", "slug", slug, "err", err)
		}
	} else {
		s.Log.Error("seed the library models: find the shop", "slug", slug, "err", err)
	}
}

// VocabView is what the editors need of the platform's fixed lists.
type VocabView struct {
	Looks     map[string][]string `json:"looks"`
	Allergens []string            `json:"allergens"`
}

func Vocab() VocabView { return VocabView{Looks: catalog.Looks, Allergens: catalog.Allergens} }
