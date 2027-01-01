package costing

import (
	"context"

	"github.com/jackc/pgx/v5"
)

// All is every sheet of the shop, lines and cost included, read once: for who has to follow compositions (decision
// 0073). It only reads.
func All(ctx context.Context, tx pgx.Tx) ([]Sheet, error) {
	l, err := load(ctx, tx)
	if err != nil {
		return nil, err
	}
	return l.sheets, nil
}
