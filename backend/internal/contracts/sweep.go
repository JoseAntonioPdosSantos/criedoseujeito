package contracts

import (
	"context"
	"log/slog"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"criedoseujeito/api/internal/clock"
	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/mailer"
)

// Pending is a shop that has no contract yet.
type Pending struct {
	TenantID, Slug, Plan string
	PriceCents           int
}

// Backfill opens the contract of every shop that has none, keeping its plan and price. With dryRun it only lists
// them. Running it again finds nothing left.
func Backfill(ctx context.Context, pool *pgxpool.Pool, today string, dryRun bool) (list []Pending, err error) {
	err = db.PlatformTx(ctx, pool, func(tx pgx.Tx) error {
		rows, err := tx.Query(ctx, `SELECT t.id::text, t.slug, s.plan, s.price_cents FROM tenant t JOIN subscription s ON s.tenant_id = t.id
			WHERE t.erased_at IS NULL AND NOT EXISTS (SELECT 1 FROM contract c WHERE c.tenant_id = t.id) ORDER BY t.created_at`)
		if err != nil {
			return err
		}
		list, err = pgx.CollectRows(rows, pgx.RowToStructByPos[Pending])
		return err
	})
	if err != nil || dryRun {
		return list, err
	}
	for _, p := range list {
		if err := db.PlatformTx(ctx, pool, func(tx pgx.Tx) error {
			_, err := Sync(ctx, tx, p.TenantID, "MIGRATION", "", today)
			return err
		}); err != nil {
			return list, err
		}
	}
	return list, nil
}

// Sweep brings every contract up to today, each in its own transaction: one that fails does not hold the others.
func Sweep(ctx context.Context, pool *pgxpool.Pool, today string, log *slog.Logger) error {
	if _, err := Backfill(ctx, pool, today, false); err != nil {
		return err
	}
	var shops []string
	if err := db.PlatformTx(ctx, pool, func(tx pgx.Tx) error {
		// An erased shop keeps its history and is charged nothing; one being deleted is left as it is.
		if _, err := tx.Exec(ctx, `UPDATE contract c SET status = 'ENDED', ended_at = now() FROM tenant t
			WHERE t.id = c.tenant_id AND t.erased_at IS NOT NULL AND c.status <> 'ENDED'`); err != nil {
			return err
		}
		rows, err := tx.Query(ctx, `SELECT c.tenant_id::text FROM contract c JOIN tenant t ON t.id = c.tenant_id
			WHERE c.status <> 'ENDED' AND t.erased_at IS NULL AND t.deletion_requested_at IS NULL ORDER BY c.created_at`)
		if err != nil {
			return err
		}
		shops, err = pgx.CollectRows(rows, pgx.RowTo[string])
		return err
	}); err != nil {
		return err
	}
	for _, id := range shops {
		var smaller bool
		var max int
		err := db.PlatformTx(ctx, pool, func(tx pgx.Tx) error {
			c, err := Get(ctx, tx, id, true)
			if err != nil {
				return err
			}
			before := c.Term.Limits.MaxProducts
			if err := Process(ctx, tx, &c, today); err != nil {
				return err
			}
			s, err := ReadSettings(ctx, tx)
			smaller, max = s.DisableExcess && c.Term.Limits.MaxProducts < before, c.Term.Limits.MaxProducts
			return err
		})
		if err == nil && smaller {
			err = DisableExcess(ctx, pool, id, max)
		}
		if err != nil {
			log.Error("contract", "tenant_id", id, "error", err.Error())
		}
	}
	return nil
}

// DisableExcess turns off the products beyond a number, keeping the first ones in the shop's order. Nothing is
// erased: the owner chooses again within the limit.
func DisableExcess(ctx context.Context, pool *pgxpool.Pool, tenantID string, max int) error {
	return db.WithTenant(ctx, pool, tenantID, func(tx pgx.Tx) error {
		// The elements of the array are already in the shop's order.
		_, err := tx.Exec(ctx, `UPDATE catalog c SET revision = revision + 1, updated_at = now(), document = jsonb_set(document, '{productTypes}', (
			SELECT coalesce(jsonb_agg(CASE WHEN x.on_ AND x.nth > $1 THEN jsonb_set(x.item, '{active}', 'false') ELSE x.item END ORDER BY x.pos), '[]')
			FROM (SELECT item, pos, coalesce((item->>'active')::boolean, false) AS on_,
				count(*) FILTER (WHERE coalesce((item->>'active')::boolean, false)) OVER (ORDER BY pos) AS nth
				FROM jsonb_array_elements(c.document->'productTypes') WITH ORDINALITY AS a(item, pos)) x))
			WHERE c.status IN ('DRAFT', 'PUBLISHED') AND jsonb_typeof(c.document->'productTypes') = 'array'
			AND (SELECT count(*) FROM jsonb_array_elements(c.document->'productTypes') e WHERE (e->>'active')::boolean) > $1`, max)
		return err
	})
}

// SendNotices sends by e-mail, once, what is waiting. Without a way to send they stay in the panel.
func SendNotices(ctx context.Context, pool *pgxpool.Pool, mail mailer.Sender) error {
	if mail == nil {
		return nil
	}
	type notice struct{ ID, Body, Email, Shop string }
	var list []notice
	if err := db.PlatformTx(ctx, pool, func(tx pgx.Tx) error {
		rows, err := tx.Query(ctx, `SELECT n.id::text, n.body, u.email::text, t.display_name FROM contract_notice n
			JOIN tenant t ON t.id = n.tenant_id JOIN membership m ON m.tenant_id = n.tenant_id AND m.role = 'OWNER' AND m.status = 'ACTIVE'
			JOIN app_user u ON u.id = m.user_id WHERE n.status <> 'SENT' AND n.attempts < 5 AND t.erased_at IS NULL ORDER BY n.created_at LIMIT 50`)
		if err != nil {
			return err
		}
		list, err = pgx.CollectRows(rows, pgx.RowToStructByPos[notice])
		return err
	}); err != nil {
		return err
	}
	for _, n := range list {
		status := "SENT"
		if err := mail.Send(ctx, n.Email, "Sua assinatura — "+n.Shop, n.Body); err != nil {
			status = "FAILED"
		}
		if err := db.PlatformTx(ctx, pool, func(tx pgx.Tx) error {
			_, err := tx.Exec(ctx, `UPDATE contract_notice SET status = $2, attempts = attempts + 1, sent_at = CASE WHEN $2 = 'SENT' THEN now() END WHERE id = $1::uuid`, n.ID, status)
			return err
		}); err != nil {
			return err
		}
	}
	return nil
}

// Run sweeps and sends every so often until the context ends.
func Run(ctx context.Context, pool *pgxpool.Pool, mail mailer.Sender, log *slog.Logger, every time.Duration) {
	for {
		if err := Sweep(ctx, pool, clock.Today(), log); err != nil {
			log.Error("contracts sweep", "error", err.Error())
		}
		if err := SendNotices(ctx, pool, mail); err != nil {
			log.Error("contract notices", "error", err.Error())
		}
		select {
		case <-ctx.Done():
			return
		case <-time.After(every):
		}
	}
}
