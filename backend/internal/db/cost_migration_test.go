package db_test

import (
	"context"
	"testing"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/testdb"
)

// ECO-20: the cost migrations run over a database with data, twice, and rewrite nothing: what was recorded keeps its
// values and is marked as the first calculation; what the shop never said stays unsaid.
func TestCostMigrationsOverData(t *testing.T) {
	d := testdb.Before(t, "083_")
	ctx := context.Background()
	admin, err := pgx.Connect(ctx, d.Admin)
	if err != nil {
		t.Fatal(err)
	}
	defer admin.Close(ctx)
	run := func(q string) {
		t.Helper()
		if _, err := admin.Exec(ctx, q); err != nil {
			t.Fatalf("%s: %v", q, err)
		}
	}
	// Foreign keys and triggers off: only the shape of the old rows matters here.
	run(`SET session_replication_role = replica`)
	const shop = `'11111111-1111-1111-1111-111111111111'`
	run(`INSERT INTO cost_ingredient (tenant_id, name, kind, purchase_unit, pack_qty_milli, price_cents, unit_cost_micro, valid_from)
		VALUES (` + shop + `, 'Farinha', 'mass', 'kg', 1000, 600, 6000, '2026-01-01')`)
	run(`INSERT INTO cost_policy (tenant_id, variable_bps, fixed_cents, target_cmv_bps) VALUES (` + shop + `, 500, 1500, 3000)`)
	// The record of the audit's case: a hundred pieces charged twice over.
	run(`INSERT INTO order_cost_snapshot (tenant_id, order_id, state, price_cents, cost_micro, variable_bps, fixed_cents, policy_saved, catalog_version, detail)
		VALUES (` + shop + `, gen_random_uuid(), 'complete', 12000, 5200000000, 500, 1500, true, 1, '{"lines":[]}')`)
	const state = `SELECT concat_ws('|', (SELECT price_cents || ':' || unit_cost_micro FROM cost_ingredient),
		(SELECT variable_bps || ':' || fixed_cents || ':' || target_cmv_bps FROM cost_policy),
		(SELECT state || ':' || price_cents || ':' || cost_micro || ':' || detail::text FROM order_cost_snapshot))`
	var before, after string
	if err := admin.QueryRow(ctx, state).Scan(&before); err != nil {
		t.Fatal(err)
	}
	for range 2 {
		if err := db.Migrate(ctx, d.Owner); err != nil {
			t.Fatal(err)
		}
	}
	if err := admin.QueryRow(ctx, state).Scan(&after); err != nil || after != before {
		t.Fatalf("rewritten: %s -> %s %v", before, after, err)
	}
	var ok bool
	if err := admin.QueryRow(ctx, `SELECT (SELECT calc_version = 1 AND fixed_direct_micro = 0 FROM order_cost_snapshot)
		AND (SELECT category = 'material' AND behaviour = 'variable' FROM cost_ingredient)
		AND (SELECT target_contribution_bps IS NULL AND NOT loss_reviewed FROM cost_policy)
		AND (SELECT count(*) = 0 FROM cost_product)`).Scan(&ok); err != nil || !ok {
		t.Fatalf("new columns: %v %v", ok, err)
	}
	// ECO-17: every new table of a shop keeps another shop out, and the ledgers take no change.
	for _, table := range []string{"cost_product", "order_agreement", "order_adjustment", "cost_review", "cost_import", "cost_fixed_plan"} {
		var forced bool
		var rules int
		if err := admin.QueryRow(ctx, `SELECT c.relrowsecurity AND c.relforcerowsecurity, (SELECT count(*) FROM pg_policies p WHERE p.tablename = $1)
			FROM pg_class c WHERE c.oid = to_regclass($1)`, table).Scan(&forced, &rules); err != nil || !forced || rules == 0 {
			t.Errorf("%s: forced %v rules %d %v", table, forced, rules, err)
		}
	}
	for _, table := range []string{"order_agreement", "order_adjustment", "cost_import", "cost_fixed_plan"} {
		var writable bool
		if err := admin.QueryRow(ctx, `SELECT has_table_privilege('mc_app', $1, 'UPDATE') OR has_table_privilege('mc_app', $1, 'DELETE')`, table).Scan(&writable); err != nil || writable {
			t.Errorf("%s can be rewritten: %v %v", table, writable, err)
		}
	}
}
