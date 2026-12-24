package org

import (
	"context"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"criedoseujeito/api/internal/db"
)

// ShopSummary is the movement of one shop in the period: orders, not money received. The system takes no payment of
// orders, so nothing here says what was paid.
type ShopSummary struct {
	ID             string `json:"id"`
	Name           string `json:"name"`
	Orders         int    `json:"orders"`    // received in the period
	Confirmed      int    `json:"confirmed"` // of those, accepted by the shop
	Waiting        int    `json:"waiting"`   // waiting for an answer
	ConfirmedCents int64  `json:"confirmedCents"`
}

// Overview sums the shops a person may see together: the ones they own, and those of companies they answer for or
// manage. A shop of another operator of the same franchise is in neither.
type Overview struct {
	Days           int           `json:"days"`
	Shops          []ShopSummary `json:"shops"`
	Orders         int           `json:"orders"`
	Confirmed      int           `json:"confirmed"`
	Waiting        int           `json:"waiting"`
	ConfirmedCents int64         `json:"confirmedCents"`
}

// Summarize reads the period, of every shop allowed or of one of them.
func Summarize(ctx context.Context, pool *pgxpool.Pool, userID string, days int, only string) (out Overview, err error) {
	if days != 7 && days != 90 {
		days = 30
	}
	out = Overview{Days: days, Shops: []ShopSummary{}}
	err = db.PlatformTx(ctx, pool, func(tx pgx.Tx) error {
		rows, err := tx.Query(ctx, `SELECT t.id::text, trim(t.display_name || ' ' || t.unit_label) FROM tenant t
			WHERE (EXISTS (SELECT 1 FROM membership m WHERE m.tenant_id = t.id AND m.user_id = $1 AND m.role = 'OWNER' AND m.status = 'ACTIVE')
			    OR EXISTS (SELECT 1 FROM company_member k WHERE k.company_id = t.company_id AND k.user_id = $1 AND k.status = 'ACTIVE'))
			  AND ($2 = '' OR t.id::text = $2)
			ORDER BY lower(t.display_name), lower(t.unit_label) LIMIT 100`, userID, only)
		if err != nil {
			return err
		}
		var s ShopSummary
		_, err = pgx.ForEachRow(rows, []any{&s.ID, &s.Name}, func() error { out.Shops = append(out.Shops, s); return nil })
		return err
	})
	if err != nil {
		return out, err
	}
	if only != "" && len(out.Shops) == 0 {
		return out, ErrNotFound
	}
	for i := range out.Shops {
		s := &out.Shops[i]
		// Read inside each shop: its orders stay behind its own isolation.
		if err := db.WithTenant(ctx, pool, s.ID, func(tx pgx.Tx) error {
			return tx.QueryRow(ctx, `SELECT count(*), count(*) FILTER (WHERE status = 'CONFIRMADO'), count(*) FILTER (WHERE status = 'ENVIADO'),
				coalesce(sum(total_cents) FILTER (WHERE status = 'CONFIRMADO'), 0)
				FROM customer_order WHERE created_at > now() - make_interval(days => $1)`, days).
				Scan(&s.Orders, &s.Confirmed, &s.Waiting, &s.ConfirmedCents)
		}); err != nil {
			return out, err
		}
		out.Orders += s.Orders
		out.Confirmed += s.Confirmed
		out.Waiting += s.Waiting
		out.ConfirmedCents += s.ConfirmedCents
	}
	return out, nil
}
