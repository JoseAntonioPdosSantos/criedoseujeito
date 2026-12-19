package httpapi

import (
	"encoding/json"
	"errors"
	"net/http"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/branding"
	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/identity"
	"criedoseujeito/api/internal/themes"
)

// The global library of visual identity themes (decision 0035). Only platform administrators write; shops read the
// published ones. A theme is a starting point of four colours: nothing here reaches a shop's own identity.

type themeDetail struct {
	themes.Template
	Findings []branding.Finding `json:"findings"` // of the draft, by the branding contract's own checks
	Tokens   map[string]string  `json:"tokens"`
	Pairs    []branding.Pair    `json:"pairs"`
}

func detailOf(t themes.Template) themeDetail {
	tokens, pairs := themes.Preview(t.Draft.Colors)
	return themeDetail{Template: t, Findings: themes.Check(t.Draft.Colors), Tokens: tokens, Pairs: pairs}
}

func (s *server) themeFail(w http.ResponseWriter, r *http.Request, err error) {
	var field *themes.FieldError
	var state *themes.StateError
	var blocked *themes.BlockedError
	switch {
	case errors.As(err, &field):
		problem(w, r, http.StatusBadRequest, "VALIDATION_ERROR", "Dados inválidos", map[string]string{"field": field.Field, "message": field.Message})
	case errors.As(err, &blocked):
		w.Header().Set("Content-Type", "application/problem+json")
		w.WriteHeader(http.StatusUnprocessableEntity)
		_ = json.NewEncoder(w).Encode(map[string]any{"type": "about:blank", "title": "As cores têm problemas que impedem a publicação", "status": http.StatusUnprocessableEntity,
			"code": "THEME_BLOCKED", "requestId": info(r).id, "findings": blocked.Findings})
	case errors.As(err, &state):
		problem(w, r, http.StatusConflict, "THEME_STATE", state.Message)
	case errors.Is(err, themes.ErrNotFound):
		problem(w, r, http.StatusNotFound, "NOT_FOUND", "Tema não encontrado")
	case errors.Is(err, themes.ErrChanged):
		problem(w, r, http.StatusConflict, "THEME_CHANGED", "Outra pessoa alterou este tema antes. Recarregue e refaça a alteração.")
	case errors.Is(err, themes.ErrSlugTaken):
		problem(w, r, http.StatusConflict, "THEME_SLUG_TAKEN", "Já existe um tema com este identificador.")
	default:
		s.fail(w, r, err)
	}
}

// themeTx runs fn as the platform and writes the audit line in the same transaction.
func (s *server) themeTx(r *http.Request, a identity.Admin, action, subject string, fn func(tx pgx.Tx) error) error {
	return db.PlatformTx(r.Context(), s.pool, func(tx pgx.Tx) error {
		if err := fn(tx); err != nil {
			return err
		}
		return themes.Audit(r.Context(), tx, a.UserID, action, subject, info(r).id, "{}")
	})
}

func (s *server) adminThemes(w http.ResponseWriter, r *http.Request, a identity.Admin) {
	status := r.URL.Query().Get("status")
	if status != "" && status != themes.Draft && status != themes.Published && status != themes.Archived {
		s.fieldProblem(w, r, "status", "Status inválido.")
		return
	}
	var out struct {
		Templates []themes.Template `json:"templates"`
		Counts    themes.Counts     `json:"counts"`
	}
	err := db.PlatformTx(r.Context(), s.pool, func(tx pgx.Tx) (err error) {
		out.Templates, out.Counts, err = themes.List(r.Context(), tx, r.URL.Query().Get("q"), status)
		return err
	})
	if err != nil {
		s.themeFail(w, r, err)
		return
	}
	writeJSON(w, http.StatusOK, out)
}

func (s *server) adminTheme(w http.ResponseWriter, r *http.Request, a identity.Admin) {
	var t themes.Template
	err := db.PlatformTx(r.Context(), s.pool, func(tx pgx.Tx) (err error) {
		t, err = themes.Get(r.Context(), tx, r.PathValue("id"))
		return err
	})
	if err != nil {
		s.themeFail(w, r, err)
		return
	}
	writeJSON(w, http.StatusOK, detailOf(t))
}

func (s *server) adminCreateTheme(w http.ResponseWriter, r *http.Request, a identity.Admin) {
	var in struct {
		Slug string `json:"slug"`
		themes.Input
	}
	if !decodeUpTo(w, r, &in, 1<<14) {
		return
	}
	var t themes.Template
	err := s.themeTx(r, a, "THEME_CREATED", in.Slug, func(tx pgx.Tx) (err error) {
		t, err = themes.Create(r.Context(), tx, a.UserID, in.Slug, in.Input)
		return err
	})
	if err != nil {
		s.themeFail(w, r, err)
		return
	}
	writeJSON(w, http.StatusCreated, detailOf(t))
}

