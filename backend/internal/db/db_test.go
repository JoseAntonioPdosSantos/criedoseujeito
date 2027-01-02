package db_test

import (
	"context"
	"errors"
	"slices"
	"testing"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"
	"github.com/jackc/pgx/v5/pgxpool"

	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/identity"
	"criedoseujeito/api/internal/tenant"
	"criedoseujeito/api/internal/testdb"
)

// twoShops creates shops A and B and returns their ids.
func twoShops(t *testing.T, d testdb.DB) (a, b string) {
	t.Helper()
	ctx := context.Background()
	conn, err := pgx.Connect(ctx, d.Admin)
	if err != nil {
		t.Fatal(err)
	}
	defer conn.Close(ctx)
	ids := map[string]string{}
	for _, slug := range []string{"loja-a", "loja-b"} {
		uid := identity.NewUserID()
		hash, err := identity.HashPassword(uid, "senha-de-teste-7k2")
		if err != nil {
			t.Fatal(err)
		}
		if err := tenant.CreateShop(ctx, d.Owner, slug, slug, slug+"@exemplo.test", uid, hash); err != nil {
			t.Fatal(err)
		}
		var id string
		if err := conn.QueryRow(ctx, `SELECT id FROM tenant WHERE slug = $1`, slug).Scan(&id); err != nil {
			t.Fatal(err)
		}
		ids[slug] = id
	}
	return ids["loja-a"], ids["loja-b"]
}

func TestRowLevelSecurity(t *testing.T) {
	d := testdb.New(t)
	ctx := context.Background()
	a, b := twoShops(t, d)

	// One connection, so a setting that leaked would be seen.
	cfg, err := pgxpool.ParseConfig(d.App)
	if err != nil {
		t.Fatal(err)
	}
	cfg.MaxConns = 1
	pool, err := pgxpool.NewWithConfig(ctx, cfg)
	if err != nil {
		t.Fatal(err)
	}
	defer pool.Close()

	visible := func(q pgx.Tx) (ids []string) {
		t.Helper()
		rows, err := q.Query(ctx, `SELECT tenant_id::text FROM store_profile`)
		if err != nil {
			t.Fatal(err)
		}
		ids, err = pgx.CollectRows(rows, pgx.RowTo[string])
		if err != nil {
			t.Fatal(err)
		}
		return ids
	}
	inA := func(fn func(pgx.Tx) error) error { return db.WithTenant(ctx, pool, a, fn) }

	if err := inA(func(tx pgx.Tx) error {
		if got := visible(tx); !slices.Equal(got, []string{a}) {
			t.Errorf("in shop A, visible profiles = %v, want only %s", got, a)
		}
		tag, err := tx.Exec(ctx, `UPDATE store_profile SET city = 'invadida' WHERE tenant_id = $1`, b)
		if err != nil {
			return err
		}
		if tag.RowsAffected() != 0 {
			t.Errorf("shop A changed %d rows of shop B", tag.RowsAffected())
		}
		return nil
	}); err != nil {
		t.Fatal(err)
	}

	for name, sql := range map[string]string{
		"insert for another shop":    `INSERT INTO audit_log (tenant_id, action) VALUES ($1, 'X')`,
		"move a row to another shop": `UPDATE store_profile SET tenant_id = $1`,
	} {
		err := inA(func(tx pgx.Tx) error {
			_, err := tx.Exec(ctx, sql, b)
			return err
		})
		if err == nil {
			t.Errorf("%s was allowed", name)
		}
	}

	// After those transactions the same connection has no tenant left.
	if err := pgx.BeginFunc(ctx, pool, func(tx pgx.Tx) error {
		if got := visible(tx); len(got) != 0 {
			t.Errorf("without a tenant, visible profiles = %v, want none", got)
		}
		return nil
	}); err != nil {
		t.Fatal(err)
	}
}

