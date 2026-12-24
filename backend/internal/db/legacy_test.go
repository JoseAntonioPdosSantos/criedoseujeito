package db_test

import (
	"context"
	"testing"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/testdb"
)

// A database from before trust and reputation keeps its shops on the air, with nothing made up about them.
func TestShopsFromBeforeStayPublished(t *testing.T) {
	ctx := context.Background()
	d := testdb.Before(t, "046_")
	conn, err := pgx.Connect(ctx, d.Admin)
	if err != nil {
		t.Fatal(err)
	}
	defer conn.Close(ctx)
	if _, err := conn.Exec(ctx, `INSERT INTO tenant (slug, display_name, status) VALUES ('antiga', 'Loja Antiga', 'ATIVA')`); err != nil {
		t.Fatal(err)
	}
	if err := db.Migrate(ctx, d.Owner); err != nil {
		t.Fatal(err)
	}
	var published, blocked bool
	var kind string
	var identities, claims int
	if err := conn.QueryRow(ctx, `SELECT published, blocked, kind, (SELECT count(*) FROM account_identity), (SELECT count(*) FROM company_claim) FROM tenant WHERE slug = 'antiga'`).
		Scan(&published, &blocked, &kind, &identities, &claims); err != nil {
		t.Fatal(err)
	}
	if !published || blocked || kind != "" || identities != 0 || claims != 0 {
		t.Fatal(published, blocked, kind, identities, claims)
	}
}
