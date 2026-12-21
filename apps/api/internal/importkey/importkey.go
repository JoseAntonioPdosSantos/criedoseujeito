// Package importkey is the credential of an external agent that sets a shop up (decision 0037): random, shown once,
// kept only as a hash, short-lived, revocable and good for one shop. It opens nothing but the import routes.
package importkey

import (
	"context"
	"crypto/rand"
	"crypto/sha256"
	"encoding/base64"
	"errors"
	"strings"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

const (
	// Prefix marks the secret, so a leaked one is recognised by whoever finds it.
	Prefix = "cdsj_imp_"
	// DefaultTTL and MaxTTL bound how long a key lives. The administrator chooses, up to the maximum.
	DefaultTTL = 24 * time.Hour
	MaxTTL     = 72 * time.Hour
	// maxTokenLength refuses absurd input before it reaches the database.
	maxTokenLength = 128
)

// ErrInvalid is every way a key can fail (unknown, expired, revoked, shop not active). The caller cannot tell which.
var ErrInvalid = errors.New("importkey: invalid, expired or revoked key")

// Key is a key as the administration sees it: never the secret.
type Key struct {
	ID         string     `json:"id"`
	ExpiresAt  time.Time  `json:"expiresAt"`
	CreatedAt  time.Time  `json:"createdAt"`
	LastUsedAt *time.Time `json:"lastUsedAt"`
	Expired    bool       `json:"expired"`
}

// Principal is who an import request acts as: one key, one shop. The shop comes from the key, never from the request.
type Principal struct{ KeyID, TenantID string }

func hash(token string) []byte {
	sum := sha256.Sum256([]byte(token))
	return sum[:]
}

// Issue makes a new key for the shop and revokes the one it had. It runs as the platform. The secret is returned once.
func Issue(ctx context.Context, tx pgx.Tx, tenantID, adminID string, ttl time.Duration) (string, Key, error) {
	if ttl <= 0 || ttl > MaxTTL {
		return "", Key{}, errors.New("importkey: ttl out of range")
	}
	raw := make([]byte, 32)
	if _, err := rand.Read(raw); err != nil {
		return "", Key{}, err
	}
	token := Prefix + base64.RawURLEncoding.EncodeToString(raw)
	if _, err := tx.Exec(ctx, `UPDATE import_key SET revoked_at = now() WHERE tenant_id = $1 AND revoked_at IS NULL`, tenantID); err != nil {
		return "", Key{}, err
	}
	var k Key
	err := tx.QueryRow(ctx, `
		INSERT INTO import_key (tenant_id, token_hash, issued_by, expires_at)
		VALUES ($1, $2, nullif($3, '')::uuid, now() + make_interval(secs => $4))
		RETURNING id::text, expires_at, created_at`, tenantID, hash(token), adminID, ttl.Seconds()).Scan(&k.ID, &k.ExpiresAt, &k.CreatedAt)
	return token, k, err
}

// Revoke ends the shop's active key. It says whether there was one.
func Revoke(ctx context.Context, tx pgx.Tx, tenantID string) (bool, error) {
	tag, err := tx.Exec(ctx, `UPDATE import_key SET revoked_at = now() WHERE tenant_id = $1 AND revoked_at IS NULL`, tenantID)
	return tag.RowsAffected() > 0, err
}

// Querier is a pool or a transaction.
type Querier interface {
	QueryRow(ctx context.Context, sql string, args ...any) pgx.Row
}

// Current is the shop's key that was not revoked, expired or not, or nil.
func Current(ctx context.Context, q Querier, tenantID string) (*Key, error) {
	var k Key
	err := q.QueryRow(ctx, `
		SELECT id::text, expires_at, created_at, last_used_at, expires_at <= now()
		FROM import_key WHERE tenant_id = $1 AND revoked_at IS NULL`, tenantID).Scan(&k.ID, &k.ExpiresAt, &k.CreatedAt, &k.LastUsedAt, &k.Expired)
	if errors.Is(err, pgx.ErrNoRows) {
		return nil, nil
	}
	if err != nil {
		return nil, err
	}
	return &k, nil
}

// Authenticate finds the live key of a secret. The shop has to be active. Any failure is ErrInvalid.
func Authenticate(ctx context.Context, pool *pgxpool.Pool, token string) (Principal, error) {
	if !strings.HasPrefix(token, Prefix) || len(token) > maxTokenLength {
		return Principal{}, ErrInvalid
	}
	var p Principal
	err := pool.QueryRow(ctx, `
		SELECT k.id::text, k.tenant_id::text FROM import_key k JOIN tenant t ON t.id = k.tenant_id
		WHERE k.token_hash = $1 AND k.revoked_at IS NULL AND k.expires_at > now() AND t.status = 'ATIVA'`, hash(token)).Scan(&p.KeyID, &p.TenantID)
	if errors.Is(err, pgx.ErrNoRows) {
		return Principal{}, ErrInvalid
	}
	if err != nil {
		return Principal{}, err
	}
	// The last use, at most once a minute: a record for the administration, never a reason to refuse.
	_, _ = pool.Exec(ctx, `UPDATE import_key SET last_used_at = now() WHERE id = $1 AND (last_used_at IS NULL OR last_used_at < now() - interval '1 minute')`, p.KeyID)
	return p, nil
}
