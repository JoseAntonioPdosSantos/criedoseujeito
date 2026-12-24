package db_test

import (
	"context"
	"testing"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/testdb"
)

// A database from before companies (decision 0043) is brought up to date: each shop gets a company of its own, nothing
// is joined by name or number, and who was signed in stays signed in.
func TestExistingShopsEachGetTheirCompany(t *testing.T) {
	d := testdb.Before(t, "047_")
	ctx := context.Background()
	admin, err := pgx.Connect(ctx, d.Admin)
	if err != nil {
		t.Fatal(err)
	}
	defer admin.Close(ctx)
	exec := func(sql string, args ...any) {
		t.Helper()
		if _, err := admin.Exec(ctx, sql, args...); err != nil {
			t.Fatal(err)
		}
	}
	exec(`INSERT INTO app_user (email, password_hash) VALUES ('dona@exemplo.test', 'x')`)
	// Two shops with the same name and the same CNPJ.
	for _, slug := range []string{"doces", "doces-2"} {
		exec(`INSERT INTO tenant (slug, display_name, kind, identity_proved_at) VALUES ($1, 'Doces', 'PJ', now())`, slug)
		exec(`INSERT INTO company_claim (tenant_id, cnpj) SELECT id, '11222333000181' FROM tenant WHERE slug = $1`, slug)
		exec(`INSERT INTO membership (user_id, tenant_id, role) SELECT u.id, t.id, 'OWNER' FROM app_user u, tenant t WHERE t.slug = $1`, slug)
	}
	exec(`INSERT INTO account_identity (user_id) SELECT id FROM app_user`)
	exec(`INSERT INTO staff_session (token_hash, user_id, tenant_id, expires_at) SELECT '\x01', u.id, t.id, now() + interval '1 day' FROM app_user u, tenant t WHERE t.slug = 'doces'`)

	if err := db.Migrate(ctx, d.Owner); err != nil {
		t.Fatal(err)
	}
	if err := db.Migrate(ctx, d.Owner); err != nil {
		t.Fatalf("running again: %v", err)
	}
	for what, sql := range map[string]string{
		"a company per shop":   `SELECT count(DISTINCT company_id) = 2 AND count(*) FILTER (WHERE company_id IS NULL) = 0 FROM tenant`,
		"two companies":        `SELECT count(*) = 2 FROM company WHERE root_cnpj = '11222333' AND kind = 'PJ'`,
		"establishments":       `SELECT count(*) = 2 FROM company_establishment`,
		"owners":               `SELECT count(*) = 2 FROM company_member WHERE role = 'OWNER'`,
		"identity of person":   `SELECT identity_proved_at IS NOT NULL FROM account_identity`,
		"the session stays":    `SELECT count(*) = 1 FROM staff_session`,
		"the limits are there": `SELECT value->>'unverified' = '1' FROM org_policy WHERE kind = 'LIMITS'`,
	} {
		var ok bool
		if err := admin.QueryRow(ctx, sql).Scan(&ok); err != nil || !ok {
			t.Errorf("%s: %v %v", what, ok, err)
		}
	}
}
