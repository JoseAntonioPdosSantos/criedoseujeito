// Package phonecode proves that a visitor holds a phone: the shop's WhatsApp
// sends a six-digit code to that number and the visitor types it back. A code
// is single use, short lived, kept only as a hash, and dies after a few wrong
// tries. A wrong try is recorded and reported as a result, never as an error, so
// the transaction that counts it is not rolled back.
package phonecode

import (
	"context"
	"crypto/rand"
	"crypto/sha256"
	"crypto/subtle"
	"errors"
	"fmt"
	"math/big"

	"github.com/jackc/pgx/v5"
)

const (
	// TTLMinutes is how long a code can be used.
	TTLMinutes = 10
	// MaxAttempts is how many wrong tries a code survives.
	MaxAttempts = 5
	// CooldownSeconds is the wait before another code goes to the same phone.
	CooldownSeconds = 60
)

// ErrTooSoon means a code was sent to this phone a moment ago.
var ErrTooSoon = errors.New("phonecode: a code was just sent")

// Result is what came of typing a code.
type Result int

const (
	Wrong  Result = iota // not the code, or no code, or it expired
	Locked               // too many wrong tries: ask for another code
	OK
)

func hash(tenantID, phone, code string) []byte {
	sum := sha256.Sum256([]byte(tenantID + "|" + phone + "|" + code))
	return sum[:]
}

// Issue makes a new code for the phone in the shop of the transaction and
// returns it, to be sent. The older one stops working.
func Issue(ctx context.Context, tx pgx.Tx, tenantID, phone string) (string, error) {
	if _, err := tx.Exec(ctx, `DELETE FROM phone_code WHERE expires_at < now()`); err != nil {
		return "", err
	}
	var recent bool
	err := tx.QueryRow(ctx, `
		SELECT created_at > now() - make_interval(secs => $2) FROM phone_code WHERE phone = $1`,
		phone, CooldownSeconds).Scan(&recent)
	switch {
	case err == nil && recent:
		return "", ErrTooSoon
	case err != nil && !errors.Is(err, pgx.ErrNoRows):
		return "", err
	}
	n, err := rand.Int(rand.Reader, big.NewInt(1_000_000))
	if err != nil {
		return "", err
	}
	code := fmt.Sprintf("%06d", n.Int64())
	_, err = tx.Exec(ctx, `
		INSERT INTO phone_code (tenant_id, phone, code_hash, expires_at)
		VALUES (nullif(current_setting('app.tenant_id', true), '')::uuid, $1, $2, now() + make_interval(mins => $3))
		ON CONFLICT (tenant_id, phone) DO UPDATE
		SET code_hash = excluded.code_hash, attempts = 0, created_at = now(), expires_at = excluded.expires_at`,
		phone, hash(tenantID, phone, code), TTLMinutes)
	return code, err
}

// Discard drops the code of a phone, such as when it could not be sent.
func Discard(ctx context.Context, tx pgx.Tx, phone string) error {
	_, err := tx.Exec(ctx, `DELETE FROM phone_code WHERE phone = $1`, phone)
	return err
}

// Check compares what was typed. A right code is used up.
func Check(ctx context.Context, tx pgx.Tx, tenantID, phone, code string) (Result, error) {
	var stored []byte
	var attempts int
	var live bool
	err := tx.QueryRow(ctx, `
		SELECT code_hash, attempts, expires_at > now() FROM phone_code WHERE phone = $1 FOR UPDATE`, phone).
		Scan(&stored, &attempts, &live)
	if errors.Is(err, pgx.ErrNoRows) {
		return Wrong, nil
	}
	if err != nil {
		return Wrong, err
	}
	if !live {
		return Wrong, Discard(ctx, tx, phone)
	}
	if attempts >= MaxAttempts {
		return Locked, nil
	}
	if subtle.ConstantTimeCompare(stored, hash(tenantID, phone, code)) != 1 {
		if _, err := tx.Exec(ctx, `UPDATE phone_code SET attempts = attempts + 1 WHERE phone = $1`, phone); err != nil {
			return Wrong, err
		}
		if attempts+1 >= MaxAttempts {
			return Locked, nil
		}
		return Wrong, nil
	}
	return OK, Discard(ctx, tx, phone)
}
