package sessions_test

import (
	"context"
	"errors"
	"fmt"
	"io"
	"log/slog"
	"strings"
	"testing"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/testdb"
	"criedoseujeito/api/internal/whatsapp"
	"criedoseujeito/api/internal/whatsapp/sessions"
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
	m, err := sessions.New(ctx, d.Chat, pool, nil, slog.New(slog.NewTextHandler(io.Discard, nil)))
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

// A shop can have no connection, one or several; the same number can answer only once.
func TestAShopCanHaveSeveralConnections(t *testing.T) {
	d := testdb.New(t)
	ctx := context.Background()
	pool, err := db.Open(ctx, d.App)
	if err != nil {
		t.Fatal(err)
	}
	defer pool.Close()
	admin, err := pgx.Connect(ctx, d.Admin)
	if err != nil {
		t.Fatal(err)
	}
	defer admin.Close(ctx)
	var shop, other string
	for _, slug := range []string{"loja-um", "loja-dois"} {
		var id string
		if err := admin.QueryRow(ctx, `INSERT INTO tenant (slug, display_name) VALUES ($1, $1) RETURNING id`, slug).Scan(&id); err != nil {
			t.Fatal(err)
		}
		if shop == "" {
			shop = id
		} else {
			other = id
		}
	}
	add := func(tenant, jid, phone, label string) error {
		_, err := pool.Exec(ctx, `INSERT INTO chat_device (tenant_id, jid, phone, label) VALUES ($1, $2, $3, $4)`, tenant, jid, phone, label)
		return err
	}
	for i, phone := range []string{"+5581911110001", "+5581911110002", "+5581911110003"} {
		if err := add(shop, fmt.Sprintf("%d@s.whatsapp.net", i), phone, fmt.Sprintf("Linha %d", i+1)); err != nil {
			t.Fatalf("connection %d of the same shop: %v", i+1, err)
		}
	}
	var n int
	if err := pool.QueryRow(ctx, `SELECT count(*) FROM chat_device WHERE tenant_id = $1`, shop).Scan(&n); err != nil || n != 3 {
		t.Fatalf("three connections expected: %d %v", n, err)
	}
	// The number answers once: not for another shop, and not twice for this one.
	if err := add(other, "9@s.whatsapp.net", "+5581911110001", ""); err == nil {
		t.Error("a number already answering was accepted for another shop")
	}
	if err := add(shop, "8@s.whatsapp.net", "+5581911110002", ""); err == nil {
		t.Error("a number already answering was accepted twice")
	}
	if err := add(shop, "7@s.whatsapp.net", "+5581911110009", strings.Repeat("x", 41)); err == nil {
		t.Error("a name over 40 letters was accepted")
	}
	// A shop with none is fine too.
	if err := pool.QueryRow(ctx, `SELECT count(*) FROM chat_device WHERE tenant_id = $1`, other).Scan(&n); err != nil || n != 0 {
		t.Fatalf("no connection expected: %d %v", n, err)
	}
	m, err := sessions.New(ctx, d.Chat, pool, nil, slog.New(slog.NewTextHandler(io.Discard, nil)))
	if err != nil {
		t.Fatal(err)
	}
	defer m.Close()
	if got := m.List(other); got == nil || len(got) != 0 {
		t.Errorf("a shop without connections lists an empty list, not null: %#v", got)
	}
	if err := m.Logout(ctx, other, "nao-existe"); !errors.Is(err, whatsapp.ErrUnknownConnection) {
		t.Errorf("removing a connection that is not the shop's: %v", err)
	}
	if _, err := m.Rename(ctx, other, "nao-existe", "x"); !errors.Is(err, whatsapp.ErrUnknownConnection) {
		t.Errorf("renaming a connection that is not the shop's: %v", err)
	}
}
