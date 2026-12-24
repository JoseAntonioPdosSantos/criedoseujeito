package identity

import (
	"context"
	"errors"
	"strings"
	"time"

	"github.com/jackc/pgx/v5"
)

// AdminSessionTTL and AdminIdleTTL are shorter than a shop's: this door opens
// every shop's data.
const (
	AdminSessionTTL = 12 * time.Hour
	AdminIdleTTL    = 2 * time.Hour
)

// Admin is a person who runs the platform. Not a member of any shop.
type Admin struct{ UserID, Email string }

// AdminLogin opens an admin session. The same time is spent whether or not the
// email belongs to an admin.
func (s *Service) AdminLogin(ctx context.Context, email, password string) (string, Admin, error) {
	if len(password) > MaxPasswordLen {
		return "", Admin{}, ErrCredentials
	}
	var a Admin
	var hash string
	err := s.pool.QueryRow(ctx, `
		SELECT u.id, u.email, u.password_hash
		FROM app_user u JOIN platform_admin pa ON pa.user_id = u.id
		WHERE u.email = $1 AND u.status = 'ACTIVE'`, strings.TrimSpace(email)).Scan(&a.UserID, &a.Email, &hash)
	found := err == nil
	if errors.Is(err, pgx.ErrNoRows) {
		hash = s.decoy
	} else if err != nil {
		return "", Admin{}, err
	}
	ok, err := verifyPassword(hash, a.UserID, password)
	if err != nil {
		return "", Admin{}, err
	}
	if !found || !ok {
		return "", Admin{}, ErrCredentials
	}
	if _, err := s.upgrade(ctx, a.UserID, hash, password); err != nil {
		return "", Admin{}, err
	}
	token := newToken()
	if _, err := s.pool.Exec(ctx, `DELETE FROM admin_session WHERE user_id = $1 AND expires_at <= now()`, a.UserID); err != nil {
		return "", Admin{}, err
	}
	_, err = s.pool.Exec(ctx, `INSERT INTO admin_session (token_hash, user_id, expires_at) VALUES ($1, $2, now() + $3::interval)`,
		hashToken(token), a.UserID, AdminSessionTTL)
	if err != nil {
		return "", Admin{}, err
	}
	return token, a, nil
}

// AdminAuthenticate resolves an admin token; the person must still be an
// active admin, so removing the right takes effect at once.
func (s *Service) AdminAuthenticate(ctx context.Context, token string) (Admin, error) {
	if token == "" {
		return Admin{}, ErrNoSession
	}
	var a Admin
	err := s.pool.QueryRow(ctx, `
		UPDATE admin_session s SET last_seen_at = now()
		FROM app_user u, platform_admin pa
		WHERE s.token_hash = $1 AND s.expires_at > now() AND s.last_seen_at > now() - $2::interval
		  AND u.id = s.user_id AND pa.user_id = s.user_id AND u.status = 'ACTIVE'
		RETURNING u.id, u.email`, hashToken(token), AdminIdleTTL).Scan(&a.UserID, &a.Email)
	if errors.Is(err, pgx.ErrNoRows) {
		return Admin{}, ErrNoSession
	}
	return a, err
}

func (s *Service) AdminLogout(ctx context.Context, token string) error {
	_, err := s.pool.Exec(ctx, `DELETE FROM admin_session WHERE token_hash = $1`, hashToken(token))
	return err
}
