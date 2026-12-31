package loja

import (
	"crypto/sha256"
	"net/http"
	"time"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/httpapi/comum"
)

// testCookie carries the secret of a test link (decision 0055), only to the addresses of that one shop.
const testCookie = "mc_teste"

// tester says when the test link of the request ends; false when there is none that opens this shop. It opens a
// shop not yet published, never one the platform took down or that its owner switched off.
func (s *server) tester(r *http.Request, tenantID, token string) (until time.Time, ok bool) {
	if len(token) < 40 || len(token) > 60 {
		return until, false
	}
	sum := sha256.Sum256([]byte(token))
	err := db.WithTenant(r.Context(), s.Pool, tenantID, func(tx pgx.Tx) error {
		return tx.QueryRow(r.Context(), `SELECT l.expires_at FROM test_link l JOIN tenant t ON t.id = l.tenant_id
			WHERE l.token_hash = $1 AND l.expires_at > now()
			AND NOT t.blocked AND t.deactivated_at IS NULL AND t.deletion_offline_at IS NULL`, sum[:]).Scan(&until)
	})
	return until, err == nil
}

// openTestLink exchanges the secret of a test link, sent in the body, for a cookie of this shop.
func (s *server) openTestLink(w http.ResponseWriter, r *http.Request) {
	if !s.byStore.Allow(comum.ClientIP(r)) {
		comum.Problem(w, r, http.StatusTooManyRequests, "RATE_LIMITED", "Muitas consultas em pouco tempo. Tente de novo em alguns minutos.")
		return
	}
	var in struct {
		Token string `json:"token"`
	}
	if !comum.Decode(w, r, &in) {
		return
	}
	slug := r.PathValue("slug")
	var id string
	err := s.Pool.QueryRow(r.Context(), `SELECT id::text FROM tenant WHERE slug = $1 AND status = 'ATIVA'`, slug).Scan(&id)
	var until time.Time
	ok := err == nil
	if ok {
		until, ok = s.tester(r, id, in.Token)
	}
	if !ok {
		comum.Problem(w, r, http.StatusNotFound, "TEST_LINK_OVER", "Este link de teste não vale mais. Peça um novo a quem enviou.")
		return
	}
	http.SetCookie(w, &http.Cookie{
		Name: testCookie, Value: in.Token, Path: "/api/v1/public/shops/" + slug, Expires: until,
		HttpOnly: true, Secure: true, SameSite: http.SameSiteLaxMode,
	})
	w.WriteHeader(http.StatusNoContent)
}

// testVisit says whether the request is a tester looking. A tester only looks: nothing sent is taken.
func (s *server) testVisit(r *http.Request, tenantID string) bool {
	if r.Method != http.MethodGet {
		return false
	}
	c, err := r.Cookie(testCookie)
	if err != nil {
		return false
	}
	_, ok := s.tester(r, tenantID, c.Value)
	return ok
}
