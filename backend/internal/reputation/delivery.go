// Package reputation is what customers say: whether the order arrived, what they thought of it and what they
// report. Every function runs inside the shop (db.WithTenant); the shop never writes in a customer's name.
package reputation

import (
	"context"
	"errors"
	"slices"
	"time"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/safety"
)

// Answers of a customer about an order.
const (
	Received    = "RECEIVED"
	Problem     = "PROBLEM"
	NotReceived = "NOT_RECEIVED"
)

// How much an answer is worth.
const (
	ByLink  = "LINK"
	ByEmail = "EMAIL"
	ByPhone = "PHONE"
)

var (
	ErrNotFound = errors.New("reputation: not found")
	// ErrNotYet: the order is not one that can have this now.
	ErrNotYet = errors.New("reputation: not possible for this order now")
	// ErrAnswered: the customer already said what happened.
	ErrAnswered = errors.New("reputation: already answered")
)

// FieldError is something to fix; the message is shown.
type FieldError struct{ Field, Message string }

func (e *FieldError) Error() string { return e.Field + ": " + e.Message }

const thisShop = `nullif(current_setting('app.tenant_id', true), '')::uuid`

// Delivery is what each side said, kept apart.
type Delivery struct {
	DeclaredAt *time.Time `json:"declaredAt"`
	Answer     string     `json:"answer"`
	AnsweredAt *time.Time `json:"answeredAt"`
	Evidence   string     `json:"evidence"`
}

// Declare records the shop saying it delivered a confirmed order. Saying it again changes nothing.
func Declare(ctx context.Context, tx pgx.Tx, orderID, userID string) error {
	var tenantID, status string
	err := tx.QueryRow(ctx, `SELECT tenant_id::text, status FROM customer_order WHERE id = $1::uuid FOR UPDATE`, orderID).Scan(&tenantID, &status)
	if errors.Is(err, pgx.ErrNoRows) {
		return ErrNotFound
	}
	if err != nil {
		return err
	}
	if status != "CONFIRMADO" {
		return ErrNotYet
	}
	if _, err := tx.Exec(ctx, `INSERT INTO order_delivery AS d (tenant_id, order_id, declared_at, declared_by) VALUES ($1, $2, now(), $3)
		ON CONFLICT (tenant_id, order_id) DO UPDATE SET declared_at = now(), declared_by = excluded.declared_by WHERE d.declared_at IS NULL`,
		tenantID, orderID, userID); err != nil {
		return err
	}
	return safety.Emit(ctx, tx, tenantID, orderID, safety.DeliveryDeclared, "panel", nil)
}

// Order is what a customer may answer about.
type Order struct {
	ID, Tenant, Protocol, Status string
	Day                          time.Time
	Delivery                     Delivery
}

// OwnOrder finds an order of the customer's link, by its protocol, holding it against simultaneous answers.
func OwnOrder(ctx context.Context, tx pgx.Tx, linkID, protocol string) (o Order, err error) {
	err = tx.QueryRow(ctx, `SELECT o.id::text, o.tenant_id::text, o.protocol, o.status, o.day::timestamp
		FROM customer_order o WHERE o.link_id = $1 AND o.protocol = $2 FOR UPDATE OF o`, linkID, protocol).
		Scan(&o.ID, &o.Tenant, &o.Protocol, &o.Status, &o.Day)
	if errors.Is(err, pgx.ErrNoRows) {
		return o, ErrNotFound
	}
	if err != nil {
		return o, err
	}
	err = tx.QueryRow(ctx, `SELECT declared_at, answer, answered_at, evidence FROM order_delivery WHERE order_id = $1::uuid`, o.ID).
		Scan(&o.Delivery.DeclaredAt, &o.Delivery.Answer, &o.Delivery.AnsweredAt, &o.Delivery.Evidence)
	if errors.Is(err, pgx.ErrNoRows) {
		err = nil
	}
	return o, err
}

// Answerable says whether the customer can say what happened: a confirmed order the shop said it delivered, or
// whose day passed.
func (o Order) Answerable(now time.Time) bool {
	return o.Status == "CONFIRMADO" && (o.Delivery.DeclaredAt != nil || now.Format("2006-01-02") > o.Day.Format("2006-01-02"))
}

// Answer records what the customer says. A received or problem answer is final; "not yet" may still become
// either. contact is the mark of the confirmed contact, nil for an answer by the link alone; the same answer
// with a contact makes an earlier one by link stronger.
func Answer(ctx context.Context, tx pgx.Tx, o Order, answer, evidence string, contact []byte, comment string, now time.Time) error {
	if !slices.Contains([]string{Received, Problem, NotReceived}, answer) {
		return &FieldError{"answer", "Escolha uma das respostas."}
	}
	if len([]rune(comment)) > 500 {
		return &FieldError{"comment", "Use até 500 letras."}
	}
	if !o.Answerable(now) {
		return ErrNotYet
	}
	was := o.Delivery
	stronger := was.Answer == answer && was.Evidence == ByLink && evidence != ByLink
	switch {
	case was.Answer == answer && !stronger:
		return nil // said twice
	case (was.Answer == Received || was.Answer == Problem) && !stronger:
		return ErrAnswered
	}
	if _, err := tx.Exec(ctx, `INSERT INTO order_delivery AS d (tenant_id, order_id, answer, answered_at, evidence, contact_mac, comment)
		VALUES ($1, $2, $3, now(), $4, $5, $6)
		ON CONFLICT (tenant_id, order_id) DO UPDATE SET answer = excluded.answer, answered_at = now(), evidence = excluded.evidence,
		  contact_mac = excluded.contact_mac, comment = excluded.comment`, o.Tenant, o.ID, answer, evidence, contact, comment); err != nil {
		return err
	}
	return safety.Emit(ctx, tx, o.Tenant, o.ID+":"+answer+":"+evidence, safety.DeliveryAnswered, "customer", map[string]any{"answer": answer, "evidence": evidence})
}
