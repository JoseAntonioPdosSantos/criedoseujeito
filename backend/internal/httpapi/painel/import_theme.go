package painel

import (
	"encoding/json"
	"errors"
	"net/http"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/branding"
	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/importer"
	"criedoseujeito/api/internal/importkey"
	"criedoseujeito/api/internal/themes"
)

type themeAnalyzeRequest struct {
	Colors []importer.Swatch `json:"cores"`
}

type themeApplyRequest struct {
	Mode        string            `json:"modo"` // "existing" or "custom"
	Slug        string            `json:"slug"`
	Colors      []importer.Swatch `json:"cores"`
	UseAdjusted bool              `json:"usarAjustada"`
}

// shopNear is what an agent may know of the themes close to its palette. A published theme is public (the galleries of
// every shop show it); an imported draft carries another shop's colours, so only that one exists, and how far, is said.
type shopNear struct {
	Slug     string  `json:"slug,omitempty"`
	Name     string  `json:"name,omitempty"`
	Status   string  `json:"status"`
	Distance float64 `json:"distance"`
}

func nearForShop(n []importer.Near) []shopNear {
	out := make([]shopNear, 0, len(n))
	for _, x := range n {
		if x.Status == themes.Published {
			out = append(out, shopNear{x.Slug, x.Name, x.Status, x.Distance})
		} else {
			out = append(out, shopNear{Status: x.Status, Distance: x.Distance})
		}
	}
	return out
}

// importThemeAnalyze maps a palette to the four roles and measures it; it writes nothing.
func (s *server) importThemeAnalyze(w http.ResponseWriter, r *http.Request, p importkey.Principal) {
	var in themeAnalyzeRequest
	if !decodeStrict(w, r, &in) {
		return
	}
	a, err := importer.Analyze(in.Colors)
	if err != nil {
		s.FieldProblem(w, r, "cores", err.Error())
		return
	}
	var lib []themes.Neighbour
	err = s.agentTx(r, p, "", func(tx pgx.Tx) (err error) {
		lib, err = themes.Neighbours(r.Context(), tx)
		return err
	})
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	near := importer.Nearest(a.Roles, lib)
	if a.Adjusted != nil {
		near = importer.Nearest(*a.Adjusted, lib)
	}
	comum.WriteJSON(w, http.StatusOK, map[string]any{"schemaVersion": importSchemaVersion, "analysis": a, "near": nearForShop(near),
		"nearThreshold": importer.NearThreshold})
}

