// Package retention keeps personal data only as long as it is needed and
// erases it when a person asks. Erasing means emptying the personal fields
// and deleting the pictures; the order itself stays as history, with the
// cake, the price and the dates, and nothing that says who ordered.
package retention

import (
	"context"
	"errors"
	"log/slog"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"criedoseujeito/api/internal/account"
	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/photos"
	"criedoseujeito/api/internal/scheduling"
)

// How long personal data is kept. They are choices of the product, to be
// confirmed with the shop (see docs/decisions/0008).
const (
	KeepConfirmed = 90 * 24 * time.Hour  // after the day of a confirmed order
	KeepClosed    = 30 * 24 * time.Hour  // after a refused, cancelled or expired order
	KeepIdleLink  = 180 * 24 * time.Hour // after a link expired with nothing left to erase
	KeepChat      = 30 * 24 * time.Hour  // where a conversation stood
	orphanAge     = 24 * time.Hour       // a file with no row is deleted after this
)

var (
	ErrNotFound   = errors.New("retention: no such customer")
	ErrInProgress = errors.New("retention: the customer still has an order in progress")
)

// Gone names a picture whose file is to be deleted after the transaction
// is saved: a file is never deleted for a change that was rolled back.
type Gone struct{ Tenant, ID string }

// Report counts what was erased.
type Report struct {
	Orders   int `json:"orders"`
	Photos   int `json:"photos"`
	Links    int `json:"links"`
	Contacts int `json:"contacts"`
}

func (r Report) any() bool { return r != Report{} }

// eraseOrders empties the personal data of orders and deletes their pictures.
func eraseOrders(ctx context.Context, tx pgx.Tx, ids []string, now time.Time) (n int, gone []Gone, err error) {
	if len(ids) == 0 {
		return 0, nil, nil
	}
	tag, err := tx.Exec(ctx, `
		UPDATE order_pii SET contact_name = '', phone = '', address = '', cake_message = '', notes = '', erased_at = $2
		WHERE order_id::text = ANY($1) AND erased_at IS NULL`, ids, now)
	if err != nil {
		return 0, nil, err
	}
	// What was written when answering about the delivery goes with the rest.
	if _, err = tx.Exec(ctx, `UPDATE order_delivery SET comment = '' WHERE order_id::text = ANY($1)`, ids); err != nil {
		return 0, nil, err
	}
	// An erased order no longer says for whom the present was.
	if _, err = tx.Exec(ctx, `UPDATE order_gift SET grant_id = NULL WHERE order_id::text = ANY($1)`, ids); err != nil {
		return 0, nil, err
	}
	if gone, err = deletePhotos(ctx, tx, `order_id::text = ANY($1)`, ids); err != nil {
		return 0, nil, err
	}
	return int(tag.RowsAffected()), gone, nil
}

func deletePhotos(ctx context.Context, tx pgx.Tx, where string, arg any) ([]Gone, error) {
	rows, err := tx.Query(ctx, `DELETE FROM order_photo WHERE `+where+` RETURNING tenant_id::text, id::text`, arg)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	var gone []Gone
	for rows.Next() {
		var g Gone
		if err := rows.Scan(&g.Tenant, &g.ID); err != nil {
			return nil, err
		}
		gone = append(gone, g)
	}
	return gone, rows.Err()
}

// eraseLink removes who the person is from the link and from the shop's
// conversation state. Orders already erased or not are handled by the caller.
func eraseLink(ctx context.Context, tx pgx.Tx, linkID, phone string, now time.Time) error {
	for _, table := range []string{"link_route", "customer_session"} {
		if _, err := tx.Exec(ctx, `DELETE FROM `+table+` WHERE tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid AND link_id::text = $1`, linkID); err != nil {
			return err
		}
	}
	for _, table := range []string{"chat_contact", "chat_flow_contact"} {
		if _, err := tx.Exec(ctx, `DELETE FROM `+table+` WHERE phone = $1`, phone); err != nil {
			return err
		}
	}
	if _, err := tx.Exec(ctx, `DELETE FROM phone_code WHERE phone = $1`, phone); err != nil {
		return err
	}
	// Their reviews stay as what was said about the shop, without the name they chose.
	if _, err := tx.Exec(ctx, `UPDATE review SET display_name = 'Cliente' WHERE order_id IN (SELECT id FROM customer_order WHERE link_id::text = $1)`, linkID); err != nil {
		return err
	}
	// The shop no longer appears in the person's account.
	if err := account.Detach(ctx, tx, linkID); err != nil {
		return err
	}
	_, err := tx.Exec(ctx, `
		UPDATE customer_link SET phone = 'apagado:' || id::text, name = '', token_enc = '\x', erased_at = $2,
		  revoked_at = coalesce(revoked_at, $2)
		WHERE id::text = $1`, linkID, now)
	return err
}

