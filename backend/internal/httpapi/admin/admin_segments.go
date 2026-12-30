package admin

import (
	"errors"
	"net/http"
	"strings"
	"unicode/utf8"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"

	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/identity"
	"criedoseujeito/api/internal/themes"
)

// The segments that group the library's models (decision 0048). They are not removed: models and shops point at them.

type segment struct {
	Key      string `json:"key"`
	Name     string `json:"name"`
	Position int    `json:"position"`
}

func (s *server) adminSegments(w http.ResponseWriter, r *http.Request, _ identity.Admin) {
	rows, err := s.Pool.Query(r.Context(), `SELECT key, name, position FROM product_segment ORDER BY position, name`)
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	out, err := pgx.CollectRows(rows, pgx.RowToStructByPos[segment])
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, map[string]any{"segments": out})
}

// adminSaveSegment creates a segment (POST) or renames and reorders one (PUT).
func (s *server) adminSaveSegment(w http.ResponseWriter, r *http.Request, a identity.Admin) {
	var in segment
	if !comum.Decode(w, r, &in) {
		return
	}
	creating := r.Method == http.MethodPost
	if !creating {
		in.Key = r.PathValue("key")
	}
	in.Name = strings.TrimSpace(in.Name)
	switch {
	case !templateKey.MatchString(in.Key):
		s.FieldProblem(w, r, "key", "Use de 1 a 40 letras minúsculas, números ou hífen.")
		return
	case utf8.RuneCountInString(in.Name) < 1 || utf8.RuneCountInString(in.Name) > 80:
		s.FieldProblem(w, r, "name", "Informe o nome (até 80 caracteres).")
		return
	case in.Position < 0 || in.Position > 1000:
		s.FieldProblem(w, r, "position", "Posição de 0 a 1000.")
		return
	}
	err := db.PlatformTx(r.Context(), s.Pool, func(tx pgx.Tx) error {
		query := `UPDATE product_segment SET name = $2, position = $3 WHERE key = $1`
		if creating {
			query = `INSERT INTO product_segment (key, name, position) VALUES ($1, $2, $3)`
		}
		tag, err := tx.Exec(r.Context(), query, in.Key, in.Name, in.Position)
		if err != nil {
			return err
		}
		if tag.RowsAffected() == 0 {
			return pgx.ErrNoRows
		}
		return themes.Audit(r.Context(), tx, a.UserID, "PRODUCT_SEGMENT_SAVED", in.Key, comum.Info(r).ID, "{}")
	})
	var pg *pgconn.PgError
	switch {
	case errors.Is(err, pgx.ErrNoRows):
		comum.Problem(w, r, http.StatusNotFound, "NOT_FOUND", "Segmento não encontrado")
	case errors.As(err, &pg) && pg.Code == "23505":
		comum.Problem(w, r, http.StatusConflict, "ALREADY_THERE", "Já existe um segmento com esse nome.")
	case err != nil:
		s.Fail(w, r, err)
	case creating:
		comum.WriteJSON(w, http.StatusCreated, in)
	default:
		comum.WriteJSON(w, http.StatusOK, in)
	}
}