// Every table must either force row level security or be listed here on
// purpose; a new table that is neither fails the build.
func TestEveryTableIsClassified(t *testing.T) {
	d := testdb.New(t)
	ctx := context.Background()
	conn, err := pgx.Connect(ctx, d.Admin)
	if err != nil {
		t.Fatal(err)
	}
	defer conn.Close(ctx)

	global := []string{"account_consent", "account_email_token", "account_handle", "account_handle_claimed", "account_identity", "account_restriction", "account_session", "account_shop", "account_taste", "account_tombstone", "admin_session", "app_user", "chat_device", "cnae_override", "commercial_group", "commercial_group_member", "company", "company_claim", "company_establishment", "company_member", "contact_challenge", "contract_batch", "contract_document", "customer_account", "customer_session", "discovery_hold", "discovery_listing", "franchise_link", "franchise_network", "gateway_event", "gift_block", "gift_grant", "gift_invite", "guide_dossier", "guide_draft", "guide_gap", "guide_monitor_item", "guide_monitor_run", "guide_monitor_source", "guide_review", "guide_role", "guide_source", "guide_stat", "guide_topic", "guide_version", "import_key", "invitation", "link_route", "mcp_block", "mcp_client", "mcp_token", "membership", "org_policy", "password_reset", "payment", "phone_proof", "plan", "plan_offer", "plan_version", "platform_admin", "platform_audit_log", "platform_default", "platform_switch", "platform_wa_device", "product_segment", "product_template", "product_template_version", "rate_limit", "schema_migration", "security_event", "shop_creation", "shop_daily", "shop_deletion_policy", "shop_limit_grant", "shop_limit_request", "signup_pending", "staff_session", "subscription", "tenant", "tenant_old_slug", "theme_template", "theme_template_draft", "theme_template_revision", "trust_audit", "trust_case", "trust_event", "trust_snapshot"}
	// Of the person's account (decisions 0068, 0071 and 0072), of the way out of a shop's messages (0070) and of the
	// curation (0069): none belongs to one shop; what a shop proposes or decides about them is under the policy.
	global = append(global, "account_favorite", "account_occasion", "account_preference", "event_plan", "occasion_reminder", "optin_token",
		"regulatory_change", "rfq_offer_ref", "rfq_request")
	// Of suppliers (decision 0073), which are not shops: what a shop asks or pledges is under the policy.
	global = append(global, "group_lot", "supplier_account", "supplier_session", "supply_offer")
	// Counts without anyone in them (decision 0074).
	global = append(global, "intelligence_cell", "intelligence_month", "search_signal")
	// Applications of developers and their use, of no shop (decision 0075).
	global = append(global, "connect_app_log", "ext_app")
	slices.Sort(global)
	rows, err := conn.Query(ctx, `
		SELECT c.relname FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
		WHERE n.nspname = 'public' AND c.relkind IN ('r', 'p')
		  AND NOT (c.relrowsecurity AND c.relforcerowsecurity
		           AND EXISTS (SELECT 1 FROM pg_policy p WHERE p.polrelid = c.oid))
		ORDER BY 1`)
	if err != nil {
		t.Fatal(err)
	}
	got, err := pgx.CollectRows(rows, pgx.RowTo[string])
	if err != nil {
		t.Fatal(err)
	}
	if !slices.Equal(got, global) {
		t.Errorf("tables without forced row level security = %v, want exactly %v", got, global)
	}
}

func TestOpenRefusesPrivilegedRoles(t *testing.T) {
	d := testdb.New(t)
	ctx := context.Background()
	for name, url := range map[string]string{"superuser": d.Admin, "schema owner": d.Owner} {
		if pool, err := db.Open(ctx, url); err == nil {
			pool.Close()
			t.Errorf("Open accepted the %s", name)
		}
	}
	pool, err := db.Open(ctx, d.App)
	if err != nil {
		t.Fatalf("Open refused the runtime role: %v", err)
	}
	pool.Close()
}

