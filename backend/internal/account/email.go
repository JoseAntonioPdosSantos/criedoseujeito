// The two links sent to the e-mail of an account (decision 0063): one confirms the address, the other sets a new
// password. Both are random, kept only as a hash, serve once and expire.
package account

import (
	"context"
	"errors"
	"strings"
	"time"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/identity"
)

const (
	ConfirmTTL = 48 * time.Hour
	ResetTTL   = 30 * time.Minute

	purposeConfirm = "CONFIRM"
	purposeReset   = "RESET"
)

// ErrEmailToken covers every reason a link from an e-mail does not work: unknown, used, expired or of an address
// the account no longer has.
var ErrEmailToken = errors.New("account: the link from the e-mail is not valid")

// issue replaces the links of one purpose of an account with a new one.
func issue(ctx context.Context, tx pgx.Tx, accountID, purpose, email string, ttl time.Duration) (string, error) {
	if _, err := tx.Exec(ctx, `DELETE FROM account_email_token WHERE account_id = $1 AND (purpose = $2 OR expires_at <= now())`, accountID, purpose); err != nil {
		return "", err
	}
	token := newToken()
	_, err := tx.Exec(ctx, `INSERT INTO account_email_token (token_hash, account_id, purpose, email, expires_at) VALUES ($1, $2, $3, $4, now() + $5::interval)`,
		hash(token), accountID, purpose, email, ttl)
	return token, err
}

// StartConfirm makes the link that confirms the e-mail of an account. Token and address are empty when there is
// nothing to confirm or, with onlyIfNone, when a link sent before still works.
func (s *Service) StartConfirm(ctx context.Context, accountID string, onlyIfNone bool) (token, email string, err error) {
	err = pgx.BeginFunc(ctx, s.pool, func(tx pgx.Tx) error {
		var live bool
		err := tx.QueryRow(ctx, `
			SELECT a.email::text, EXISTS (SELECT 1 FROM account_email_token t WHERE t.account_id = a.id AND t.purpose = $2
				AND t.email = a.email AND t.used_at IS NULL AND t.expires_at > now())
			FROM customer_account a WHERE a.id = $1 AND a.email IS NOT NULL AND a.email_verified_at IS NULL FOR UPDATE OF a`,
			accountID, purposeConfirm).Scan(&email, &live)
		if errors.Is(err, pgx.ErrNoRows) || err == nil && onlyIfNone && live {
			email = ""
			return nil
		}
		if err != nil {
			return err
		}
		token, err = issue(ctx, tx, accountID, purposeConfirm, email, ConfirmTTL)
		return err
	})
	return token, email, err
}

// StartReset makes the link that sets a new password, for the account with this e-mail. Both are empty when
// there is none: the caller answers the same either way.
func (s *Service) StartReset(ctx context.Context, typed string) (token, email string, err error) {
	err = pgx.BeginFunc(ctx, s.pool, func(tx pgx.Tx) error {
		var id string
		err := tx.QueryRow(ctx, `SELECT id, email::text FROM customer_account WHERE email = $1 AND password_hash IS NOT NULL FOR UPDATE`,
			strings.TrimSpace(typed)).Scan(&id, &email)
		if errors.Is(err, pgx.ErrNoRows) {
			email = ""
			return nil
		}
		if err != nil {
			return err
		}
		token, err = issue(ctx, tx, id, purposeReset, email, ResetTTL)
		return err
	})
	return token, email, err
}

// spend marks a link as used and gives the account it is of, only while the account still has that e-mail.
func spend(ctx context.Context, tx pgx.Tx, token, purpose string) (id string, err error) {
	err = tx.QueryRow(ctx, `
		UPDATE account_email_token t SET used_at = now() FROM customer_account a
		WHERE t.token_hash = $1 AND t.purpose = $2 AND t.used_at IS NULL AND t.expires_at > now()
		  AND a.id = t.account_id AND a.email = t.email
		RETURNING a.id::text`, hash(token), purpose).Scan(&id)
	if errors.Is(err, pgx.ErrNoRows) {
		return "", ErrEmailToken
	}
	return id, err
}

// ConfirmEmail takes the link sent to the address. It opens no session.
func (s *Service) ConfirmEmail(ctx context.Context, token string) (id string, err error) {
	err = pgx.BeginFunc(ctx, s.pool, func(tx pgx.Tx) error {
		if id, err = spend(ctx, tx, token, purposeConfirm); err != nil {
			return err
		}
		_, err = tx.Exec(ctx, `UPDATE customer_account SET email_verified_at = now() WHERE id = $1`, id)
		return err
	})
	return id, err
}

// CheckReset says whether a link to set a new password still works, without using it.
func (s *Service) CheckReset(ctx context.Context, token string) error {
	var ok bool
	err := s.pool.QueryRow(ctx, `SELECT EXISTS (SELECT 1 FROM account_email_token t JOIN customer_account a ON a.id = t.account_id AND a.email = t.email
		WHERE t.token_hash = $1 AND t.purpose = $2 AND t.used_at IS NULL AND t.expires_at > now())`, hash(token), purposeReset).Scan(&ok)
	if err == nil && !ok {
		return ErrEmailToken
	}
	return err
}

// FinishReset sets the new password and ends every session of the account, those open in its shops too. Who got
// the link reads the e-mail, so the address is confirmed as well. The password was checked by the caller.
func (s *Service) FinishReset(ctx context.Context, token, password string) (id string, err error) {
	err = pgx.BeginFunc(ctx, s.pool, func(tx pgx.Tx) error {
		if id, err = spend(ctx, tx, token, purposeReset); err != nil {
			return err
		}
		hashed, err := identity.HashPassword(id, password)
		if err != nil {
			return err
		}
		if _, err := tx.Exec(ctx, `UPDATE customer_account SET password_hash = $2, email_verified_at = coalesce(email_verified_at, now()) WHERE id = $1`, id, hashed); err != nil {
			return err
		}
		for _, q := range []string{
			`DELETE FROM account_session WHERE account_id = $1`,
			`DELETE FROM account_email_token WHERE account_id = $1`,
			`DELETE FROM customer_session c USING account_shop x WHERE x.account_id = $1 AND c.tenant_id = x.tenant_id AND c.link_id = x.link_id`,
		} {
			if _, err := tx.Exec(ctx, q, id); err != nil {
				return err
			}
		}
		return nil
	})
	return id, err
}
