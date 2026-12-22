package catalog

import (
	"context"
	"encoding/json"
	"errors"
	"strconv"
	"time"

	"github.com/jackc/pgx/v5"
)

// Version is a catalogue as stored. Every function here works inside a tenant
// transaction (db.WithTenant).
type Version struct {
	Version     int        `json:"version"`
	Revision    int        `json:"revision"` // of the draft, to detect concurrent edits
	Document    Document   `json:"document"`
	PublishedAt *time.Time `json:"publishedAt,omitempty"`
}

var (
	// ErrNotPublished means the shop has not published a catalogue yet.
	ErrNotPublished = errors.New("catalog: nothing published")
	// ErrConflict means the draft changed since the caller read it.
	ErrConflict = errors.New("catalog: the draft changed")
	// ErrNoChanges refuses a publication that would change nothing.
	ErrNoChanges = errors.New("catalog: nothing changed")
)

// Published returns the catalogue in force.
func Published(ctx context.Context, tx pgx.Tx) (Version, error) {
	v, found, err := load(ctx, tx, `status = 'PUBLISHED'`)
	if err == nil && !found {
		err = ErrNotPublished
	}
	return v, err
}

// AtVersion returns a catalogue as it was at a version, published or since retired: what an order priced
// against. found is false when the shop has no such version (an order made on a preview, for instance).
func AtVersion(ctx context.Context, tx pgx.Tx, version int) (Version, bool, error) {
	return load(ctx, tx, `version = `+strconv.Itoa(version)+` AND status IN ('PUBLISHED', 'RETIRED')`)
}

// Shown is the menu a link shows: what is published, or, to the shop's own
// preview, what it is editing.
func Shown(ctx context.Context, tx pgx.Tx, preview bool) (Version, error) {
	if preview {
		return Draft(ctx, tx)
	}
	return Published(ctx, tx)
}

// Draft returns what the shop is editing: the saved draft, else a copy of the
// published catalogue, else the template. Revision 0 means nothing is saved.
func Draft(ctx context.Context, tx pgx.Tx) (Version, error) {
	v, found, err := load(ctx, tx, `status = 'DRAFT'`)
	if err != nil || found {
		return v, err
	}
	v, found, err = load(ctx, tx, `status = 'PUBLISHED'`)
	if err != nil {
		return v, err
	}
	if !found {
		d, err := StartingDocument(ctx, tx)
		return Version{Version: 1, Document: d}, err
	}
	return Version{Version: v.Version + 1, Document: v.Document}, nil
}

func load(ctx context.Context, tx pgx.Tx, where string) (Version, bool, error) {
	var v Version
	var raw []byte
	err := tx.QueryRow(ctx, `SELECT version, revision, document, published_at FROM catalog WHERE `+where).
		Scan(&v.Version, &v.Revision, &raw, &v.PublishedAt)
	if errors.Is(err, pgx.ErrNoRows) {
		return v, false, nil
	}
	if err != nil {
		return v, false, err
	}
	if err := json.Unmarshal(raw, &v.Document); err != nil {
		return v, false, err
	}
	v.Document.Normalize()
	return v, true, nil
}

// SaveDraft stores the document and returns the new revision. revision is the
// one the caller read; 0 when there was no saved draft.
func SaveDraft(ctx context.Context, tx pgx.Tx, revision int, d Document) (int, error) {
	for i := range d.ProductTypes {
		// What the customer's view computes is never stored.
		for j := range d.ProductTypes[i].Presets {
			d.ProductTypes[i].Presets[j] = d.ProductTypes[i].Presets[j].Normalize()
		}
	}
	d.Normalize()
	if err := d.Valid(); err != nil {
		return 0, err
	}
	raw, err := json.Marshal(d)
	if err != nil {
		return 0, err
	}
	var next int
	if revision == 0 {
		// A draft created meanwhile by someone else makes this insert nothing.
		err = tx.QueryRow(ctx, `
			INSERT INTO catalog (tenant_id, version, status, document)
			SELECT nullif(current_setting('app.tenant_id', true), '')::uuid, coalesce(max(version), 0) + 1, 'DRAFT', $1 FROM catalog
			ON CONFLICT DO NOTHING
			RETURNING revision`, raw).Scan(&next)
	} else {
		err = tx.QueryRow(ctx, `
			UPDATE catalog SET document = $1, revision = revision + 1, updated_at = now()
			WHERE status = 'DRAFT' AND revision = $2
			RETURNING revision`, raw, revision).Scan(&next)
	}
	if errors.Is(err, pgx.ErrNoRows) {
		return 0, ErrConflict
	}
	return next, err
}

