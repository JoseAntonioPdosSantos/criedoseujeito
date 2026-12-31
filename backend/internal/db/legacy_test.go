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

// A plan already registered with a code of the initial catalogue keeps its own price: the migration puts no other on
// sale over it (decision 0051).
func TestPlansFromBeforeKeepTheirPrice(t *testing.T) {
	ctx := context.Background()
	d := testdb.Before(t, "052_")
	conn, err := pgx.Connect(ctx, d.Admin)
	if err != nil {
		t.Fatal(err)
	}
	defer conn.Close(ctx)
	if _, err := conn.Exec(ctx, `WITH p AS (INSERT INTO plan (code) VALUES ('pro') RETURNING id)
		INSERT INTO plan_version (plan_id, version, name, price_cents, limits, starts_on) SELECT id, 1, 'Pro', 1790, '{"maxProducts":7,"maxProductPhotos":7}', '2026-05-01' FROM p`); err != nil {
		t.Fatal(err)
	}
	if err := db.Migrate(ctx, d.Owner); err != nil {
		t.Fatal(err)
	}
	var draft bool
	var offers, business string
	if err := conn.QueryRow(ctx, `SELECT p.draft, (SELECT string_agg(cycle || ' ' || price_cents, ',') FROM plan_offer WHERE plan_id = p.id),
		(SELECT string_agg(o.cycle || ' ' || o.price_cents, ',' ORDER BY o.cycle) FROM plan_offer o JOIN plan x ON x.id = o.plan_id WHERE x.code = 'business')
		FROM plan p WHERE p.code = 'pro'`).Scan(&draft, &offers, &business); err != nil {
		t.Fatal(err)
	}
	if draft || offers != "MONTHLY 1790" || business != "ANNUAL 28690,MONTHLY 2990" {
		t.Fatal(draft, offers, business)
	}
}
