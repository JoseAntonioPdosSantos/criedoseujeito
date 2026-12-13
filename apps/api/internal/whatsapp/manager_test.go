package whatsapp_test

import (
	"context"
	"io"
	"log/slog"
	"testing"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/testdb"
	"criedoseujeito/api/internal/whatsapp"
)

// The session store must work with its own role, and that role must not read
// anything of the shops.
func TestSessionStoreRole(t *testing.T) {
	d := testdb.New(t)
	ctx := context.Background()
	pool, err := db.Open(ctx, d.App)
	if err != nil {
		t.Fatal(err)
	}
	defer pool.Close()
	m, err := whatsapp.New(ctx, d.Chat, pool, nil, slog.New(slog.NewTextHandler(io.Discard, nil)))
	if err != nil {
		t.Fatal(err)
	}
	defer m.Close()
	if err := m.Start(ctx); err != nil {
		t.Fatal(err)
	}

	conn, err := pgx.Connect(ctx, d.Chat)
	if err != nil {
		t.Fatal(err)
	}
	defer conn.Close(ctx)
	if _, err := conn.Exec(ctx, `SELECT * FROM wa.whatsmeow_device`); err != nil {
		t.Errorf("session tables: %v", err)
	}
	for _, table := range []string{"public.tenant", "public.app_user", "public.customer_link", "public.link_route"} {
		if _, err := conn.Exec(ctx, "SELECT * FROM "+table); err == nil {
			t.Errorf("mc_chat can read %s", table)
		}
	}
	// And the API role cannot read the WhatsApp keys.
	if _, err := pool.Exec(ctx, `SELECT * FROM wa.whatsmeow_device`); err == nil {
		t.Error("mc_app can read the WhatsApp session")
	}
}
