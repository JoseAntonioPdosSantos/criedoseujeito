package admin

// Changes of guidance (decision 0069), in the curation: proposed, measured, approved by another person, applied and
// taken back. Nothing here changes what a shop declared.

import (
	"context"
	"net/http"
	"slices"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/catalog"
	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/guide"
	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/identity"
)

func (s *server) regulatoryList(w http.ResponseWriter, r *http.Request, a identity.Admin) {
	s.curate(w, r, a, func(tx pgx.Tx, actor guide.Actor) (any, error) {
		changes, err := guide.Changes(r.Context(), tx)
		return map[string]any{"changes": changes, "allergens": catalog.Allergens,
			"me": map[string]any{"id": actor.ID, "profile": actor.Profile, "roles": actor.Roles}}, err
	})
}

// radar is the coverage of the sources, the runs and the queue with its dossiers (decision 0079).
func (s *server) radar(w http.ResponseWriter, r *http.Request, a identity.Admin) {
	s.curate(w, r, a, func(tx pgx.Tx, actor guide.Actor) (any, error) {
		return guide.ReadRadar(r.Context(), tx)
	})
}

func (s *server) radarDecide(w http.ResponseWriter, r *http.Request, a identity.Admin) {
	var in struct {
		Revision int    `json:"revision"`
		Note     string `json:"note"`
	}
	id, ok := uuidPath(w, r, "id")
	if !ok || !comum.Decode(w, r, &in) {
		return
	}
	s.curate(w, r, a, func(tx pgx.Tx, actor guide.Actor) (any, error) {
		return nil, actor.Decide(r.Context(), tx, id, r.PathValue("decision"), in.Revision, in.Note)
	})
}

func (s *server) regulatoryPropose(w http.ResponseWriter, r *http.Request, a identity.Admin) {
	var in guide.Change
	if !comum.Decode(w, r, &in) {
		return
	}
	s.curate(w, r, a, func(tx pgx.Tx, actor guide.Actor) (any, error) {
		id, err := actor.Propose(r.Context(), tx, in, catalog.Allergens)
		return map[string]string{"id": id}, err
	})
}

// impactOf counts what of the published menus a change concerns: options that declare one of its allergens, or that
// nobody reviewed.
func (s *server) impactOf(ctx context.Context, allergens []string) (map[string]int, error) {
	out := map[string]int{"shops": 0, "products": 0}
	rows, err := s.Pool.Query(ctx, `SELECT id::text FROM tenant WHERE status = 'ATIVA'`)
	if err != nil {
		return nil, err
	}
	shops, err := pgx.CollectRows(rows, pgx.RowTo[string])
	if err != nil {
		return nil, err
	}
	concerns := func(x string) bool { return slices.Contains(allergens, x) }
	for _, shop := range shops {
		err := db.ReadTenant(ctx, s.Pool, shop, func(tx pgx.Tx) error {
			var published bool
			if err := tx.QueryRow(ctx, `SELECT EXISTS (SELECT 1 FROM catalog WHERE published_at IS NOT NULL)`).Scan(&published); err != nil || !published {
				return err
			}
			v, err := catalog.Published(ctx, tx)
			if err != nil {
				return err
			}
			found := 0
			for _, t := range v.Document.ProductTypes {
				if !t.Active {
					continue
				}
				hit := false
				for _, attr := range t.Attributes {
					for _, o := range attr.ActiveOptions() {
						hit = hit || o.Edible && (!o.Reviewed || slices.ContainsFunc(o.Contains, concerns) || slices.ContainsFunc(o.MayContain, concerns))
					}
				}
				if hit {
					found++
				}
			}
			if found > 0 {
				out["shops"]++
				out["products"] += found
			}
			return nil
		})
		if err != nil {
			return nil, err
		}
	}
	return out, nil
}

func (s *server) regulatoryImpact(w http.ResponseWriter, r *http.Request, a identity.Admin) {
	id, ok := uuidPath(w, r, "id")
	if !ok {
		return
	}
	var allergens []string
	if err := db.PlatformTx(r.Context(), s.Pool, func(tx pgx.Tx) error {
		return tx.QueryRow(r.Context(), `SELECT coalesce((SELECT allergens FROM regulatory_change WHERE id::text = $1), '{}')`, id).Scan(&allergens)
	}); err != nil {
		s.Fail(w, r, err)
		return
	}
	impact, err := s.impactOf(r.Context(), allergens)
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	s.curate(w, r, a, func(tx pgx.Tx, actor guide.Actor) (any, error) {
		return impact, actor.SetImpact(r.Context(), tx, id, impact)
	})
}

func (s *server) regulatoryMove(w http.ResponseWriter, r *http.Request, a identity.Admin) {
	var in struct{ Version int }
	id, ok := uuidPath(w, r, "id")
	if !ok || !comum.Decode(w, r, &in) {
		return
	}
	s.curate(w, r, a, func(tx pgx.Tx, actor guide.Actor) (any, error) {
		return nil, actor.Move(r.Context(), tx, id, r.PathValue("move"), in.Version)
	})
}