// EraseCustomer erases everything personal about the person of a link, when
// they ask. It refuses while an order of theirs is still being served.
func EraseCustomer(ctx context.Context, tx pgx.Tx, linkID string, now time.Time) (Report, []Gone, error) {
	var r Report
	var phone string
	var erased *time.Time
	err := tx.QueryRow(ctx, `SELECT phone, erased_at FROM customer_link WHERE id::text = $1 FOR UPDATE`, linkID).Scan(&phone, &erased)
	if errors.Is(err, pgx.ErrNoRows) {
		return r, nil, ErrNotFound
	}
	if err != nil {
		return r, nil, err
	}
	if erased != nil {
		return r, nil, nil // nothing left to erase
	}
	zone, err := scheduling.ZoneOf(ctx, tx)
	if err != nil {
		return r, nil, err
	}
	// The day of an order is in the shop's calendar, so "today" is the shop's (decision 0039).
	today := now.In(zone).Format(scheduling.DateLayout)
	var open int
	if err := tx.QueryRow(ctx, `
		SELECT count(*) FROM customer_order WHERE link_id::text = $1 AND
		  ((status = 'ENVIADO' AND hold_expires_at > $2) OR (status = 'CONFIRMADO' AND day >= $3::date))`,
		linkID, now, today).Scan(&open); err != nil {
		return r, nil, err
	}
	if open > 0 {
		return r, nil, ErrInProgress
	}
	rows, err := tx.Query(ctx, `SELECT id::text FROM customer_order WHERE link_id::text = $1`, linkID)
	if err != nil {
		return r, nil, err
	}
	ids, err := pgx.CollectRows(rows, pgx.RowTo[string])
	if err != nil {
		return r, nil, err
	}
	var gone []Gone
	if r.Orders, gone, err = eraseOrders(ctx, tx, ids, now); err != nil {
		return r, nil, err
	}
	loose, err := deletePhotos(ctx, tx, `link_id::text = $1 AND order_id IS NULL`, linkID)
	if err != nil {
		return r, nil, err
	}
	gone = append(gone, loose...)
	r.Photos = len(gone)
	if err := eraseLink(ctx, tx, linkID, phone, now); err != nil {
		return r, nil, err
	}
	r.Links = 1
	return r, gone, nil
}

// sweepTenant applies the time limits to the transaction's shop.
func sweepTenant(ctx context.Context, tx pgx.Tx, now time.Time) (Report, []Gone, error) {
	var r Report
	zone, err := scheduling.ZoneOf(ctx, tx)
	if err != nil {
		return r, nil, err
	}
	// The day of an order is in the shop's calendar, so "today" is the shop's (decision 0039).
	today := now.In(zone).Format(scheduling.DateLayout)
	rows, err := tx.Query(ctx, `
		SELECT o.id::text FROM customer_order o
		JOIN order_pii p ON p.tenant_id = o.tenant_id AND p.order_id = o.id
		WHERE p.erased_at IS NULL AND (
		  (o.status = 'CONFIRMADO' AND o.day < $1::date - $2::int)
		  OR (o.status IN ('RECUSADO', 'CANCELADO', 'EXPIRADO', 'ENVIADO')
		      AND coalesce(o.decided_at, o.hold_expires_at) < $3 AND o.hold_expires_at < $3))`,
		today, int(KeepConfirmed/(24*time.Hour)), now.Add(-KeepClosed))
	if err != nil {
		return r, nil, err
	}
	ids, err := pgx.CollectRows(rows, pgx.RowTo[string])
	if err != nil {
		return r, nil, err
	}
	var gone []Gone
	if r.Orders, gone, err = eraseOrders(ctx, tx, ids, now); err != nil {
		return r, nil, err
	}

	// Links nobody uses any more, once nothing personal is left in their orders.
	rows, err = tx.Query(ctx, `
		SELECT l.id::text, l.phone FROM customer_link l
		WHERE l.erased_at IS NULL AND l.expires_at < $1 AND NOT EXISTS (
		  SELECT 1 FROM customer_order o JOIN order_pii p ON p.tenant_id = o.tenant_id AND p.order_id = o.id
		  WHERE o.link_id = l.id AND p.erased_at IS NULL)`, now.Add(-KeepIdleLink))
	if err != nil {
		return r, nil, err
	}
	type idle struct{ id, phone string }
	links, err := pgx.CollectRows(rows, func(row pgx.CollectableRow) (i idle, err error) {
		return i, row.Scan(&i.id, &i.phone)
	})
	if err != nil {
		return r, nil, err
	}
	for _, l := range links {
		loose, err := deletePhotos(ctx, tx, `link_id::text = $1`, l.id)
		if err != nil {
			return r, nil, err
		}
		gone = append(gone, loose...)
		if err := eraseLink(ctx, tx, l.id, l.phone, now); err != nil {
			return r, nil, err
		}
		r.Links++
	}

	tag, err := tx.Exec(ctx, `DELETE FROM chat_contact WHERE updated_at < $1`, now.Add(-KeepChat))
	if err != nil {
		return r, nil, err
	}
	r.Contacts = int(tag.RowsAffected())
	tag, err = tx.Exec(ctx, `DELETE FROM chat_flow_contact WHERE updated_at < $1`, now.Add(-KeepChat))
	if err != nil {
		return r, nil, err
	}
	r.Contacts += int(tag.RowsAffected())
	if _, err := tx.Exec(ctx, `DELETE FROM import_photo WHERE expires_at < $1`, now); err != nil { // fotos de importação que ninguém usou
		return r, nil, err
	}
	if _, err := tx.Exec(ctx, `DELETE FROM phone_code WHERE expires_at < $1`, now); err != nil {
		return r, nil, err
	}
	if _, err := tx.Exec(ctx, `DELETE FROM customer_session WHERE tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid AND expires_at < $1`, now); err != nil {
		return r, nil, err
	}
	// Quotes and prepared changes of assistants hold no personal data; they still do not stay for ever. A quote that
	// became an order is kept with it, as its origin.
	if _, err := tx.Exec(ctx, `DELETE FROM commerce_quote WHERE expires_at < $1 AND order_id IS NULL`, now.AddDate(0, 0, -30)); err != nil {
		return r, nil, err
	}
	if _, err := tx.Exec(ctx, `DELETE FROM mcp_action WHERE created_at < $1`, now.AddDate(0, 0, -90)); err != nil {
		return r, nil, err
	}
	r.Photos = len(gone)
	if r.any() {
		if _, err := tx.Exec(ctx, `INSERT INTO audit_log (tenant_id, action) VALUES (nullif(current_setting('app.tenant_id', true), '')::uuid, 'RETENTION_SWEEP')`); err != nil {
			return r, nil, err
		}
	}
	return r, gone, nil
}

