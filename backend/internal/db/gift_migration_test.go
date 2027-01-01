package db_test

import (
	"context"
	"testing"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/testdb"
)

// Migration 061 takes the time limit from what is still open, and brings nothing that had ended back.
func TestGiftsLoseTheirTimeLimit(t *testing.T) {
	d := testdb.Before(t, "061_")
	ctx := context.Background()
	conn, err := pgx.Connect(ctx, d.Admin)
	if err != nil {
		t.Fatal(err)
	}
	defer conn.Close(ctx)
	if _, err := conn.Exec(ctx, `
		INSERT INTO customer_account (id, phone) VALUES ('00000000-0000-0000-0000-000000000001', '+5581900000001'),
		  ('00000000-0000-0000-0000-000000000002', '+5581900000002');
		INSERT INTO gift_invite (token_hash, owner_id, label, expires_at) VALUES
		  ('\x01', '00000000-0000-0000-0000-000000000001', 'aberto', now() + interval '1 day'),
		  ('\x02', '00000000-0000-0000-0000-000000000001', 'vencido', now() - interval '1 day');
		INSERT INTO gift_grant (owner_id, giver_id, label, expires_at) VALUES
		  ('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000002', 'viva', now() + interval '1 day'),
		  ('00000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001', 'vencida', now() - interval '1 day')`); err != nil {
		t.Fatal(err)
	}
	if err := db.Migrate(ctx, d.Owner); err != nil {
		t.Fatal(err)
	}
	for _, table := range []string{"gift_invite", "gift_grant"} {
		var open, ended string
		if err := conn.QueryRow(ctx, `SELECT coalesce(string_agg(label, ',') FILTER (WHERE revoked_at IS NULL AND expires_at IS NULL), ''),
			coalesce(string_agg(label, ',') FILTER (WHERE revoked_at IS NOT NULL), '') FROM `+table).Scan(&open, &ended); err != nil {
			t.Fatal(err)
		}
		if open == "" || ended == "" || open == ended || len(open) > 6 {
			t.Errorf("%s: open %q, ended %q", table, open, ended)
		}
	}
}
