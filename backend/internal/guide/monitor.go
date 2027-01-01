package guide

import (
	"context"
	"time"

	"github.com/jackc/pgx/v5"
)

// The queue of the regulatory monitor, as the curation sees it. Looking at an item changes no content: a curator
// who finds a change writes a draft, which goes through review like any other.

type MonitorItem struct {
	ID         string    `json:"id"`
	URL        string    `json:"url"`
	Title      string    `json:"title"`
	Version    int       `json:"version"`
	ObservedAt time.Time `json:"observedAt"`
	Status     string    `json:"status"`
	Note       string    `json:"note"`
}

// Monitor is the queue and whether the last run failed.
type Monitor struct {
	Items   []MonitorItem `json:"items"`
	Failing bool          `json:"failing"`
}

func ReadMonitor(ctx context.Context, tx pgx.Tx) (out Monitor, err error) {
	rows, err := tx.Query(ctx, `SELECT id::text, url, title, version, observed_at, status, note FROM guide_monitor_item
		ORDER BY (status = 'NEW') DESC, observed_at DESC LIMIT 200`)
	if err != nil {
		return out, err
	}
	if out.Items, err = pgx.CollectRows(rows, pgx.RowToStructByPos[MonitorItem]); err != nil {
		return out, err
	}
	err = tx.QueryRow(ctx, `SELECT coalesce((SELECT NOT ok FROM guide_monitor_run ORDER BY id DESC LIMIT 1), false)`).Scan(&out.Failing)
	return out, err
}

// ReviewMonitorItem records that a person looked at an item.
func (a Actor) ReviewMonitorItem(ctx context.Context, tx pgx.Tx, id, status, note string) error {
	if !a.Has(Roles...) {
		return ErrForbidden
	}
	if status != "REVIEWED" && status != "DISMISSED" {
		return bad("status", "Escolha uma opção.")
	}
	note, err := plain("note", note, 300)
	if err != nil {
		return err
	}
	tag, err := tx.Exec(ctx, `UPDATE guide_monitor_item SET status = $2, note = $3, reviewed_by = $4, reviewed_at = now() WHERE id::text = $1`,
		id, status, note, a.ID)
	if err != nil {
		return err
	}
	if tag.RowsAffected() == 0 {
		return ErrNotFound
	}
	return a.audit(ctx, tx, "GUIDE_MONITOR", id, map[string]any{"status": status})
}
