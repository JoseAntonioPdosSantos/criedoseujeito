package db

import (
	"context"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

// The platform's own writes (opening shops, billing, plans, product models, defaults)
// run with the privileges of the role mc_platform, which has no login: the API role
// assumes it only inside these functions. A shop's request never has those rights.

const platformRole = "mc_platform"

// PlatformTx runs fn in a transaction with the platform role.
func PlatformTx(ctx context.Context, pool *pgxpool.Pool, fn func(pgx.Tx) error) error {
	return pgx.BeginFunc(ctx, pool, func(tx pgx.Tx) error {
		if _, err := tx.Exec(ctx, `SET LOCAL ROLE `+platformRole); err != nil {
			return err
		}
		return fn(tx)
	})
}

// AsPlatform takes the platform role for a step inside a transaction that already
// runs, and gives it back after (for example, the daily sales total of an order).
func AsPlatform(ctx context.Context, tx pgx.Tx, fn func() error) error {
	if _, err := tx.Exec(ctx, `SET LOCAL ROLE `+platformRole); err != nil {
		return err
	}
	if err := fn(); err != nil {
		return err
	}
	_, err := tx.Exec(ctx, `RESET ROLE`)
	return err
}
