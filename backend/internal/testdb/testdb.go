// Package testdb gives each test a fresh, migrated PostgreSQL database.
package testdb

import (
	"context"
	"crypto/rand"
	"net/url"
	"os"
	"strings"
	"testing"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/db"
)

// DB holds the connection strings of a test database, one per role.
type DB struct{ Admin, Owner, App, Chat string }

// New creates the database and drops it when the test ends. It needs the roles
// of infra/db/init.sh and fails, rather than skips, without a server: a skipped
// isolation test would look like a passing one.
func New(t *testing.T) DB {
	t.Helper()
	return Before(t, "")
}

// Before is a database with the migrations that come before this one ("" for all of them).
func Before(t *testing.T, migration string) DB {
	t.Helper()
	if testing.Short() {
		t.Skip("needs PostgreSQL")
	}
	ctx := context.Background()
	admin := os.Getenv("MC_TEST_ADMIN_DATABASE_URL")
	owner := os.Getenv("MC_MIGRATE_DATABASE_URL")
	app := os.Getenv("MC_DATABASE_URL")
	chat := os.Getenv("MC_CHAT_DATABASE_URL")
	if admin == "" || owner == "" || app == "" || chat == "" {
		t.Fatal("no test database configured: run `make test` (or `go test -short` to leave these out)")
	}
	conn, err := pgx.Connect(ctx, admin)
	if err != nil {
		t.Fatal(err)
	}
	name := "mc_test_" + strings.ToLower(rand.Text()[:12])
	if _, err := conn.Exec(ctx, "CREATE DATABASE "+name+" OWNER mc_owner"); err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() {
		if _, err := conn.Exec(ctx, "DROP DATABASE "+name+" WITH (FORCE)"); err != nil {
			t.Error(err)
		}
		conn.Close(ctx)
	})
	in := func(raw string) string {
		u, err := url.Parse(raw)
		if err != nil {
			t.Fatal("invalid database URL")
		}
		u.Path = "/" + name
		return u.String()
	}
	d := DB{Admin: in(admin), Owner: in(owner), App: in(app), Chat: in(chat)}
	// What infra/db/init.sh does for the real database.
	setup, err := pgx.Connect(ctx, d.Admin)
	if err != nil {
		t.Fatal(err)
	}
	defer setup.Close(ctx)
	if _, err := setup.Exec(ctx, "CREATE SCHEMA wa AUTHORIZATION mc_chat"); err != nil {
		t.Fatal(err)
	}
	if err := db.MigrateBefore(ctx, d.Owner, migration); err != nil {
		t.Fatal(err)
	}
	return d
}
