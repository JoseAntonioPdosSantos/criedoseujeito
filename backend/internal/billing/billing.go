// Package billing holds the platform's billing rules (decision 0028): what a payment
// does to a subscription. The caller runs it with the platform role.
package billing

import (
	"context"
	"errors"
	"time"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/clock"
)

// ErrNoShop means the shop has no subscription.
var ErrNoShop = errors.New("billing: shop not found")

const dateLayout = "2006-01-02"

// RecordPayment adds the months paid from the due date (or from today, if it is past),
// marks the subscription as paid and keeps the payment. It returns the new due date.
func RecordPayment(ctx context.Context, tx pgx.Tx, tenantID string, amountCents int64, months int, note, adminID string) (string, error) {
	var current string
	err := tx.QueryRow(ctx, `SELECT period_end::text FROM subscription WHERE tenant_id = $1::uuid`, tenantID).Scan(&current)
	if errors.Is(err, pgx.ErrNoRows) {
		return "", ErrNoShop
	}
	if err != nil {
		return "", err
	}
	today := clock.Today()
	from := current
	if today > from {
		from = today
	}
	start, err := time.Parse(dateLayout, from)
	if err != nil {
		return "", err
	}
	until := addMonths(start, months).Format(dateLayout)
	if _, err := tx.Exec(ctx, `UPDATE subscription SET state = 'PAGA', updated_at = now(), period_end = $2::date WHERE tenant_id = $1::uuid`,
		tenantID, until); err != nil {
		return "", err
	}
	_, err = tx.Exec(ctx, `INSERT INTO payment (tenant_id, amount_cents, months, note, paid_until, recorded_by)
		VALUES ($1::uuid, $2, $3, $4, $5::date, $6::uuid)`, tenantID, amountCents, months, note, until, adminID)
	return until, err
}

// Source is the subscription list with each shop's billing situation, for a query to join:
// settled (EM_DIA, or TESTE while in trial), late inside the grace days (EM_ATRASO), in
// default (INADIMPLENTE) or cancelled. A free subscription is always settled (decision 0050).
// today is the placeholder that carries clock.Today().
func Source(today string) string {
	return `(SELECT s.tenant_id, s.plan, s.price_cents, s.state, s.period_end, s.grace_days, s.updated_at,
		CASE
		  WHEN s.state = 'CANCELADA' THEN 'CANCELADA'
		  WHEN s.price_cents = 0 THEN 'EM_DIA'
		  WHEN s.period_end >= ` + today + `::date THEN CASE s.state WHEN 'TESTE' THEN 'TESTE' ELSE 'EM_DIA' END
		  WHEN s.period_end + s.grace_days >= ` + today + `::date THEN 'EM_ATRASO'
		  ELSE 'INADIMPLENTE'
		END AS billing
	  FROM subscription s)`
}

// addMonths keeps the day of the month, or takes the last one the month has: a month after 31 January is the end
// of February, never a day of March.
func addMonths(day time.Time, months int) time.Time {
	out := day.AddDate(0, months, 0)
	if out.Day() != day.Day() {
		return out.AddDate(0, 0, -out.Day())
	}
	return out
}
