package regmonitor

import (
	"context"
	"log/slog"
	"os"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"criedoseujeito/api/internal/db"
)

// Zone is the calendar the daily run goes by.
const Zone = "America/Sao_Paulo"

// Due says whether today, in that calendar, had no run yet.
func Due(ctx context.Context, pool *pgxpool.Pool, now time.Time) (due bool, err error) {
	err = db.PlatformTx(ctx, pool, func(tx pgx.Tx) error {
		return tx.QueryRow(ctx, `SELECT NOT EXISTS (SELECT 1 FROM guide_monitor_run WHERE (at AT TIME ZONE $1)::date = ($2::timestamptz AT TIME ZONE $1)::date)
			AND NOT EXISTS (SELECT 1 FROM platform_switch WHERE feature = 'guide_monitor' AND off)`, Zone, now).Scan(&due)
	})
	return due, err
}

// Daily runs the monitor once a day while it is turned on and a folder of fixtures is given: there is still no
// reader of the network (gate G5). A failure is logged and stays marked for the curation.
func Daily(ctx context.Context, pool *pgxpool.Pool, dir string, log *slog.Logger) {
	if !Enabled() || dir == "" {
		return
	}
	for {
		due, err := Due(ctx, pool, time.Now())
		if err == nil && due {
			_, err = Run(ctx, pool, Fixtures{FS: os.DirFS(dir)}, time.Second)
		}
		if err != nil && ctx.Err() == nil {
			log.Error("regulatory monitor", "error", err)
		}
		select {
		case <-ctx.Done():
			return
		case <-time.After(time.Hour):
		}
	}
}
