// Package shoplife is what the owner does with the shop as a whole: freeze it, take it off the air and delete it
// (decision 0047). Every function runs in the transaction of the shop.
package shoplife

import (
	"context"
	"errors"
	"time"

	"github.com/jackc/pgx/v5"
)

// Policy are the terms of a deletion, set by the platform.
type Policy struct {
	// GraceDays is how long a deletion may be given up when nothing holds it.
	GraceDays int `json:"graceDays"`
	// PendingDays is how long a deletion waits for the open orders before it happens anyway.
	PendingDays int `json:"pendingDays"`
	// AllowForce lets the owner delete with orders still open, at their own risk.
	AllowForce bool `json:"allowForce"`
}

// Querier is a pool or a transaction.
type Querier interface {
	QueryRow(context.Context, string, ...any) pgx.Row
}

// ReadPolicy is the current terms.
func ReadPolicy(ctx context.Context, q Querier) (p Policy, err error) {
	err = q.QueryRow(ctx, `SELECT grace_days, pending_days, allow_force FROM shop_deletion_policy`).Scan(&p.GraceDays, &p.PendingDays, &p.AllowForce)
	return p, err
}

// SavePolicy changes the terms of the deletions asked from now on. It runs with the platform's role.
func SavePolicy(ctx context.Context, tx pgx.Tx, p Policy) error {
	_, err := tx.Exec(ctx, `UPDATE shop_deletion_policy SET grace_days = $1, pending_days = $2, allow_force = $3, updated_at = now()`,
		p.GraceDays, p.PendingDays, p.AllowForce)
	return err
}

// How a deletion was asked.
const (
	grace = "GRACE" // nothing was open: after the grace period
	wait  = "WAIT"  // as soon as nothing is open, or at the limit
	force = "FORCE" // with orders open, at the owner's risk: after the grace period
)

// The choices of the owner when orders are open.
const (
	ChooseWait  = "wait"
	ChooseForce = "force"
)

// Visible is the condition, over a tenant row called t, for the public to reach the shop.
const Visible = `t.published AND NOT t.blocked AND t.deactivated_at IS NULL AND t.deletion_offline_at IS NULL`

const thisTenant = `nullif(current_setting('app.tenant_id', true), '')::uuid`

// The states a shop may be in, from the point of view of its owner.
const (
	Active     = "ACTIVE"
	Frozen     = "FROZEN"             // seen by the public, takes no new order
	Off        = "DEACTIVATED"        // not seen by the public
	Waiting    = "DELETION_PENDING"   // to be deleted when the open orders are settled, at the latest on EraseOn; frozen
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
	ErrChoose    = errors.New("shoplife: orders are open: choose to wait for them or to delete anyway")
	ErrForceOff  = errors.New("shoplife: deleting with open orders is not allowed")
	// ErrByPlatform refuses the owner anything over a shop the platform is removing.
	ErrByPlatform = errors.New("shoplife: the platform is removing this shop")
	ErrNotAsked   = errors.New("shoplife: the platform asked no removal of this shop")
)

