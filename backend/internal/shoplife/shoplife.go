// Package shoplife is what the owner does with the shop as a whole: freeze it, take it off the air and delete it
// (decision 0047). Every function runs in the transaction of the shop.
package shoplife

import (
	"context"
	"errors"
	"time"

	"github.com/jackc/pgx/v5"
)

// Grace is how long a deletion may still be given up.
const Grace = 30 * 24 * time.Hour

// Visible is the condition, over a tenant row called t, for the public to reach the shop.
const Visible = `t.published AND NOT t.blocked AND t.deactivated_at IS NULL AND t.deletion_offline_at IS NULL`

const thisTenant = `nullif(current_setting('app.tenant_id', true), '')::uuid`

// The states a shop may be in, from the point of view of its owner.
const (
	Active     = "ACTIVE"
	Frozen     = "FROZEN"             // seen by the public, takes no new order
	Off        = "DEACTIVATED"        // not seen by the public
	Waiting    = "DELETION_PENDING"   // to be deleted, frozen until the open orders are settled
	Scheduled  = "DELETION_SCHEDULED" // to be deleted on EraseOn, already off the air
	Accepting  = `t.frozen_at IS NULL AND t.deactivated_at IS NULL AND t.deletion_requested_at IS NULL`
	NotTaking  = "Esta loja não está recebendo encomendas no momento."
	erasedName = "Loja removida"
)

var (
	// ErrNotTaking refuses a new order or link of a shop that is frozen, off or being deleted.
	ErrNotTaking = errors.New("shoplife: the shop takes no orders now")
	ErrBlocked   = errors.New("shoplife: a shop taken down by the platform cannot be deleted")
	ErrDeleting  = errors.New("shoplife: give up the deletion first")
	ErrGone      = errors.New("shoplife: the shop was already erased")
)

// State is where the shop stands.
type State struct {
	Name                string     `json:"name"`
	Mode                string     `json:"mode"`
	Since               *time.Time `json:"since,omitempty"`
	DeletionRequestedAt *time.Time `json:"deletionRequestedAt,omitempty"`
	// EraseOn is the first day the shop may be erased; open orders push it further.
	EraseOn       *time.Time `json:"eraseOn,omitempty"`
	PendingOrders int        `json:"pendingOrders"`
	Blocked       bool       `json:"blocked,omitempty"`

	offline *time.Time
	erased  bool
}

// pending counts what the shop still owes its customers: a request waiting for an answer, or an accepted order whose
// day has not passed and that was not declared delivered.
func pending(ctx context.Context, tx pgx.Tx, now time.Time) (n int, err error) {
	err = tx.QueryRow(ctx, `
		SELECT count(*) FROM customer_order o JOIN tenant t ON t.id = o.tenant_id
		WHERE o.tenant_id = `+thisTenant+` AND (o.status = 'ENVIADO' AND o.hold_expires_at > $1
		   OR o.status = 'CONFIRMADO' AND o.day >= ($1::timestamptz AT TIME ZONE t.timezone)::date
		      AND NOT EXISTS (SELECT 1 FROM order_delivery d WHERE d.tenant_id = o.tenant_id AND d.order_id = o.id AND d.declared_at IS NOT NULL))`, now).Scan(&n)
	return n, err
}

// read locks the shop, so that giving up and erasing never cross.
func read(ctx context.Context, tx pgx.Tx, now time.Time) (s State, err error) {
	var frozen, off *time.Time
	if err = tx.QueryRow(ctx, `SELECT display_name, blocked, frozen_at, deactivated_at, deletion_requested_at, deletion_offline_at, erased_at IS NOT NULL
		FROM tenant WHERE id = `+thisTenant+` FOR NO KEY UPDATE`).
		Scan(&s.Name, &s.Blocked, &frozen, &off, &s.DeletionRequestedAt, &s.offline, &s.erased); err != nil {
		return s, err
	}
	if s.PendingOrders, err = pending(ctx, tx, now); err != nil {
		return s, err
	}
	switch {
	case s.DeletionRequestedAt != nil:
		on := s.DeletionRequestedAt.Add(Grace)
		s.Mode, s.Since, s.EraseOn = Scheduled, s.DeletionRequestedAt, &on
		if s.offline == nil {
			s.Mode = Waiting
		}
	case off != nil:
		s.Mode, s.Since = Off, off
	case frozen != nil:
		s.Mode, s.Since = Frozen, frozen
	default:
		s.Mode = Active
	}
	return s, nil
}

// Read is the state of the shop, taking it off the air first when a deletion has nothing left to wait for.
func Read(ctx context.Context, tx pgx.Tx, now time.Time) (State, error) {
	s, err := read(ctx, tx, now)
	if err != nil || s.Mode != Waiting || s.PendingOrders > 0 {
		return s, err
	}
	if err := set(ctx, tx, `deletion_offline_at = $1`, now); err != nil {
		return s, err
	}
	s.Mode, s.offline = Scheduled, &now
	return s, nil
}

func set(ctx context.Context, tx pgx.Tx, assignments string, args ...any) error {
	_, err := tx.Exec(ctx, `UPDATE tenant SET `+assignments+` WHERE id = `+thisTenant, args...)
	return err
}

// The actions of the owner.
const (
	Freeze  = "freeze"
	TurnOff = "deactivate"
	Resume  = "resume"
	Delete  = "delete"
	Keep    = "cancel-delete"
)

// Act applies an action of the owner and answers with the new state. Whoever calls it has checked who is asking.
func Act(ctx context.Context, tx pgx.Tx, action string, now time.Time) (State, error) {
	s, err := read(ctx, tx, now)
	switch {
	case err != nil:
		return s, err
	case s.erased:
		return s, ErrGone
	case s.DeletionRequestedAt != nil && action != Delete && action != Keep:
		return s, ErrDeleting
	}
	switch action {
	case Freeze:
		err = set(ctx, tx, `frozen_at = $1, deactivated_at = NULL`, now)
	case TurnOff:
		err = set(ctx, tx, `deactivated_at = $1, frozen_at = NULL`, now)
	case Resume:
		err = set(ctx, tx, `frozen_at = NULL, deactivated_at = NULL`)
	case Delete:
		if s.Blocked {
			return s, ErrBlocked
		}
		err = set(ctx, tx, `deletion_requested_at = coalesce(deletion_requested_at, $1)`, now)
	case Keep:
		err = set(ctx, tx, `deletion_requested_at = NULL, deletion_offline_at = NULL`)
	default:
		return s, errors.New("shoplife: unknown action")
	}
	if err != nil {
		return s, err
	}
	return Read(ctx, tx, now)
}

// Taking refuses with ErrNotTaking when the shop takes no new order.
func Taking(ctx context.Context, tx pgx.Tx) error {
	var yes bool
	if err := tx.QueryRow(ctx, `SELECT `+Accepting+` FROM tenant t WHERE t.id = `+thisTenant).Scan(&yes); err != nil {
		return err
	}
	if !yes {
		return ErrNotTaking
	}
	return nil
}