// orphans lists files of the shop that no row knows, old enough not to be
// a picture still being saved.
func orphans(ctx context.Context, tx pgx.Tx, store *photos.Store, tenantID string, now time.Time) ([]Gone, error) {
	files, err := store.List(tenantID)
	if err != nil || len(files) == 0 {
		return nil, err
	}
	rows, err := tx.Query(ctx, `SELECT id::text FROM order_photo`)
	if err != nil {
		return nil, err
	}
	known, err := pgx.CollectRows(rows, pgx.RowTo[string])
	if err != nil {
		return nil, err
	}
	have := make(map[string]bool, len(known))
	for _, id := range known {
		have[id] = true
	}
	var out []Gone
	for _, f := range files {
		if !have[f.ID] && now.Sub(f.ModTime) > orphanAge {
			out = append(out, Gone{tenantID, f.ID})
		}
	}
	return out, nil
}

// Sweep runs the limits for every shop. A failure in one shop does not stop
// the others.
func Sweep(ctx context.Context, pool *pgxpool.Pool, store *photos.Store, log *slog.Logger, now time.Time) error {
	rows, err := pool.Query(ctx, `SELECT id::text FROM tenant`)
	if err != nil {
		return err
	}
	tenants, err := pgx.CollectRows(rows, pgx.RowTo[string])
	if err != nil {
		return err
	}
	var failed error
	// Invitations and permissions that ended say who knows whom: nothing needs them any more (decision 0058).
	for _, q := range []string{
		`DELETE FROM gift_invite WHERE used_at IS NOT NULL OR revoked_at IS NOT NULL`,
		`DELETE FROM gift_grant WHERE revoked_at IS NOT NULL`,
		// Proofs of a phone by message live for minutes (decision 0060).
		`DELETE FROM phone_proof WHERE expires_at <= now()`,
		// Links sent by e-mail to customers (decision 0063).
		`DELETE FROM account_email_token WHERE expires_at <= now()`,
		// Limits past their window, and the trail of sensitive actions after 180 days (decision 0061).
		`DELETE FROM rate_limit WHERE expires_at <= now()`,
		`DELETE FROM security_event WHERE at < now() - interval '180 days'`,
	} {
		if _, err := pool.Exec(ctx, q); err != nil {
			log.Error("retention of gifts failed", "error", err)
			failed = err
		}
	}
	for _, id := range tenants {
		var r Report
		var gone []Gone
		err := db.WithTenant(ctx, pool, id, func(tx pgx.Tx) (err error) {
			if r, gone, err = sweepTenant(ctx, tx, now); err != nil {
				return err
			}
			lost, err := orphans(ctx, tx, store, id, now)
			gone = append(gone, lost...)
			return err
		})
		if err != nil {
			log.Error("retention failed", "tenantId", id, "error", err)
			failed = err
			continue
		}
		Delete(store, gone)
		if r.any() || len(gone) > 0 {
			log.Info("retention", "tenantId", id, "orders", r.Orders, "links", r.Links, "contacts", r.Contacts, "files", len(gone))
		}
	}
	return failed
}

// Delete removes the files, after the change that dropped them was saved.
func Delete(store *photos.Store, gone []Gone) {
	for _, g := range gone {
		store.Remove(g.Tenant, g.ID)
	}
}

// Run sweeps now and then every few hours until ctx ends.
func Run(ctx context.Context, pool *pgxpool.Pool, store *photos.Store, log *slog.Logger, every time.Duration) {
	for {
		if err := Sweep(ctx, pool, store, log, time.Now()); err != nil && ctx.Err() == nil {
			log.Error("retention sweep", "error", err)
		}
		select {
		case <-ctx.Done():
			return
		case <-time.After(every):
		}
	}
}
