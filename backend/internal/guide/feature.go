package guide

import (
	"context"
	"os"

	"github.com/jackc/pgx/v5/pgxpool"
)

// Enabled reads MC_FEATURE_GUIDE, off unless "on".
func Enabled() bool { return os.Getenv("MC_FEATURE_GUIDE") == "on" }

// On says whether the guide is on now: the environment, less what was switched off without a restart
// (ferramentas switch guide off). When the switch cannot be read it is off.
func On(ctx context.Context, pool *pgxpool.Pool) (bool, error) {
	if !Enabled() {
		return false, nil
	}
	var off bool
	err := pool.QueryRow(ctx, `SELECT EXISTS (SELECT 1 FROM platform_switch WHERE feature = 'guide' AND off)`).Scan(&off)
	return err == nil && !off, err
}
