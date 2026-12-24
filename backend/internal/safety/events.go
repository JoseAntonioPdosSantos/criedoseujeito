// Package safety is the platform's trust and safety domain: what happened, what it weighs (package trust), who
// may appear to the public and what a person of the platform's staff has to look at.
package safety

import (
	"context"
	"encoding/json"
	"log/slog"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"criedoseujeito/api/internal/db"
)

// Types of event. The payload never carries personal data.
const (
	ShopSignedUp      = "shop.signed_up"
	PublicationAsked  = "publication.requested"
	CompanyChecked    = "company.checked"
	ContactChanged    = "contact.changed"
	CatalogPublished  = "catalog.published"
	OrderCreated      = "order.created"
	OrderDecided      = "order.decided"
	DeliveryDeclared  = "delivery.declared"
	DeliveryAnswered  = "delivery.answered"
	ReviewSent        = "review.sent"
	ReviewModerated   = "review.moderated"
	ComplaintSent     = "complaint.sent"
	ReassessRequested = "reassess.requested"
)

// Emit records an event inside the transaction of what happened, once per key, so that either both exist or
// neither. A shop's role cannot read or write events: this step runs as the platform.
func Emit(ctx context.Context, tx pgx.Tx, tenantID, key, kind, origin string, payload map[string]any) error {
	if payload == nil {
		payload = map[string]any{}
	}
	raw, err := json.Marshal(payload)
	if err != nil {
		return err
	}
	return db.AsPlatform(ctx, tx, func() error {
		_, err := tx.Exec(ctx, `INSERT INTO trust_event (key, tenant_id, type, origin, payload) VALUES ($1, $2, $3, $4, $5)
			ON CONFLICT (key) DO NOTHING`, tenantID+":"+kind+":"+key, tenantID, kind, origin, raw)
		return err
	})
}

// MaxAttempts after which an event is put aside for a person to look at.
const MaxAttempts = 5

// Process assesses again the shops with events waiting and marks those events done. A shop that fails keeps its
// events for later tries, and does not hold back the others.
func Process(ctx context.Context, pool *pgxpool.Pool, shops int) (done int, err error) {
	type pending struct {
		tenant string
		last   int64
	}
	var list []pending
	err = db.PlatformTx(ctx, pool, func(tx pgx.Tx) error {
		rows, err := tx.Query(ctx, `SELECT tenant_id::text, max(id) FROM trust_event WHERE processed_at IS NULL AND NOT dead
			GROUP BY tenant_id ORDER BY min(id) LIMIT $1`, shops)
		if err != nil {
			return err
		}
		var p pending
		_, err = pgx.ForEachRow(rows, []any{&p.tenant, &p.last}, func() error { list = append(list, p); return nil })
		return err
	})
	if err != nil {
		return 0, err
	}
	for _, p := range list {
		_, failed := Assess(ctx, pool, p.tenant)
		err := db.PlatformTx(ctx, pool, func(tx pgx.Tx) error {
			query := `UPDATE trust_event SET processed_at = now() WHERE tenant_id = $1 AND id <= $2 AND processed_at IS NULL`
			if failed != nil {
				query = `UPDATE trust_event SET attempts = attempts + 1, dead = attempts + 1 >= 5
					WHERE tenant_id = $1 AND id <= $2 AND processed_at IS NULL`
			}
			_, err := tx.Exec(ctx, query, p.tenant, p.last)
			return err
		})
		if err != nil {
			return done, err
		}
		if failed != nil {
			slog.Default().Warn("shop not assessed", "tenant", p.tenant, "error", failed)
			continue
		}
		done++
	}
	return done, nil
}

// How long what is kept for safety lives.
const (
	KeepEvents    = 180 * 24 * time.Hour
	KeepSnapshots = 365 * 24 * time.Hour
)

// Run is the work of the worker: the events every little while; once a day, the company consultations that grew
// old and the clean up.
func Run(ctx context.Context, pool *pgxpool.Pool, companies *Companies, log *slog.Logger, every time.Duration) {
	tick := time.NewTicker(every)
	defer tick.Stop()
	var daily time.Time
	for {
		if _, err := Process(ctx, pool, 100); err != nil && ctx.Err() == nil {
			log.Warn("trust events", "error", err)
		}
		if time.Since(daily) >= 24*time.Hour {
			daily = time.Now()
			if err := Purge(ctx, pool, daily); err != nil && ctx.Err() == nil {
				log.Warn("trust clean up", "error", err)
			}
			if companies != nil {
				if err := companies.Recheck(ctx, 200); err != nil && ctx.Err() == nil {
					log.Warn("company recheck", "error", err)
				}
			}
		}
		select {
		case <-ctx.Done():
			return
		case <-tick.C:
		}
	}
}

// Purge drops what passed its time. The audit is never touched.
func Purge(ctx context.Context, pool *pgxpool.Pool, now time.Time) error {
	return db.PlatformTx(ctx, pool, func(tx pgx.Tx) error {
		if _, err := tx.Exec(ctx, `DELETE FROM trust_event WHERE processed_at IS NOT NULL AND created_at < $1`, now.Add(-KeepEvents)); err != nil {
			return err
		}
		// The last assessment of each shop stays.
		_, err := tx.Exec(ctx, `DELETE FROM trust_snapshot s WHERE at < $1 AND EXISTS
			(SELECT 1 FROM trust_snapshot n WHERE n.tenant_id = s.tenant_id AND n.id > s.id)`, now.Add(-KeepSnapshots))
		return err
	})
}

// timeNow is the clock of the assessments.
var timeNow = time.Now