// Publish puts the draft in force and retires the previous catalogue.
func Publish(ctx context.Context, tx pgx.Tx, revision int, userID string) (int, error) {
	var id string
	var raw []byte
	err := tx.QueryRow(ctx, `SELECT id, document FROM catalog WHERE status = 'DRAFT' AND revision = $1 FOR UPDATE`, revision).
		Scan(&id, &raw)
	if errors.Is(err, pgx.ErrNoRows) {
		return 0, ErrConflict
	}
	if err != nil {
		return 0, err
	}
	var d Document
	if err := json.Unmarshal(raw, &d); err != nil {
		return 0, err
	}
	d.Normalize()
	if err := d.Publishable(); err != nil {
		return 0, err
	}
	live, err := Published(ctx, tx)
	switch {
	case err == nil && !Differs(live.Document, d):
		return 0, ErrNoChanges
	case err != nil && !errors.Is(err, ErrNotPublished):
		return 0, err
	}
	if _, err := tx.Exec(ctx, `UPDATE catalog SET status = 'RETIRED' WHERE status = 'PUBLISHED'`); err != nil {
		return 0, err
	}
	var version int
	err = tx.QueryRow(ctx, `
		UPDATE catalog SET status = 'PUBLISHED', published_at = now(), published_by = nullif($2, '')::uuid
		WHERE id = $1 RETURNING version`, id, userID).Scan(&version)
	return version, err
}

// PopularIDs lists the options chosen in at least minOrders recent orders of
// the shop, most chosen first. Only ids and no counts leave the function.
func PopularIDs(ctx context.Context, tx pgx.Tx, minOrders, limit int) ([]string, error) {
	rows, err := tx.Query(ctx, `
		WITH recent AS (
		  SELECT id AS order_id,
		         -- an order of other products has "tiers": null: a JSON null is not an array
		         jsonb_set(jsonb_set(snapshot->'selection', '{tiers}',
		           CASE WHEN jsonb_typeof(snapshot->'selection'->'tiers') = 'array' THEN snapshot->'selection'->'tiers' ELSE '[]' END),
		           '{decorations}',
		           CASE WHEN jsonb_typeof(snapshot->'selection'->'decorations') = 'array' THEN snapshot->'selection'->'decorations' ELSE '[]' END) AS s
		    FROM customer_order
		   WHERE status IN ('ENVIADO', 'CONFIRMADO') AND created_at > now() - interval '180 days'
		), picked AS (
		  SELECT order_id, t->>'spongeId' AS option_id FROM recent, jsonb_array_elements(coalesce(s->'tiers', '[]')) t
		  UNION SELECT order_id, f FROM recent, jsonb_array_elements(coalesce(s->'tiers', '[]')) t,
		        jsonb_array_elements_text(coalesce(t->'fillingIds', '[]')) f
		  UNION SELECT order_id, s->>'frostingId' FROM recent
		  UNION SELECT order_id, s->>'colorId' FROM recent
		  UNION SELECT order_id, s->>'finishId' FROM recent
		  UNION SELECT order_id, d->>'id' FROM recent, jsonb_array_elements(coalesce(s->'decorations', '[]')) d
		  UNION SELECT c.id, o->>'id' FROM customer_order c,
		        jsonb_array_elements(CASE WHEN jsonb_typeof(c.snapshot->'extras') = 'array' THEN c.snapshot->'extras' ELSE '[]' END) e,
		        jsonb_array_elements(CASE WHEN jsonb_typeof(e->'snapshot'->'chosen') = 'array' THEN e->'snapshot'->'chosen' ELSE '[]' END) o
		   WHERE c.status IN ('ENVIADO', 'CONFIRMADO') AND c.created_at > now() - interval '180 days'
		)
		SELECT option_id FROM picked WHERE coalesce(option_id, '') <> ''
		 GROUP BY option_id HAVING count(*) >= $1
		 ORDER BY count(*) DESC, option_id LIMIT $2`, minOrders, limit)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	ids := []string{}
	for rows.Next() {
		var id string
		if err := rows.Scan(&id); err != nil {
			return nil, err
		}
		ids = append(ids, id)
	}
	return ids, rows.Err()
}