// importThemeApply puts four colours in the shop's identity draft, from a published theme or from a palette. A palette
// that is close to a theme of the library reuses it; otherwise it becomes a new theme in DRAFT, for the administration
// to review. The shop keeps a copy of the colours: it does not depend on the theme (decision 0035).
func (s *server) importThemeApply(w http.ResponseWriter, r *http.Request, p importkey.Principal) {
	var in themeApplyRequest
	if !decodeStrict(w, r, &in) {
		return
	}
	switch in.Mode {
	case "existing":
		if in.Slug == "" || len(in.Colors) > 0 {
			s.FieldProblem(w, r, "slug", "No modo existing informe só o slug de um tema publicado.")
			return
		}
	case "custom":
		if in.Slug != "" || len(in.Colors) == 0 {
			s.FieldProblem(w, r, "cores", "No modo custom informe as cores (de 1 a 12) e não o slug.")
			return
		}
	default:
		s.FieldProblem(w, r, "modo", "Use existing ou custom.")
		return
	}
	var out struct {
		Mode          string             `json:"modo"`
		Colors        themes.Colors      `json:"colors"`
		Findings      []branding.Finding `json:"findings"`
		Blocks        bool               `json:"blocksPublishing"`
		UsedAdjusted  bool               `json:"usedAdjusted"`
		Changes       []string           `json:"changes,omitempty"`
		Notes         []string           `json:"notes,omitempty"`
		Theme         map[string]any     `json:"theme"`
		BrandRevision int                `json:"brandRevision"`
		Note          string             `json:"note"`
	}
	out.Mode = in.Mode
	err := s.agentTx(r, p, "IMPORT_THEME_APPLIED", func(tx pgx.Tx) error {
		out.Theme = map[string]any{}
		switch in.Mode {
		case "existing":
			t, err := themes.PublishedBySlug(r.Context(), tx, in.Slug)
			if errors.Is(err, themes.ErrNotFound) {
				return themes.ErrNotFound
			}
			if err != nil {
				return err
			}
			out.Colors = t.Colors
			out.Theme = map[string]any{"slug": t.Slug, "name": t.Name, "status": t.Status, "reused": true}
		case "custom":
			a, err := importer.Analyze(in.Colors)
			if err != nil {
				return &fieldErr{"cores", err.Error()}
			}
			out.Colors, out.Notes = a.Roles, a.Notes
			if in.UseAdjusted && a.Adjusted != nil {
				out.Colors, out.Changes, out.UsedAdjusted = *a.Adjusted, a.Changes, true
			}
			lib, err := themes.Neighbours(r.Context(), tx)
			if err != nil {
				return err
			}
			near := importer.Nearest(out.Colors, lib)
			published := -1
			for i, n := range near {
				if n.Status == themes.Published {
					published = i
					break
				}
			}
			switch {
			case published >= 0:
				out.Theme = map[string]any{"slug": near[published].Slug, "name": near[published].Name, "status": themes.Published, "reused": true}
			case len(near) > 0:
				// Another import already proposed this palette: nothing new is made, and it is not shown.
				out.Theme = map[string]any{"status": themes.Draft, "reused": true}
			default:
				var created themes.Template
				err := db.AsPlatform(r.Context(), tx, func() error {
					var err error
					created, err = themes.CreateImported(r.Context(), tx, themes.Origin{TenantID: p.TenantID, KeyID: p.KeyID},
						themes.Input{Name: "Importado " + out.Colors.Primary, Description: "Cores sugeridas por um agente de importação. Revise antes de publicar.", Colors: out.Colors})
					if err != nil {
						return err
					}
					detail, _ := json.Marshal(map[string]string{"tenantId": p.TenantID, "keyId": p.KeyID})
					return themes.Audit(r.Context(), tx, "", "THEME_IMPORT_DRAFTED", created.ID, comum.Info(r).ID, string(detail))
				})
				if err != nil {
					return err
				}
				out.Theme = map[string]any{"slug": created.Slug, "status": created.Status, "reused": false, "created": true}
			}
		}
		out.Findings = themes.Check(out.Colors)
		out.Blocks = branding.Blocked(out.Findings)
		d, err := branding.GetDraft(r.Context(), tx)
		if err != nil {
			return err
		}
		cfg := d.Config
		cfg.Shared.Colors = branding.Colors(out.Colors)
		saved, err := branding.SaveDraft(r.Context(), tx, "", d.Revision, cfg)
		out.BrandRevision = saved.Revision
		return err
	})
	var invalid *fieldErr
	var inv *branding.InvalidError
	switch {
	case errors.As(err, &invalid):
		s.FieldProblem(w, r, invalid.field, invalid.message)
	case errors.Is(err, themes.ErrNotFound):
		comum.Problem(w, r, http.StatusNotFound, "NOT_FOUND", "Tema não encontrado entre os publicados.")
	case errors.Is(err, themes.ErrQueueFull):
		comum.Problem(w, r, http.StatusConflict, "THEME_QUEUE_FULL", "Há temas demais de importação aguardando revisão. Use o modo existing com um tema publicado.")
	case errors.Is(err, themes.ErrKeyToday):
		comum.Problem(w, r, http.StatusConflict, "THEME_KEY_LIMIT", "Esta chave já propôs um tema nas últimas 24 horas. Use o modo existing, ou a paleta já proposta.")
	case errors.Is(err, branding.ErrConflict):
		comum.Problem(w, r, http.StatusConflict, "BRAND_CHANGED", "A identidade da loja mudou em outra tela. Tente de novo.")
	case errors.As(err, &inv):
		s.FieldProblem(w, r, "cores", "As cores não puderam ser gravadas.")
	case err != nil:
		s.Fail(w, r, err)
	default:
		out.Note = "Gravado no rascunho de identidade da loja. Nada foi publicado."
		if out.Blocks {
			out.Note += " As cores têm erro de contraste: a dona precisa ajustá-las antes de publicar."
		}
		comum.WriteJSON(w, http.StatusOK, out)
	}
}

type fieldErr struct{ field, message string }

func (e *fieldErr) Error() string { return e.field + ": " + e.message }
