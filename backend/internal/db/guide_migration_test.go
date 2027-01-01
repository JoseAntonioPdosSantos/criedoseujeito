package db_test

import (
	"context"
	"crypto/sha256"
	"encoding/hex"
	"os"
	"testing"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/testdb"
)

// 059 was reserved for the guide and 060 reached databases first (decision 0059): a database that already has 060
// receives 059 afterwards, and nothing is applied twice.
func TestGuideMigrationArrivesAfterALaterOne(t *testing.T) {
	d := testdb.Before(t, "059_")
	ctx := context.Background()
	owner, err := pgx.Connect(ctx, d.Owner)
	if err != nil {
		t.Fatal(err)
	}
	defer owner.Close(ctx)
	const later = "migrations/060_handle_permanent_link_sessions.sql"
	body, err := os.ReadFile(later)
	if err != nil {
		t.Fatal(err)
	}
	sum := sha256.Sum256(body)
	if _, err := owner.Exec(ctx, string(body)); err != nil {
		t.Fatal(err)
	}
	if _, err := owner.Exec(ctx, `INSERT INTO schema_migration (name, checksum) VALUES ($1, $2)`, later, hex.EncodeToString(sum[:])); err != nil {
		t.Fatal(err)
	}
	for range 2 {
		if err := db.Migrate(ctx, d.Owner); err != nil {
			t.Fatal(err)
		}
	}
	var ok bool
	if err := owner.QueryRow(ctx, `SELECT to_regclass('guide_version') IS NOT NULL
		AND (SELECT count(*) = 2 FROM schema_migration WHERE name LIKE 'migrations/059%' OR name LIKE 'migrations/060%')`).Scan(&ok); err != nil || !ok {
		t.Fatalf("059 after 060: %v %v", ok, err)
	}
}
