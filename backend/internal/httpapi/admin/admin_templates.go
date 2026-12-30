package admin

import (
	"encoding/json"
	"errors"
	"net/http"
	"regexp"
	"strconv"
	"strings"
	"time"
	"unicode/utf8"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/catalog"
	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/identity"
	"criedoseujeito/api/internal/product"
)

// The platform's library of product models (decisão 0013). Only the platform's
// administrators change it; a shop copies a model once and then owns the copy.

var templateKey = regexp.MustCompile(`^[a-z0-9-]{1,40}$`)

var productVocab = product.Vocab{Looks: catalog.Looks, Allergens: catalog.Allergens}

type templateSummary struct {
	Key        string    `json:"key"`
	Name       string    `json:"name"`
	Summary    string    `json:"summary"`
	Position   int       `json:"position"`
	Segment    string    `json:"segment"`
	Active     bool      `json:"active"`
	Version    int       `json:"version"`
	Attributes int       `json:"attributes"`
	UpdatedAt  time.Time `json:"updatedAt"`
}

func (s *server) adminTemplates(w http.ResponseWriter, r *http.Request, _ identity.Admin) {
	rows, err := s.Pool.Query(r.Context(), `
		SELECT key, name, summary, position, segment_key, active, version, jsonb_array_length(coalesce(definition->'attributes', '[]')), updated_at
		FROM product_template ORDER BY position, key`)
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	defer rows.Close()
	out := []templateSummary{}
	for rows.Next() {
		var t templateSummary
		if err := rows.Scan(&t.Key, &t.Name, &t.Summary, &t.Position, &t.Segment, &t.Active, &t.Version, &t.Attributes, &t.UpdatedAt); err != nil {
			s.Fail(w, r, err)
			return
		}
		out = append(out, t)
	}
	if rows.Err() != nil {
		s.Fail(w, r, rows.Err())
		return
	}
	comum.WriteJSON(w, http.StatusOK, map[string]any{"templates": out, "vocab": comum.Vocab()})
}

type templateBody struct {
	Key        string          `json:"key"`
	Name       string          `json:"name"`
	Summary    string          `json:"summary"`
	Commercial string          `json:"commercial"`
	Position   int             `json:"position"`
	Segment    string          `json:"segment,omitempty"`
	Active     bool            `json:"active"`
	Version    int             `json:"version"`
	Definition json.RawMessage `json:"definition"`
}

type templateVersionRow struct {
	Version   int       `json:"version"`
	CreatedAt time.Time `json:"createdAt"`
	By        string    `json:"by"`
}

func (s *server) adminTemplate(w http.ResponseWriter, r *http.Request, _ identity.Admin) {
	var t templateBody
	err := s.Pool.QueryRow(r.Context(), `
		SELECT key, name, summary, commercial, position, segment_key, active, version, definition
		FROM product_template WHERE key = $1`, r.PathValue("key")).
		Scan(&t.Key, &t.Name, &t.Summary, &t.Commercial, &t.Position, &t.Segment, &t.Active, &t.Version, &t.Definition)
	if errors.Is(err, pgx.ErrNoRows) {
		comum.Problem(w, r, http.StatusNotFound, "NOT_FOUND", "Modelo não encontrado")
		return
	}
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	rows, err := s.Pool.Query(r.Context(), `
		SELECT v.version, v.created_at, coalesce(u.email, '')
		FROM product_template_version v LEFT JOIN app_user u ON u.id = v.created_by
		WHERE v.key = $1 ORDER BY v.version DESC`, t.Key)
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	defer rows.Close()
	versions := []templateVersionRow{}
	for rows.Next() {
		var v templateVersionRow
		if err := rows.Scan(&v.Version, &v.CreatedAt, &v.By); err != nil {
			s.Fail(w, r, err)
			return
		}
		versions = append(versions, v)
	}
	if rows.Err() != nil {
		s.Fail(w, r, rows.Err())
		return
	}
	comum.WriteJSON(w, http.StatusOK, map[string]any{"template": t, "versions": versions})
}

func (s *server) adminTemplateVersion(w http.ResponseWriter, r *http.Request, _ identity.Admin) {
	n, err := strconv.Atoi(r.PathValue("version"))
	if err != nil {
		comum.Problem(w, r, http.StatusNotFound, "NOT_FOUND", "Versão não encontrada")
		return
	}
	var t templateBody
	err = s.Pool.QueryRow(r.Context(), `
		SELECT key, name, summary, commercial, position, active, version, definition
		FROM product_template_version WHERE key = $1 AND version = $2`, r.PathValue("key"), n).
		Scan(&t.Key, &t.Name, &t.Summary, &t.Commercial, &t.Position, &t.Active, &t.Version, &t.Definition)
	if errors.Is(err, pgx.ErrNoRows) {
		comum.Problem(w, r, http.StatusNotFound, "NOT_FOUND", "Versão não encontrada")
		return
	}
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, t)
}

