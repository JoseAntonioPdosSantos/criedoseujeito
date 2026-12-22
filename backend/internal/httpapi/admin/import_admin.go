package admin

import (
	"encoding/json"
	"net/http"
	"regexp"
	"time"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/identity"
	"criedoseujeito/api/internal/importkey"
	"criedoseujeito/api/internal/themes"
)

// The import key of a shop (decision 0037): only the platform issues, looks at and revokes it. The secret is shown once,
// in the answer that makes it, and never again.

var shopID = regexp.MustCompile(`^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$`)

// shopForKey reads the shop in the path and says whether it is there and active.
func (s *server) shopForKey(w http.ResponseWriter, r *http.Request) (id string, ok bool) {
	id = r.PathValue("id")
	if !shopID.MatchString(id) {
		comum.Problem(w, r, http.StatusNotFound, "NOT_FOUND", "Loja não encontrada")
		return "", false
	}
	var status string
	err := s.Pool.QueryRow(r.Context(), `SELECT status FROM tenant WHERE id = $1`, id).Scan(&status)
	if err == pgx.ErrNoRows {
		comum.Problem(w, r, http.StatusNotFound, "NOT_FOUND", "Loja não encontrada")
		return "", false
	}
	if err != nil {
		s.Fail(w, r, err)
		return "", false
	}
	if status != "ATIVA" {
		comum.Problem(w, r, http.StatusConflict, "SHOP_NOT_ACTIVE", "Só uma loja ativa recebe chave de importação")
		return "", false
	}
	return id, true
}

func (s *server) adminIssueImportKey(w http.ResponseWriter, r *http.Request, a identity.Admin) {
	id, ok := s.shopForKey(w, r)
	if !ok {
		return
	}
	var in struct {
		Hours int `json:"hours"`
	}
	if r.ContentLength != 0 && !comum.Decode(w, r, &in) {
		return
	}
	ttl := importkey.DefaultTTL
	if in.Hours != 0 {
		ttl = time.Duration(in.Hours) * time.Hour
		if in.Hours < 1 || ttl > importkey.MaxTTL {
			s.FieldProblem(w, r, "hours", "Informe de 1 a 72 horas.")
			return
		}
	}
	var token string
	var key importkey.Key
	err := db.PlatformTx(r.Context(), s.Pool, func(tx pgx.Tx) (err error) {
		if token, key, err = importkey.Issue(r.Context(), tx, id, a.UserID, ttl); err != nil {
			return err
		}
		detail, _ := json.Marshal(map[string]any{"keyId": key.ID, "expiresAt": key.ExpiresAt})
		return themes.Audit(r.Context(), tx, a.UserID, "IMPORT_KEY_ISSUED", id, comum.Info(r).ID, string(detail))
	})
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	w.Header().Set("Cache-Control", "no-store") // the secret is in this answer and nowhere else
	comum.WriteJSON(w, http.StatusCreated, map[string]any{"key": token, "id": key.ID, "expiresAt": key.ExpiresAt, "createdAt": key.CreatedAt})
}

func (s *server) adminImportKey(w http.ResponseWriter, r *http.Request, _ identity.Admin) {
	id := r.PathValue("id")
	if !shopID.MatchString(id) {
		comum.Problem(w, r, http.StatusNotFound, "NOT_FOUND", "Loja não encontrada")
		return
	}
	k, err := importkey.Current(r.Context(), s.Pool, id)
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	w.Header().Set("Cache-Control", "no-store")
	comum.WriteJSON(w, http.StatusOK, map[string]any{"active": k != nil && !k.Expired, "key": k})
}

func (s *server) adminRevokeImportKey(w http.ResponseWriter, r *http.Request, a identity.Admin) {
	id := r.PathValue("id")
	if !shopID.MatchString(id) {
		comum.Problem(w, r, http.StatusNotFound, "NOT_FOUND", "Loja não encontrada")
		return
	}
	var had bool
	err := db.PlatformTx(r.Context(), s.Pool, func(tx pgx.Tx) (err error) {
		if had, err = importkey.Revoke(r.Context(), tx, id); err != nil || !had {
			return err
		}
		return themes.Audit(r.Context(), tx, a.UserID, "IMPORT_KEY_REVOKED", id, comum.Info(r).ID, "{}")
	})
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	if !had {
		comum.Problem(w, r, http.StatusNotFound, "NOT_FOUND", "Esta loja não tem chave de importação ativa")
		return
	}
	w.WriteHeader(http.StatusNoContent)
}