func (s *server) adminSaveThemeDraft(w http.ResponseWriter, r *http.Request, a identity.Admin) {
	var in struct {
		Revision int `json:"revision"`
		themes.Input
	}
	if !decodeUpTo(w, r, &in, 1<<14) {
		return
	}
	s.themeAction(w, r, a, "THEME_DRAFT_SAVED", func(tx pgx.Tx, id string) (themes.Template, error) {
		return themes.SaveDraft(r.Context(), tx, a.UserID, id, in.Revision, in.Input)
	})
}

func (s *server) adminPublishTheme(w http.ResponseWriter, r *http.Request, a identity.Admin) {
	var in struct {
		Revision int `json:"revision"`
	}
	if !decodeUpTo(w, r, &in, 1<<10) {
		return
	}
	s.themeAction(w, r, a, "THEME_PUBLISHED", func(tx pgx.Tx, id string) (themes.Template, error) {
		return themes.Publish(r.Context(), tx, a.UserID, id, in.Revision)
	})
}

func (s *server) adminArchiveTheme(w http.ResponseWriter, r *http.Request, a identity.Admin) {
	s.themeAction(w, r, a, "THEME_ARCHIVED", func(tx pgx.Tx, id string) (themes.Template, error) {
		return themes.Archive(r.Context(), tx, a.UserID, id)
	})
}

func (s *server) adminRestoreTheme(w http.ResponseWriter, r *http.Request, a identity.Admin) {
	s.themeAction(w, r, a, "THEME_RESTORED", func(tx pgx.Tx, id string) (themes.Template, error) {
		return themes.Restore(r.Context(), tx, a.UserID, id)
	})
}

func (s *server) adminDuplicateTheme(w http.ResponseWriter, r *http.Request, a identity.Admin) {
	var t themes.Template
	err := s.themeTx(r, a, "THEME_DUPLICATED", r.PathValue("id"), func(tx pgx.Tx) (err error) {
		t, err = themes.Duplicate(r.Context(), tx, a.UserID, r.PathValue("id"))
		return err
	})
	if err != nil {
		s.themeFail(w, r, err)
		return
	}
	writeJSON(w, http.StatusCreated, detailOf(t))
}

// themeAction runs an operation on the theme in the path and answers with the theme as it is after.
func (s *server) themeAction(w http.ResponseWriter, r *http.Request, a identity.Admin, action string, op func(pgx.Tx, string) (themes.Template, error)) {
	var t themes.Template
	err := s.themeTx(r, a, action, r.PathValue("id"), func(tx pgx.Tx) (err error) {
		t, err = op(tx, r.PathValue("id"))
		return err
	})
	if err != nil {
		s.themeFail(w, r, err)
		return
	}
	writeJSON(w, http.StatusOK, detailOf(t))
}

func (s *server) adminThemeRevisions(w http.ResponseWriter, r *http.Request, a identity.Admin) {
	var out []themes.Revision
	err := db.PlatformTx(r.Context(), s.pool, func(tx pgx.Tx) (err error) {
		out, err = themes.Revisions(r.Context(), tx, r.PathValue("id"))
		return err
	})
	if err != nil {
		s.themeFail(w, r, err)
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{"revisions": out})
}

// adminValidateTheme measures colours without saving anything: what the editor shows while the colours are typed.
func (s *server) adminValidateTheme(w http.ResponseWriter, r *http.Request, a identity.Admin) {
	var in struct {
		Colors themes.Colors `json:"colors"`
	}
	if !decodeUpTo(w, r, &in, 1<<10) {
		return
	}
	clean, err := themes.Input{Name: "Tema", Colors: in.Colors}.Clean()
	if err != nil {
		s.themeFail(w, r, err)
		return
	}
	tokens, pairs := themes.Preview(clean.Colors)
	writeJSON(w, http.StatusOK, map[string]any{"findings": themes.Check(clean.Colors), "tokens": tokens, "pairs": pairs})
}

// shopThemes are the themes a shop may pick: published and not archived, in the published version. Nothing of
// drafts, authors or other shops.
func (s *server) shopThemes(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var out []themes.Choice
	err := db.WithTenant(r.Context(), s.pool, p.TenantID, func(tx pgx.Tx) (err error) {
		out, err = themes.Choices(r.Context(), tx)
		return err
	})
	if err != nil {
		s.fail(w, r, err)
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{"templates": out})
}
