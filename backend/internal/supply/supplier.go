package supply

// The supplier has an identity of its own, which only the platform creates and suspends.

import (
	"context"
	"crypto/rand"
	"crypto/sha256"
	"encoding/base64"
	"errors"
	"strings"
	"sync"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"
	"github.com/jackc/pgx/v5/pgxpool"

	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/discover"
	"criedoseujeito/api/internal/identity"
)

// SessionTTL is how long a supplier stays signed in.
const SessionTTL = 12 * time.Hour

var (
	ErrNotFound    = errors.New("supply: not found")
	ErrState       = errors.New("supply: not in that step")
	ErrQuota       = errors.New("supply: limit reached")
	ErrChanged     = errors.New("supply: it changed since it was read")
	ErrConsent     = errors.New("supply: the contact was not authorised")
	ErrTerms       = errors.New("supply: the terms were not accepted")
	ErrCredentials = errors.New("supply: wrong e-mail or password")
)

// FieldError is a refusal of one field, said to whoever wrote it.
type FieldError struct{ Field, Message string }

func (e *FieldError) Error() string { return e.Field + ": " + e.Message }

// Supplier is a supplier as it signs in.
type Supplier struct {
	ID, Email, Name, City, UF string
}

// NewSupplier creates one, in the platform's role. The password is returned once.
func NewSupplier(ctx context.Context, pool *pgxpool.Pool, email, name, city, uf string) (password string, err error) {
	email, name, city, uf = strings.ToLower(strings.TrimSpace(email)), strings.TrimSpace(name), strings.TrimSpace(city), strings.ToUpper(strings.TrimSpace(uf))
	if !strings.Contains(email, "@") || name == "" || city == "" || len(uf) != 2 {
		return "", &FieldError{"supplier", "Informe e-mail, nome, cidade e UF."}
	}
	id, password := identity.NewUserID(), identity.Generate()
	hash, err := identity.HashPassword(id, password)
	if err != nil {
		return "", err
	}
	err = db.PlatformTx(ctx, pool, func(tx pgx.Tx) error {
		_, err := tx.Exec(ctx, `INSERT INTO supplier_account (id, email, password_hash, name, city, city_key, uf) VALUES ($1, $2, $3, $4, $5, $6, $7)`,
			id, email, hash, name, city, discover.CityKey(city), uf)
		return err
	})
	return password, err
}

// SetSupplier suspends or approves one. A suspended one is out at once.
func SetSupplier(ctx context.Context, pool *pgxpool.Pool, email string, approved bool) error {
	status := "SUSPENDED"
	if approved {
		status = "APPROVED"
	}
	return db.PlatformTx(ctx, pool, func(tx pgx.Tx) error {
		tag, err := tx.Exec(ctx, `UPDATE supplier_account SET status = $2 WHERE email = lower($1)`, email, status)
		if err == nil && tag.RowsAffected() == 0 {
			err = ErrNotFound
		}
		return err
	})
}

func tokenHash(token string) []byte {
	sum := sha256.Sum256([]byte(token))
	return sum[:]
}

var decoy = sync.OnceValues(identity.Decoy)

// SignIn opens a session. The caller limits the attempts.
func SignIn(ctx context.Context, pool *pgxpool.Pool, email, password string) (string, error) {
	var id, hash string
	err := pool.QueryRow(ctx, `SELECT id::text, password_hash FROM supplier_account WHERE email = lower($1) AND status = 'APPROVED'`,
		strings.TrimSpace(email)).Scan(&id, &hash)
	found := err == nil
	if errors.Is(err, pgx.ErrNoRows) {
		// An address with no account takes the same time as a wrong password.
		hash, err = decoy()
	}
	if err != nil {
		return "", err
	}
	ok, err := identity.CheckPassword(hash, id, password)
	if err != nil {
		return "", err
	}
	if !found || !ok {
		return "", ErrCredentials
	}
	raw := make([]byte, 32)
	rand.Read(raw)
	token := base64.RawURLEncoding.EncodeToString(raw)
	if _, err := pool.Exec(ctx, `DELETE FROM supplier_session WHERE expires_at < now()`); err != nil {
		return "", err
	}
	_, err = pool.Exec(ctx, `INSERT INTO supplier_session (token_hash, supplier_id, expires_at) VALUES ($1, $2, $3)`, tokenHash(token), id, time.Now().Add(SessionTTL))
	return token, err
}

// Session is who holds the token, while approved.
func Session(ctx context.Context, pool *pgxpool.Pool, token string) (Supplier, error) {
	var s Supplier
	err := pool.QueryRow(ctx, `SELECT a.id::text, a.email, a.name, a.city, a.uf FROM supplier_session x JOIN supplier_account a ON a.id = x.supplier_id
		WHERE x.token_hash = $1 AND x.expires_at > now() AND a.status = 'APPROVED'`, tokenHash(token)).Scan(&s.ID, &s.Email, &s.Name, &s.City, &s.UF)
	if errors.Is(err, pgx.ErrNoRows) {
		err = ErrNotFound
	}
	return s, err
}

// SignOut ends the session.
func SignOut(ctx context.Context, pool *pgxpool.Pool, token string) error {
	_, err := pool.Exec(ctx, `DELETE FROM supplier_session WHERE token_hash = $1`, tokenHash(token))
	return err
}

// AsSupplier runs fn seeing what that supplier may see, and nothing of any shop beyond it.
func AsSupplier(ctx context.Context, pool *pgxpool.Pool, id string, fn func(pgx.Tx) error) error {
	return pgx.BeginFunc(ctx, pool, func(tx pgx.Tx) error {
		if _, err := tx.Exec(ctx, `SELECT set_config('app.supplier_id', $1, true)`, id); err != nil {
			return err
		}
		return fn(tx)
	})
}

// one turns "nothing changed" into ErrState.
func one(tag pgconn.CommandTag, err error) error {
	if err == nil && tag.RowsAffected() == 0 {
		err = ErrState
	}
	return err
}