// State is where the shop stands.
type State struct {
	Name                string     `json:"name"`
	Mode                string     `json:"mode"`
	Since               *time.Time `json:"since,omitempty"`
	DeletionRequestedAt *time.Time `json:"deletionRequestedAt,omitempty"`
	// EraseOn is when it happens; while orders are waited for, the latest it happens.
	EraseOn       *time.Time `json:"eraseOn,omitempty"`
	PendingOrders int        `json:"pendingOrders"`
	Blocked       bool       `json:"blocked,omitempty"`
	// ByPlatform: the platform asked for the deletion (decision 0049).
	ByPlatform bool   `json:"byPlatform,omitempty"`
	Policy     Policy `json:"policy"`

	erased bool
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
	var frozen, off, due *time.Time
	var mode string
	if err = tx.QueryRow(ctx, `SELECT display_name, blocked, frozen_at, deactivated_at, deletion_requested_at, coalesce(deletion_mode, ''), deletion_due_at, erased_at IS NOT NULL, deletion_by_platform
		FROM tenant WHERE id = `+thisTenant+` FOR NO KEY UPDATE`).
		Scan(&s.Name, &s.Blocked, &frozen, &off, &s.DeletionRequestedAt, &mode, &due, &s.erased, &s.ByPlatform); err != nil {
		return s, err
	}
	if s.PendingOrders, err = pending(ctx, tx, now); err != nil {
		return s, err
	}
	if s.Policy, err = ReadPolicy(ctx, tx); err != nil {
		return s, err
	}
	switch {
	case s.DeletionRequestedAt != nil:
		s.Mode, s.Since, s.EraseOn = Scheduled, s.DeletionRequestedAt, due
		if mode == wait {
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

// Read is the state of the shop.
func Read(ctx context.Context, tx pgx.Tx, now time.Time) (State, error) { return read(ctx, tx, now) }

// due says whether the deletion happens now.
func (s State) due(now time.Time) bool {
	if s.erased || s.Blocked && !s.ByPlatform || s.EraseOn == nil {
		return false
	}
	return !now.Before(*s.EraseOn) || s.Mode == Waiting && s.PendingOrders == 0
}

// ask records a deletion. While the orders are waited for, it may still be turned into a forced one.
func ask(ctx context.Context, tx pgx.Tx, s State, choice string, now time.Time) error {
	later := func(days int) time.Time { return now.Add(time.Duration(days) * 24 * time.Hour) }
	switch {
	case s.Blocked:
		return ErrBlocked
	case s.DeletionRequestedAt != nil && (s.Mode != Waiting || choice != ChooseForce):
		return nil // already asked
	}
	mode, due := grace, later(s.Policy.GraceDays)
	var offline *time.Time = &now
	switch {
	case s.PendingOrders == 0 && s.DeletionRequestedAt == nil:
	case choice == ChooseForce:
		if !s.Policy.AllowForce {
			return ErrForceOff
		}
		mode = force
	case choice == ChooseWait:
		mode, due, offline = wait, later(s.Policy.PendingDays), nil // frozen, still seen by who waits for an order
	default:
		return ErrChoose
	}
	return set(ctx, tx, `deletion_requested_at = coalesce(deletion_requested_at, $1), deletion_mode = $2, deletion_due_at = $3, deletion_offline_at = $4`,
		now, mode, due, offline)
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

// Act applies an action of the owner and answers with the new state. Whoever calls it has checked who is asking;
// choice only counts for Delete.
func Act(ctx context.Context, tx pgx.Tx, action, choice string, now time.Time) (State, error) {
	s, err := read(ctx, tx, now)
	switch {
	case err != nil:
		return s, err
	case s.erased:
		return s, ErrGone
	case s.ByPlatform:
		return s, ErrByPlatform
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
		err = ask(ctx, tx, s, choice, now)
	case Keep:
		err = set(ctx, tx, `deletion_requested_at = NULL, deletion_offline_at = NULL, deletion_mode = NULL, deletion_due_at = NULL`)
	default:
		return s, errors.New("shoplife: unknown action")
	}
	if err != nil {
		return s, err
	}
	return Read(ctx, tx, now)
}

// Remove is the platform deleting a shop (decision 0049): it goes off the air now and is erased after the grace
// period, or at the next sweep when immediately. It takes the place of whatever the owner had asked, and holds for a
// shop taken down too. Whoever calls it has checked who is asking.
func Remove(ctx context.Context, tx pgx.Tx, immediately bool, now time.Time) (State, error) {
	s, err := read(ctx, tx, now)
	switch {
	case err != nil:
		return s, err
	case s.erased:
		return s, ErrGone
	}
	due := now
	if !immediately {
		due = now.Add(time.Duration(s.Policy.GraceDays) * 24 * time.Hour)
	}
	if err := set(ctx, tx, `deletion_requested_at = coalesce(deletion_requested_at, $1), deletion_mode = $2, deletion_due_at = $3, deletion_offline_at = coalesce(deletion_offline_at, $1), deletion_by_platform = true`,
		now, force, due); err != nil {
		return s, err
	}
	return Read(ctx, tx, now)
}

// GiveUp cancels a removal the platform asked for; the shop goes back to how it was before any deletion.
func GiveUp(ctx context.Context, tx pgx.Tx, now time.Time) (State, error) {
	s, err := read(ctx, tx, now)
	switch {
	case err != nil:
		return s, err
	case s.erased:
		return s, ErrGone
	case !s.ByPlatform:
		return s, ErrNotAsked
	}
	if err := set(ctx, tx, `deletion_requested_at = NULL, deletion_offline_at = NULL, deletion_mode = NULL, deletion_due_at = NULL, deletion_by_platform = false`); err != nil {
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
