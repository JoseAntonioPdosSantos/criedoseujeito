// Package defaults reads the platform's default configuration: the mold a new
// shop receives a copy of. It lives in the database (table platform_default),
// edited by the platform's administrator; nothing of it is written in the code.
package defaults

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"

	"github.com/jackc/pgx/v5"
)

// The keys of the defaults the platform keeps.
const (
	ChatMenu = "chat_menu" // the WhatsApp menu and the messages sent for the shop
	Catalog  = "catalog"   // where a shop's catalogue starts
	Shop     = "shop"      // parameters of a new shop
)

// ErrMissing means the platform has no such default: it was never seeded.
var ErrMissing = errors.New("defaults: not configured")

// Get reads a default into into.
func Get(ctx context.Context, tx pgx.Tx, key string, into any) error {
	_, err := GetVersion(ctx, tx, key, into)
	return err
}

// GetVersion is Get that also tells the version of the default.
func GetVersion(ctx context.Context, tx pgx.Tx, key string, into any) (int, error) {
	var raw []byte
	var version int
	err := tx.QueryRow(ctx, `SELECT value, version FROM platform_default WHERE key = $1`, key).Scan(&raw, &version)
	if errors.Is(err, pgx.ErrNoRows) {
		return 0, fmt.Errorf("%w: %s", ErrMissing, key)
	}
	if err != nil {
		return 0, err
	}
	return version, json.Unmarshal(raw, into)
}

// List tells which defaults exist and their versions.
func List(ctx context.Context, tx pgx.Tx) (map[string]int, error) {
	rows, err := tx.Query(ctx, `SELECT key, version FROM platform_default ORDER BY key`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	out := map[string]int{}
	for rows.Next() {
		var k string
		var v int
		if err := rows.Scan(&k, &v); err != nil {
			return nil, err
		}
		out[k] = v
	}
	return out, rows.Err()
}

// Save writes a default (the administrator's act) and returns its new version.
func Save(ctx context.Context, tx pgx.Tx, key string, value any) (int, error) {
	raw, err := json.Marshal(value)
	if err != nil {
		return 0, err
	}
	var v int
	err = tx.QueryRow(ctx, `INSERT INTO platform_default (key, value) VALUES ($1, $2)
		ON CONFLICT (key) DO UPDATE SET value = excluded.value, version = platform_default.version + 1, updated_at = now()
		RETURNING version`, key, raw).Scan(&v)
	return v, err
}
