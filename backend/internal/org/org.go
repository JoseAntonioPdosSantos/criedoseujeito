// Package org is what sits above a shop (decision 0043): the companies that operate shops, who is on each team, the
// invitations that change it, how many shops a person may answer for and the franchise networks.
//
// None of it isolates data: the shop (tenant) stays the boundary, and nothing here gives access to the operation of a
// shop except a membership of that shop. Every table of the package is written with the platform's role, after the
// caller of each function is checked inside the same transaction.
package org

import (
	"context"
	"errors"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/safety"
)

var (
	// ErrNotFound is what does not exist or is not the caller's to know about: the two look the same.
	ErrNotFound = errors.New("org: not found")
	// ErrDenied is something the caller sees but may not do.
	ErrDenied = errors.New("org: not allowed")
	// ErrLimit means the person already answers for as many shops as they may.
	ErrLimit = errors.New("org: shop limit reached")
)

// Problem is a request that cannot be done as asked, in words for the person.
type Problem struct{ Field, Message string }

func (p *Problem) Error() string { return "org: " + p.Field + ": " + p.Message }

func problem(field, message string) error { return &Problem{field, message} }

// Actor is who asks, and the request that asked: both go to the audit.
type Actor struct {
	UserID, Email, RequestID string
}

// The roles of a company.
const (
	CompanyOwner   = "OWNER"
	CompanyManager = "MANAGER"
)

// audit writes an action on the organization in the platform's append-only trail. tx has the platform's role.
func audit(ctx context.Context, tx pgx.Tx, a Actor, tenantID, action, object, reason string, detail map[string]any) error {
	return safety.Record(ctx, tx, a.UserID, tenantID, action, object, reason, a.RequestID, detail)
}

// inShop points the transaction at one shop, for the tables only the shop's own context reads. The setting ends with
// the transaction.
func inShop(ctx context.Context, tx pgx.Tx, tenantID string) error {
	_, err := tx.Exec(ctx, `SELECT set_config('app.tenant_id', $1, true)`, tenantID)
	return err
}

func companyRole(ctx context.Context, tx pgx.Tx, userID, companyID string) (string, error) {
	var role string
	err := tx.QueryRow(ctx, `SELECT role FROM company_member WHERE user_id = $1 AND company_id::text = $2 AND status = 'ACTIVE'`,
		userID, companyID).Scan(&role)
	if errors.Is(err, pgx.ErrNoRows) {
		return "", ErrNotFound
	}
	return role, err
}

// owns says whether the person answers for the shop.
func owns(ctx context.Context, tx pgx.Tx, userID, tenantID string) (bool, error) {
	var ok bool
	err := tx.QueryRow(ctx, `SELECT EXISTS (SELECT 1 FROM membership WHERE user_id = $1 AND tenant_id::text = $2 AND role = 'OWNER' AND status = 'ACTIVE')`,
		userID, tenantID).Scan(&ok)
	return ok, err
}

// openStatus is a shop one can work on.
const openStatus = `t.status NOT IN ('REJEITADA', 'ENCERRADA', 'SUSPENSA')`