func TestMigrateTwice(t *testing.T) {
	d := testdb.New(t)
	if err := db.Migrate(context.Background(), d.Owner); err != nil {
		t.Fatal(err)
	}
}

// A newer model shipped with the program reaches a database that already has the
// library, but never replaces a model the administration edited.
func TestLibraryFollowsTheShippedModels(t *testing.T) {
	d := testdb.New(t)
	ctx := context.Background()
	twoShops(t, d) // gives the database users, one of which "edits" a model below
	conn, err := pgx.Connect(ctx, d.Admin)
	if err != nil {
		t.Fatal(err)
	}
	defer conn.Close(ctx)
	exec := func(sql string) {
		t.Helper()
		if _, err := conn.Exec(ctx, sql); err != nil {
			t.Fatal(err)
		}
	}
	version := func() (v int, name string) {
		t.Helper()
		if err := conn.QueryRow(ctx, `SELECT version, name FROM product_template WHERE key = 'bolo-tradicional'`).Scan(&v, &name); err != nil {
			t.Fatal(err)
		}
		return v, name
	}
	shipped, _ := version()

	exec(`UPDATE product_template SET version = 1, name = 'antigo' WHERE key = 'bolo-tradicional'`)
	if err := db.Migrate(ctx, d.Owner); err != nil {
		t.Fatal(err)
	}
	if v, name := version(); v != shipped || name != "Bolo Tradicional" {
		t.Errorf("an untouched model was not updated: %d %q", v, name)
	}

	exec(`UPDATE product_template SET version = 1, name = 'da casa', updated_by = (SELECT id FROM app_user LIMIT 1) WHERE key = 'bolo-tradicional'`)
	if err := db.Migrate(ctx, d.Owner); err != nil {
		t.Fatal(err)
	}
	if v, name := version(); v != 1 || name != "da casa" {
		t.Errorf("an edited model was replaced: %d %q", v, name)
	}
}

// Business rules live in the application (decision 0028): the database holds no function,
// trigger or view of its own. Extensions (citext) bring theirs; those are not ours.
func TestTheDatabaseHoldsNoRuleOfItsOwn(t *testing.T) {
	d := testdb.New(t)
	ctx := context.Background()
	conn, err := pgx.Connect(ctx, d.Admin)
	if err != nil {
		t.Fatal(err)
	}
	defer conn.Close(ctx)
	for what, query := range map[string]string{
		"function": `SELECT p.proname FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
			WHERE n.nspname = 'public' AND NOT EXISTS (SELECT 1 FROM pg_depend d WHERE d.objid = p.oid AND d.deptype = 'e')`,
		"trigger": `SELECT tgname FROM pg_trigger WHERE NOT tgisinternal`,
		"view":    `SELECT viewname FROM pg_views WHERE schemaname = 'public'`,
	} {
		rows, err := conn.Query(ctx, query)
		if err != nil {
			t.Fatal(err)
		}
		for rows.Next() {
			var name string
			_ = rows.Scan(&name)
			t.Errorf("the database has a %s of its own: %s", what, name)
		}
		rows.Close()
	}
}

// What only asks is not able to write, and sees its own shop alone (decision 0066).
func TestReadTenantRefusesWrites(t *testing.T) {
	d := testdb.New(t)
	ctx := context.Background()
	pool, err := db.Open(ctx, d.App)
	if err != nil {
		t.Fatal(err)
	}
	defer pool.Close()
	const shop = "11111111-1111-1111-1111-111111111111"
	err = db.ReadTenant(ctx, pool, shop, func(tx pgx.Tx) error {
		_, err := tx.Exec(ctx, `INSERT INTO schedule (tenant_id) VALUES ($1)`, shop)
		return err
	})
	var pg *pgconn.PgError
	if !errors.As(err, &pg) || pg.Code != "25006" {
		t.Errorf("a write in a reading transaction: %v", err)
	}
	if err := db.ReadTenant(ctx, pool, "", func(pgx.Tx) error { return nil }); err == nil {
		t.Error("no shop was named")
	}
}
