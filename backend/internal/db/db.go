// Package db opens the database, applies migrations and runs the transactions
// that carry the tenant down to PostgreSQL row level security.
package db

import (
	"context"
	"errors"
	"fmt"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

// Open connects the pool used by the API. It refuses a role that could ignore
// row level security, so a wrong connection string stops the process instead
// of silently removing the isolation between shops.
func Open(ctx context.Context, url string) (*pgxpool.Pool, error) {
	pool, err := pgxpool.New(ctx, url)
	if err != nil {
		return nil, fmt.Errorf("open the database: %w", err)
	}
	if err := checkRuntimeRole(ctx, pool); err != nil {
		pool.Close()
		return nil, err
	}
	return pool, nil
}

func checkRuntimeRole(ctx context.Context, pool *pgxpool.Pool) error {
	var unsafe bool
	err := pool.QueryRow(ctx, `
		SELECT EXISTS (
		  SELECT 1 FROM pg_roles r
		  WHERE pg_has_role(current_user, r.oid, 'MEMBER')
		    AND (r.rolsuper OR r.rolbypassrls OR EXISTS (
		      SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
		      WHERE n.nspname = 'public' AND c.relkind IN ('r', 'p') AND c.relowner = r.oid))
		)`).Scan(&unsafe)
	if err != nil {
		return fmt.Errorf("check the database role: %w", err)
	}
	if unsafe {
		return errors.New("the database role can bypass row level security (superuser, BYPASSRLS or table owner); use mc_app")
	}
	return nil
}

// WithTenant runs fn in a transaction scoped to one tenant. The setting is
// local to the transaction, so a pooled connection never keeps it.
//
// tenantID must come from the authenticated session, never from the request.
func WithTenant(ctx context.Context, pool *pgxpool.Pool, tenantID string, fn func(pgx.Tx) error) error {
	if tenantID == "" {
		return errors.New("db: empty tenant")
	}
	return pgx.BeginFunc(ctx, pool, func(tx pgx.Tx) error {
		if _, err := tx.Exec(ctx, `SELECT set_config('app.tenant_id', $1, true)`, tenantID); err != nil {
			return fmt.Errorf("set the tenant: %w", err)
		}
		return fn(tx)
	})
}

// ReadTenant runs fn in a read-only transaction of one tenant, with one view of the data for the whole of it: a
// write by mistake is refused by the database.
func ReadTenant(ctx context.Context, pool *pgxpool.Pool, tenantID string, fn func(pgx.Tx) error) error {
	if tenantID == "" {
		return errors.New("db: empty tenant")
	}
	return pgx.BeginTxFunc(ctx, pool, pgx.TxOptions{IsoLevel: pgx.RepeatableRead, AccessMode: pgx.ReadOnly}, func(tx pgx.Tx) error {
		if err := SetTenant(ctx, tx, tenantID); err != nil {
			return err
		}
		return fn(tx)
	})
}

// SetTenant scopes the rest of a running transaction to one tenant, for what first has to find out which.
func SetTenant(ctx context.Context, tx pgx.Tx, tenantID string) error {
	if _, err := tx.Exec(ctx, `SELECT set_config('app.tenant_id', $1, true)`, tenantID); err != nil {
		return fmt.Errorf("set the tenant: %w", err)
	}
	return nil
}
