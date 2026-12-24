package db

import (
	"context"
	"crypto/sha256"
	"embed"
	"encoding/hex"
	"errors"
	"fmt"
	"io/fs"
	"strings"

	"github.com/jackc/pgx/v5"
)

//go:embed migrations/*.sql
var migrations embed.FS

// migrationLock keeps two deploys from migrating at the same time.
const migrationLock = 7_310_552_001

// Migrate applies the pending migrations, each in its own transaction, as the
// schema owner. Applied files are immutable: a changed one is an error.
func Migrate(ctx context.Context, ownerURL string) error { return migrate(ctx, ownerURL, "") }

// MigrateBefore stops before the migration of this name (as "046_"), for tests of what an existing database
// goes through when it is brought up to date.
func MigrateBefore(ctx context.Context, ownerURL, before string) error {
	return migrate(ctx, ownerURL, before)
}

func migrate(ctx context.Context, ownerURL, before string) error {
	conn, err := pgx.Connect(ctx, ownerURL)
	if err != nil {
		return fmt.Errorf("connect to migrate: %w", err)
	}
	defer conn.Close(ctx)

	if _, err := conn.Exec(ctx, `SELECT pg_advisory_lock($1)`, migrationLock); err != nil {
		return err
	}
	if _, err := conn.Exec(ctx, `CREATE TABLE IF NOT EXISTS schema_migration (
		name text PRIMARY KEY, checksum text NOT NULL, applied_at timestamptz NOT NULL DEFAULT now())`); err != nil {
		return err
	}
	// Glob returns the names sorted, which is the order to apply them.
	names, err := fs.Glob(migrations, "migrations/*.sql")
	if err != nil {
		return err
	}
	for _, name := range names {
		if before != "" && strings.TrimPrefix(name, "migrations/") >= before {
			return nil
		}
		body, err := migrations.ReadFile(name)
		if err != nil {
			return err
		}
		sum := sha256.Sum256(body)
		checksum := hex.EncodeToString(sum[:])

		var applied string
		err = conn.QueryRow(ctx, `SELECT checksum FROM schema_migration WHERE name = $1`, name).Scan(&applied)
		switch {
		case err == nil:
			if applied != checksum {
				return fmt.Errorf("migration %s changed after being applied", name)
			}
			continue
		case !errors.Is(err, pgx.ErrNoRows):
			return err
		}
		err = pgx.BeginFunc(ctx, conn, func(tx pgx.Tx) error {
			if _, err := tx.Exec(ctx, string(body)); err != nil {
				return err
			}
			_, err := tx.Exec(ctx, `INSERT INTO schema_migration (name, checksum) VALUES ($1, $2)`, name, checksum)
			return err
		})
		if err != nil {
			return fmt.Errorf("apply %s: %w", name, err)
		}
	}
	return seedLibrary(ctx, conn)
}
