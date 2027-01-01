package identity

import (
	"context"
	"errors"
	"strings"
	"time"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/db"
)

// ResetTTL is how long the link to choose a new password is good for.
const ResetTTL = 30 * time.Minute

// ErrResetToken is a link that was never given, is too old or was already used.
var ErrResetToken = errors.New("identity: the reset link is not valid")

// StartReset makes the token of a new password for the person of an e-mail who can sign in today. With no such
// person it returns an empty token and no error: the caller must answer both the same way. A new request ends
// the links given before.
func (s *Service) StartReset(ctx context.Context, email string) (token, address string, err error) {
	var userID string
	err = db.PlatformTx(ctx, s.pool, func(tx pgx.Tx) error {
		return tx.QueryRow(ctx, `
			SELECT u.id, u.email FROM app_user u
			WHERE u.email = $1 AND u.status = 'ACTIVE' AND (
			  EXISTS (SELECT 1 FROM membership m JOIN tenant t ON t.id = m.tenant_id WHERE m.user_id = u.id AND `+activeMember+`)
			  OR EXISTS (SELECT 1 FROM company_member c WHERE c.user_id = u.id AND c.status = 'ACTIVE'))`, strings.TrimSpace(email)).Scan(&userID, &address)
	})
	if errors.Is(err, pgx.ErrNoRows) {
		return "", "", nil
	}
	if err != nil {
		return "", "", err
	}
	token = newToken()
	err = pgx.BeginFunc(ctx, s.pool, func(tx pgx.Tx) error {
		if _, err := tx.Exec(ctx, `DELETE FROM password_reset WHERE user_id = $1 OR expires_at <= now()`, userID); err != nil {
			return err
		}
		_, err := tx.Exec(ctx, `INSERT INTO password_reset (token_hash, user_id, expires_at) VALUES ($1, $2, now() + $3::interval)`,
			hashToken(token), userID, ResetTTL)
		return err
	})
	if err != nil {
		return "", "", err
	}
	return token, address, nil
}

// CheckReset says whether a link still works, without spending it.
func (s *Service) CheckReset(ctx context.Context, token string) error {
	var found bool
	if err := s.pool.QueryRow(ctx, `SELECT EXISTS (SELECT 1 FROM password_reset WHERE token_hash = $1 AND expires_at > now())`,
		hashToken(token)).Scan(&found); err != nil {
		return err
	}
	if !found {
		return ErrResetToken
	}
	return nil
}

// FinishReset exchanges a good token for a new password, once, and ends every session of that person.
func (s *Service) FinishReset(ctx context.Context, token, password string) error {
	if err := CheckStrength(password); err != nil {
		return err
	}
	// Looked up first, so that guessed links do not cost a password hash each.
	if err := s.CheckReset(ctx, token); err != nil {
		return err
	}
	var owner string
	if err := s.pool.QueryRow(ctx, `SELECT user_id::text FROM password_reset WHERE token_hash = $1 AND expires_at > now()`, hashToken(token)).Scan(&owner); err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return ErrResetToken
		}
		return err
	}
	hash, err := HashPassword(owner, password)
	if err != nil {
		return err
	}
	return pgx.BeginFunc(ctx, s.pool, func(tx pgx.Tx) error {
		// Deleting is what spends the token: of two requests at once, only one finds the row.
		var userID string
		err := tx.QueryRow(ctx, `DELETE FROM password_reset WHERE token_hash = $1 AND expires_at > now() RETURNING user_id`,
			hashToken(token)).Scan(&userID)
		if errors.Is(err, pgx.ErrNoRows) {
			return ErrResetToken
		}
		if err != nil {
			return err
		}
		if _, err := tx.Exec(ctx, `UPDATE app_user SET password_hash = $2 WHERE id = $1`, userID, hash); err != nil {
			return err
		}
		if _, err := tx.Exec(ctx, `DELETE FROM staff_session WHERE user_id = $1`, userID); err != nil {
			return err
		}
		if _, err := tx.Exec(ctx, `DELETE FROM password_reset WHERE user_id = $1`, userID); err != nil {
			return err
		}
		// Assistants connected with the old password are disconnected too (decision 0066).
		if _, err := tx.Exec(ctx, `DELETE FROM mcp_token WHERE user_id = $1`, userID); err != nil {
			return err
		}
		// The link went to the address, so using it confirms the address, as for a customer (decision 0063).
		if _, err := tx.Exec(ctx, `INSERT INTO account_identity (user_id, email_verified_at) VALUES ($1, now())
			ON CONFLICT (user_id) DO UPDATE SET email_verified_at = coalesce(account_identity.email_verified_at, now())`, userID); err != nil {
			return err
		}
		// Whoever had the account may have invited themselves in: what is still open is taken back with it.
		return db.AsPlatform(ctx, tx, func() error {
			_, err := tx.Exec(ctx, `UPDATE invitation SET revoked_at = now() WHERE created_by = $1 AND accepted_at IS NULL AND revoked_at IS NULL`, userID)
			return err
		})
	})
}
