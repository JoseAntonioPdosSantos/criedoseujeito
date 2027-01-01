package costing

import (
	"context"
	"time"

	"github.com/jackc/pgx/v5"
)

// Lock serializes the shop's cost book: a change of a price, a sheet or a rule takes it alone, and the record of an
// order's cost takes it shared, so that a record never mixes two versions of the book. It is held until the
// transaction ends.
func Lock(ctx context.Context, tx pgx.Tx, change bool) error {
	fn := "pg_advisory_xact_lock_shared"
	if change {
		fn = "pg_advisory_xact_lock"
	}
	_, err := tx.Exec(ctx, `SELECT `+fn+`(hashtextextended('cost-book:' || coalesce(current_setting('app.tenant_id', true), ''), 0))`)
	return err
}

// UnitCostOf is the unit cost a supply would have with this input, without saving it.
func UnitCostOf(in Input) (int64, error) {
	r, err := check(in, maxToday())
	return r.unitCost, err
}

// maxToday accepts any validity date: a preview only works out the cost.
func maxToday() time.Time { return time.Date(9999, 1, 1, 0, 0, 0, 0, time.UTC) }
