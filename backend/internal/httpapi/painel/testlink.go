package painel

import (
	"crypto/rand"
	"crypto/sha256"
	"encoding/base64"
	"errors"
	"net/http"
	"slices"
	"time"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/identity"
)

// testLinkDays are the lifetimes the owner may choose.
var testLinkDays = []int{1, 7, 30}

type testLinkView struct {
	// URL is given only when the link is made: afterwards only its hash exists.
	URL       string     `json:"url,omitempty"`
	ExpiresAt *time.Time `json:"expiresAt,omitempty"`
}

func (s *server) getTestLink(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var out testLinkView
	err := s.shopTx(r, p, "", func(tx pgx.Tx) error {
		err := tx.QueryRow(r.Context(), `SELECT expires_at FROM test_link WHERE expires_at > now()`).Scan(&out.ExpiresAt)
		if errors.Is(err, pgx.ErrNoRows) {
			return nil
		}
		return err
	})
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, out)
}

// createTestLink makes a new address to show the private shop to someone, ending the one before.
func (s *server) createTestLink(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var in struct {
		Days int `json:"days"`
	}
	if !comum.Decode(w, r, &in) {
		return
	}
	if !slices.Contains(testLinkDays, in.Days) {
		s.FieldProblem(w, r, "days", "Escolha 1, 7 ou 30 dias.")
		return
	}
	raw := make([]byte, 32)
	if _, err := rand.Read(raw); err != nil {
		s.Fail(w, r, err)
		return
	}
	token := base64.RawURLEncoding.EncodeToString(raw)
	sum := sha256.Sum256([]byte(token))
	var out testLinkView
	err := s.shopTx(r, p, "TEST_LINK_CREATED", func(tx pgx.Tx) error {
		var slug string
		if err := tx.QueryRow(r.Context(), `SELECT slug FROM tenant WHERE id = $1::uuid`, p.TenantID).Scan(&slug); err != nil {
			return err
		}
		// The secret travels after the #, which no server or log receives.
		out.URL = s.Links.PublicURL() + "/" + slug + "#teste=" + token
		return tx.QueryRow(r.Context(), `INSERT INTO test_link (tenant_id, token_hash, expires_at, created_by)
			VALUES ($1::uuid, $2, now() + make_interval(days => $3), $4::uuid)
			ON CONFLICT (tenant_id) DO UPDATE SET token_hash = excluded.token_hash, expires_at = excluded.expires_at,
			  created_by = excluded.created_by, created_at = now()
			RETURNING expires_at`, p.TenantID, sum[:], in.Days, p.UserID).Scan(&out.ExpiresAt)
	})
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusCreated, out)
}

func (s *server) deleteTestLink(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	err := s.shopTx(r, p, "TEST_LINK_REVOKED", func(tx pgx.Tx) error {
		_, err := tx.Exec(r.Context(), `DELETE FROM test_link`)
		return err
	})
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}