// adminSaveTemplate creates a model (POST, version 0) or saves a new version of
// one (PUT, with the version the editor saw). The definition must be a valid
// draft: prices may be missing, since a model is a starting point.
func (s *server) adminSaveTemplate(w http.ResponseWriter, r *http.Request, a identity.Admin) {
	var in templateBody
	if !comum.DecodeUpTo(w, r, &in, 1<<20) {
		return
	}
	if r.Method == http.MethodPut {
		in.Key = r.PathValue("key")
	}
	in.Name, in.Summary, in.Commercial = strings.TrimSpace(in.Name), strings.TrimSpace(in.Summary), strings.TrimSpace(in.Commercial)
	switch {
	case !templateKey.MatchString(in.Key):
		s.FieldProblem(w, r, "key", "Use de 1 a 40 letras minúsculas, números ou hífen.")
		return
	case utf8.RuneCountInString(in.Name) < 1 || utf8.RuneCountInString(in.Name) > 80:
		s.FieldProblem(w, r, "name", "Informe o nome (até 80 caracteres).")
		return
	case utf8.RuneCountInString(in.Summary) > 300:
		s.FieldProblem(w, r, "summary", "Use até 300 caracteres.")
		return
	case utf8.RuneCountInString(in.Commercial) > 1000:
		s.FieldProblem(w, r, "commercial", "Use até 1000 caracteres.")
		return
	case in.Position < 0 || in.Position > 1000:
		s.FieldProblem(w, r, "position", "Posição de 0 a 1000.")
		return
	case r.Method == http.MethodPost && in.Version != 0, r.Method == http.MethodPut && in.Version < 1:
		s.FieldProblem(w, r, "version", "Versão inválida.")
		return
	}
	if in.Segment != "" {
		var known bool
		if err := s.Pool.QueryRow(r.Context(), `SELECT EXISTS (SELECT 1 FROM product_segment WHERE key = $1)`, in.Segment).Scan(&known); err != nil {
			s.Fail(w, r, err)
			return
		}
		if !known {
			s.FieldProblem(w, r, "segment", "Segmento não encontrado.")
			return
		}
	}
	var def product.Type
	dec := json.NewDecoder(strings.NewReader(string(in.Definition)))
	dec.DisallowUnknownFields()
	if len(in.Definition) == 0 || dec.Decode(&def) != nil {
		s.FieldProblem(w, r, "definition", "A definição não é um produto válido (JSON com os campos do modelo).")
		return
	}
	if def.ID != in.Key {
		s.FieldProblem(w, r, "definition", "O id do produto na definição precisa ser igual à chave do modelo.")
		return
	}
	if err := product.Check(def, false, productVocab); err != nil {
		var ve *product.ValidationError
		if errors.As(err, &ve) {
			comum.Problem(w, r, http.StatusUnprocessableEntity, "VALIDATION_ERROR", strings.Join(ve.Problems, "; "))
			return
		}
		s.Fail(w, r, err)
		return
	}
	canonical, err := json.Marshal(def) // stored in the engine's own shape, nothing else
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	var version int
	err = db.PlatformTx(r.Context(), s.Pool, func(tx pgx.Tx) (err error) {
		version, err = catalog.SaveTemplate(r.Context(), tx, catalog.TemplateInput{Key: in.Key, Name: in.Name, Summary: in.Summary,
			Commercial: in.Commercial, Segment: in.Segment, Position: in.Position, Active: in.Active, Definition: canonical, Expected: in.Version, By: a.UserID})
		return err
	})
	if err != nil && !errors.Is(err, catalog.ErrTemplateChanged) {
		s.Fail(w, r, err)
		return
	}
	if errors.Is(err, catalog.ErrTemplateChanged) {
		comum.Problem(w, r, http.StatusConflict, "VERSION_CONFLICT", "Outra pessoa salvou este modelo antes. Recarregue e refaça a alteração.")
		return
	}
	status := http.StatusOK
	if r.Method == http.MethodPost {
		status = http.StatusCreated
	}
	comum.WriteJSON(w, status, map[string]int{"version": version})
}
