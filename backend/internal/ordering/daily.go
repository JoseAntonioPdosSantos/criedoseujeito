package ordering

import (
	"context"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/db"
)

// trackDaily adds to the platform's total of the day the order was made: a new order
// (orders = 1) or a confirmation (confirmed = 1) or a cancelled confirmation (confirmed = -1).
// Only totals are kept, never the order. The total is the platform's, so the step runs
// with the platform role (the shop's own role cannot write it).
func trackDaily(ctx context.Context, tx pgx.Tx, orderID string, orders, confirmed int) error {
	if orders == 0 && confirmed == 0 {
		return nil
	}
	var tenantID, day string
	var total int64
	if err := tx.QueryRow(ctx, `SELECT tenant_id::text, (created_at AT TIME ZONE 'America/Sao_Paulo')::date::text, total_cents FROM customer_order WHERE id = $1::uuid`,
		orderID).Scan(&tenantID, &day, &total); err != nil {
		return err
	}
	return db.AsPlatform(ctx, tx, func() error {
		_, err := tx.Exec(ctx, `
			INSERT INTO shop_daily AS t (tenant_id, day, orders, confirmed, confirmed_cents)
			VALUES ($1::uuid, $2::date, $3::int, $4::int, $4::int * $5::bigint)
			ON CONFLICT (tenant_id, day) DO UPDATE SET
			  orders = t.orders + EXCLUDED.orders,
			  confirmed = t.confirmed + EXCLUDED.confirmed,
			  confirmed_cents = t.confirmed_cents + EXCLUDED.confirmed_cents`, tenantID, day, orders, confirmed, total)
		return err
	})
}
