package painel

import (
	"encoding/json"
	"errors"
	"net/http"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/catalog"
	"criedoseujeito/api/internal/cnae"
	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/identity"
	"criedoseujeito/api/internal/registry"
)

// suggestions offers the ready models that fit what the shop sells. It only shows them: nothing is added to
// the shop without the owner asking. A company's activities choose the first segments; anyone may pick another.
func (s *server) suggestions(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	type segment struct {
		ID   string `json:"id"`
		Name string `json:"name"`
	}
	type model struct {
		Key      string   `json:"key"`
		Name     string   `json:"name"`
		Summary  string   `json:"summary"`
		Segments []string `json:"segments"`
	}
	out := struct {
		Segments []segment `json:"segments"`
		Chosen   []string  `json:"chosen"` // from the company's activities
		Models   []model   `json:"models"`
	}{Segments: []segment{}, Chosen: []string{}, Models: []model{}}
	for _, c := range cnae.Categories {
		out.Segments = append(out.Segments, segment{c.ID, c.Name})
	}
	err := db.WithTenant(r.Context(), s.Pool, p.TenantID, func(tx pgx.Tx) error {
		var raw []byte
		switch err := tx.QueryRow(r.Context(), `SELECT data FROM company_snapshot ORDER BY fetched_at DESC LIMIT 1`).Scan(&raw); {
		case err == nil:
			var company registry.Company
			if err := json.Unmarshal(raw, &company); err != nil {
				return err
			}
			var others []string
			for _, a := range company.SecondaryCNAE {
				others = append(others, a.Code)
			}
			out.Chosen = append(out.Chosen, cnae.Segments(company.MainCNAE.Code, others)...)
		case !errors.Is(err, pgx.ErrNoRows):
			return err
		}
		models, err := catalog.Library(r.Context(), tx)
		for _, m := range models {
			out.Models = append(out.Models, model{m.Key, m.Name, m.Summary, append([]string{}, cnae.Classify([]string{m.Name, m.Summary})...)})
		}
		return err
	})
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, out)
}
