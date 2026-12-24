package tenant

import (
	"context"
	"crypto/rand"
	"crypto/sha256"
	"crypto/subtle"
	"errors"
	"fmt"
	"math/big"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

// A shop is only opened after the code sent to the owner's e-mail comes back.
const (
	CodeMinutes   = 15
	codeAttempts  = 5
	resendSeconds = 60
)

var (
	// ErrCodeTooSoon means a code went to this address a moment ago.
	ErrCodeTooSoon = errors.New("tenant: a code was just sent")
	// ErrCode is a wrong or expired code.
	ErrCode = errors.New("tenant: wrong or expired code")
	// ErrCodeSpent means too many wrong tries: the signup has to be made again.
	ErrCodeSpent = errors.New("tenant: too many wrong codes")
)

func codeHash(email, code string) []byte {
	sum := sha256.Sum256([]byte("signup|" + email + "|" + code))
	return sum[:]
}

// Request keeps a signup that passed Check and returns the code to send to its e-mail. A new request of the same
// address replaces the one before.
func Request(ctx context.Context, pool *pgxpool.Pool, in Signup) (string, error) {
	var taken bool
	if err := pool.QueryRow(ctx, `SELECT EXISTS (SELECT 1 FROM app_user WHERE email = $1)`, in.Email).Scan(&taken); err != nil {
		return "", err
	}
	if taken {
		return "", ErrEmailTaken
	}
	n, err := rand.Int(rand.Reader, big.NewInt(1_000_000))
	if err != nil {
		return "", err
	}
	code := fmt.Sprintf("%06d", n.Int64())
	if _, err := pool.Exec(ctx, `DELETE FROM signup_pending WHERE expires_at < now()`); err != nil {
		return "", err
	}
	tag, err := pool.Exec(ctx, `
		INSERT INTO signup_pending AS p (email, shop_name, owner_name, password_hash, code_hash, expires_at, details)
		VALUES ($1, $2, $3, $4, $5, now() + make_interval(mins => $6), $8)
		ON CONFLICT (email) DO UPDATE SET shop_name = excluded.shop_name, owner_name = excluded.owner_name,
		  password_hash = excluded.password_hash, code_hash = excluded.code_hash, attempts = 0, created_at = now(),
		  expires_at = excluded.expires_at, details = excluded.details
		WHERE p.created_at <= now() - make_interval(secs => $7)`,
		in.Email, in.ShopName, in.OwnerName, in.PasswordHash, codeHash(in.Email, code), CodeMinutes, resendSeconds, in.Details)
	if err != nil {
		return "", err
	}
	if tag.RowsAffected() == 0 {
		return "", ErrCodeTooSoon
	}
	return code, nil
}

// Forget drops a pending signup, such as when its code could not be sent.
func Forget(ctx context.Context, pool *pgxpool.Pool, email string) error {
	_, err := pool.Exec(ctx, `DELETE FROM signup_pending WHERE email = $1`, email)
	return err
}

// Pending gives the signup waiting for this code. samePassword says whether what was typed is the password of
// the request: without it, someone who asked a code with another person's address would get the shop.
func Pending(ctx context.Context, pool *pgxpool.Pool, email, code string, samePassword func(userID, hash string) bool) (Signup, error) {
	in := Signup{Email: email, Source: SourceSelf}
	var result error
	err := pgx.BeginFunc(ctx, pool, func(tx pgx.Tx) error {
		var stored []byte
		var attempts int
		err := tx.QueryRow(ctx, `SELECT shop_name, owner_name, password_hash, code_hash, attempts, details FROM signup_pending
			WHERE email = $1 AND expires_at > now() FOR UPDATE`, email).
			Scan(&in.ShopName, &in.OwnerName, &in.PasswordHash, &stored, &attempts, &in.Details)
		if errors.Is(err, pgx.ErrNoRows) {
			result = ErrCode
			return nil
		}
		if err != nil {
			return err
		}
		switch {
		case attempts >= codeAttempts:
			result = ErrCodeSpent
		case subtle.ConstantTimeCompare(stored, codeHash(email, code)) != 1 || !samePassword(in.NewUserID, in.PasswordHash):
			// Counted, and committed: a wrong try is a result, not an error.
			result = ErrCode
			_, err = tx.Exec(ctx, `UPDATE signup_pending SET attempts = attempts + 1 WHERE email = $1`, email)
		}
		return err
	})
	if err == nil {
		err = result
	}
	in.EmailVerified = true // the code came back from that address
	return in, err
}
