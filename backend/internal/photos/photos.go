package photos

import (
	"context"
	"errors"
	"slices"

	"github.com/jackc/pgx/v5"
)

// MaxPerOrder is how many pictures an order may carry; it also limits the
// pictures a link may have waiting for an order.
const MaxPerOrder = 3

var (
	ErrTooMany  = errors.New("photos: too many pictures")
	ErrNotFound = errors.New("photos: no such picture")
)

// Photo is what is shown of a picture; the bytes come from Open.
type Photo struct {
	ID     string `json:"id"`
	Width  int    `json:"width"`
	Height int    `json:"height"`
}

// Add checks and stores a picture sent by the customer of a link. Pictures
// that never joined an order are dropped after a day.
func Add(ctx context.Context, tx pgx.Tx, store *Store, linkID string, data []byte) (Photo, error) {
	rows, err := tx.Query(ctx, `DELETE FROM order_photo WHERE order_id IS NULL AND created_at < now() - interval '24 hours' RETURNING tenant_id::text, id::text`)
	if err != nil {
		return Photo{}, err
	}
	type gone struct{ tenant, id string }
	var stale []gone
	for rows.Next() {
		var g gone
		if err := rows.Scan(&g.tenant, &g.id); err != nil {
			return Photo{}, err
		}
		stale = append(stale, g)
	}
	if err := rows.Err(); err != nil {
		return Photo{}, err
	}
	for _, g := range stale {
		store.Remove(g.tenant, g.id)
	}

	var waiting int
	if err := tx.QueryRow(ctx, `SELECT count(*) FROM order_photo WHERE link_id = $1 AND order_id IS NULL`, linkID).Scan(&waiting); err != nil {
		return Photo{}, err
	}
	if waiting >= MaxPerOrder {
		return Photo{}, ErrTooMany
	}
	clean, w, h, err := Process(data)
	if err != nil {
		return Photo{}, err
	}
	p := Photo{Width: w, Height: h}
	var tenantID string
	if err := tx.QueryRow(ctx, `
		INSERT INTO order_photo (tenant_id, link_id, width, height, bytes)
		VALUES (nullif(current_setting('app.tenant_id', true), '')::uuid, $1, $2, $3, $4) RETURNING id::text, tenant_id::text`,
		linkID, w, h, len(clean)).Scan(&p.ID, &tenantID); err != nil {
		return Photo{}, err
	}
	return p, store.Put(tenantID, p.ID, clean)
}

// Remove drops a picture of the link that has not joined an order yet.
func Remove(ctx context.Context, tx pgx.Tx, store *Store, linkID, id string) error {
	var tenantID, found string
	err := tx.QueryRow(ctx, `DELETE FROM order_photo WHERE id::text = $1 AND link_id = $2 AND order_id IS NULL RETURNING tenant_id::text, id::text`,
		id, linkID).Scan(&tenantID, &found)
	if errors.Is(err, pgx.ErrNoRows) {
		return ErrNotFound
	}
	if err != nil {
		return err
	}
	store.Remove(tenantID, found)
	return nil
}

// Attach joins the pictures to the order. All of them must be loose pictures
// of this same link, or nothing is attached.
func Attach(ctx context.Context, tx pgx.Tx, linkID, orderID string, ids []string) error {
	ids = slices.Compact(slices.Sorted(slices.Values(ids)))
	if len(ids) == 0 {
		return nil
	}
	if len(ids) > MaxPerOrder {
		return ErrTooMany
	}
	tag, err := tx.Exec(ctx, `UPDATE order_photo SET order_id = $1 WHERE link_id = $2 AND order_id IS NULL AND id::text = ANY($3)`,
		orderID, linkID, ids)
	if err != nil {
		return err
	}
	if int(tag.RowsAffected()) != len(ids) {
		return ErrNotFound
	}
	return nil
}

// OfOrders lists the pictures of each order, oldest first.
func OfOrders(ctx context.Context, tx pgx.Tx, orderIDs []string) (map[string][]Photo, error) {
	out := map[string][]Photo{}
	if len(orderIDs) == 0 {
		return out, nil
	}
	rows, err := tx.Query(ctx, `
		SELECT order_id::text, id::text, width, height FROM order_photo
		WHERE order_id::text = ANY($1) ORDER BY created_at, id`, orderIDs)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	for rows.Next() {
		var order string
		var p Photo
		if err := rows.Scan(&order, &p.ID, &p.Width, &p.Height); err != nil {
			return nil, err
		}
		out[order] = append(out[order], p)
	}
	return out, rows.Err()
}

// Open reads a picture of an order of the transaction's shop.
func Open(ctx context.Context, tx pgx.Tx, store *Store, orderID, id string) ([]byte, error) {
	var tenantID string
	err := tx.QueryRow(ctx, `SELECT tenant_id::text FROM order_photo WHERE order_id::text = $1 AND id::text = $2`, orderID, id).Scan(&tenantID)
	if errors.Is(err, pgx.ErrNoRows) {
		return nil, ErrNotFound
	}
	if err != nil {
		return nil, err
	}
	return store.Get(tenantID, id)
}
