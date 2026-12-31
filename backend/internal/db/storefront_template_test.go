package db_test

import (
	"context"
	"testing"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/testdb"
)

// A shop that already existed keeps its page as it was; one opened from now on starts on atelier (decision 0056).
func TestExistingShopsStayClassicAndNewOnesAreAtelier(t *testing.T) {
	d := testdb.Before(t, "056_")
	ctx := context.Background()
	admin, err := pgx.Connect(ctx, d.Admin)
	if err != nil {
		t.Fatal(err)
	}
	defer admin.Close(ctx)
	exec := func(sql string) {
		t.Helper()
		if _, err := admin.Exec(ctx, sql); err != nil {
			t.Fatal(err)
		}
	}
	exec(`INSERT INTO company (id, kind, name) VALUES ('00000000-0000-0000-0000-000000000001', 'PF', 'Doces')`)
	exec(`INSERT INTO tenant (slug, display_name, company_id) VALUES ('antiga', 'Antiga', '00000000-0000-0000-0000-000000000001')`)
	if err := db.Migrate(ctx, d.Owner); err != nil {
		t.Fatal(err)
	}
	exec(`INSERT INTO tenant (slug, display_name, company_id) VALUES ('nova', 'Nova', '00000000-0000-0000-0000-000000000001')`)
	for slug, want := range map[string]string{"antiga": "classic", "nova": "atelier"} {
		var got string
		if err := admin.QueryRow(ctx, `SELECT storefront_default FROM tenant WHERE slug = $1`, slug).Scan(&got); err != nil || got != want {
			t.Errorf("%s: %q %v, want %s", slug, got, err, want)
		}
	}
	if _, err := admin.Exec(ctx, `UPDATE tenant SET storefront_default = 'outro' WHERE slug = 'nova'`); err == nil {
		t.Error("an unknown template was stored")
	}
}
