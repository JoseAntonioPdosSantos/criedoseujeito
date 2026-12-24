package tenant

import (
	"context"
	"errors"
	"fmt"
	"math"
	"slices"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"
	"github.com/jackc/pgx/v5/pgxpool"
)

// ChangeInterval is how often a shop already out in the world may change its name or address (decision 0044).
const ChangeInterval = 30 * 24 * time.Hour

// Identity is the name and address of a shop, and whether they may change now.
type Identity struct {
	Name string `json:"name"`
	Slug string `json:"slug"`
	// Committed: published, with a link handed out or with an order.
	Committed bool `json:"committed"`
	// NextChangeAt is set while a change has to wait.
	NextChangeAt *time.Time `json:"nextChangeAt,omitempty"`
	// OldSlugs still lead to the shop.
	OldSlugs []string `json:"oldSlugs"`
}

const thisTenant = `nullif(current_setting('app.tenant_id', true), '')::uuid`

// committed says whether someone outside may already hold the shop's address. The preview is a link to nobody.
const committed = `t.committed_at IS NOT NULL OR t.published
	OR EXISTS (SELECT 1 FROM customer_link l WHERE l.tenant_id = t.id AND l.phone <> '+999000000000')
	OR EXISTS (SELECT 1 FROM customer_order o WHERE o.tenant_id = t.id)`

// lockSlug serializes what takes or keeps an address, until the transaction ends.
func lockSlug(ctx context.Context, tx pgx.Tx, slug string) error {
	_, err := tx.Exec(ctx, `SELECT pg_advisory_xact_lock(hashtext('slug' || $1))`, slug)
	return err
}

// keptForAnother refuses an address some other shop had and still answers to. The error reads as a taken address, so
// whoever opens a shop tries the next one.
func keptForAnother(ctx context.Context, tx pgx.Tx, slug, tenantID string) error {
	if err := lockSlug(ctx, tx, slug); err != nil {
		return err
	}
	var kept bool
	if err := tx.QueryRow(ctx, `SELECT EXISTS (SELECT 1 FROM tenant_old_slug WHERE slug = $1 AND tenant_id::text <> $2)`, slug, tenantID).Scan(&kept); err != nil {
		return err
	}
	if kept {
		return &pgconn.PgError{Code: "23505", ConstraintName: "tenant_slug_kept", Message: "address kept for another shop"}
	}
	return nil
}

// ReadIdentity reads the shop of the transaction's tenant.
func ReadIdentity(ctx context.Context, tx pgx.Tx) (Identity, error) {
	i := Identity{OldSlugs: []string{}}
	var changed *time.Time
	var now time.Time
	if err := tx.QueryRow(ctx, `SELECT t.display_name, t.slug, `+committed+`, t.identity_changed_at, now()
		FROM tenant t WHERE t.id = `+thisTenant).Scan(&i.Name, &i.Slug, &i.Committed, &changed, &now); err != nil {
		return i, err
	}
	if i.Committed && changed != nil && now.Before(changed.Add(ChangeInterval)) {
		next := changed.Add(ChangeInterval)
		i.NextChangeAt = &next
	}
	rows, err := tx.Query(ctx, `SELECT slug FROM tenant_old_slug WHERE tenant_id = `+thisTenant+` ORDER BY created_at DESC`)
	if err != nil {
		return i, err
	}
	old, err := pgx.CollectRows(rows, pgx.RowTo[string])
	i.OldSlugs = append(i.OldSlugs, old...)
	return i, err
}

// Rename changes the name, the address or both; an empty one stays. The transaction is the shop's.
func Rename(ctx context.Context, tx pgx.Tx, name, slug string) (Identity, error) {
	var blocked bool
	var tenantID string
	// The row is locked first: two changes at once must not both pass the interval.
	if err := tx.QueryRow(ctx, `SELECT blocked, id::text FROM tenant WHERE id = `+thisTenant+` FOR NO KEY UPDATE`).Scan(&blocked, &tenantID); err != nil {
		return Identity{}, err
	}
	was, err := ReadIdentity(ctx, tx)
	if err != nil {
		return was, err
	}
	if name == "" {
		name = was.Name
	}
	if slug == "" {
		slug = was.Slug
	}
	if name != was.Name {
		if name, err = CheckShopName(name); err != nil {
			var field *FieldError
			if errors.As(err, &field) {
				field.Field = "name"
			}
			return was, err
		}
	}
	if slug != was.Slug && !ValidSlug(slug) {
		return was, &FieldError{"slug", "Use letras minúsculas, números e hífens. Alguns endereços são reservados."}
	}
	if name == was.Name && slug == was.Slug {
		return was, nil
	}
	if blocked {
		return was, &FieldError{"name", "Esta loja está em análise: o nome e o endereço não podem mudar agora. Fale com o suporte."}
	}
	if was.NextChangeAt != nil {
		days := int(math.Ceil(time.Until(*was.NextChangeAt).Hours() / 24))
		return was, &FieldError{"name", fmt.Sprintf("O nome e o endereço já foram mudados há pouco. Você pode mudar de novo em %d dia(s).", max(days, 1))}
	}
	if slug != was.Slug {
		// Both addresses, always in the same order.
		for _, address := range []string{min(slug, was.Slug), max(slug, was.Slug)} {
			if err := lockSlug(ctx, tx, address); err != nil {
				return was, err
			}
		}
		err = keptForAnother(ctx, tx, slug, tenantID)
		if err == nil {
			// Going back to an address of its own takes it out of the old ones.
			_, err = tx.Exec(ctx, `DELETE FROM tenant_old_slug WHERE slug = $1 AND tenant_id = `+thisTenant, slug)
		}
	}
	if err == nil {
		_, err = tx.Exec(ctx, `UPDATE tenant SET display_name = $1, slug = $2,
			committed_at = CASE WHEN $3 THEN coalesce(committed_at, now()) ELSE committed_at END,
			identity_changed_at = CASE WHEN $3 THEN now() ELSE identity_changed_at END
			WHERE id = `+thisTenant, name, slug, was.Committed)
	}
	var pg *pgconn.PgError
	if errors.As(err, &pg) && pg.Code == "23505" {
		return was, &FieldError{"slug", "Este endereço já está em uso. Escolha outro."}
	}
	if err != nil {
		return was, err
	}
	// An address nobody could have seen is simply released.
	if slug != was.Slug && was.Committed {
		if _, err := tx.Exec(ctx, `INSERT INTO tenant_old_slug (slug, tenant_id) VALUES ($1, `+thisTenant+`)`, was.Slug); err != nil {
			return was, err
		}
	}
	if name != was.Name {
		if err := renameTheme(ctx, tx, was.Name, name); err != nil {
			return was, err
		}
	}
	return ReadIdentity(ctx, tx)
}

// renameTheme carries the new name to the theme where it only repeated the old one; a different name chosen there stays.
// A published revision is never edited: a new one is added.
func renameTheme(ctx context.Context, tx pgx.Tx, was, name string) error {
	if _, err := tx.Exec(ctx, `UPDATE brand_draft SET config = jsonb_set(config, '{identity,displayName}', to_jsonb($2::text)),
		revision = revision + 1, updated_at = now() WHERE tenant_id = `+thisTenant+` AND config #>> '{identity,displayName}' = $1`, was, name); err != nil {
		return err
	}
	_, err := tx.Exec(ctx, `INSERT INTO brand_revision (tenant_id, version, schema_version, config, created_by)
		SELECT tenant_id, version + 1, schema_version, jsonb_set(config, '{identity,displayName}', to_jsonb($2::text)), created_by
		FROM (SELECT * FROM brand_revision WHERE tenant_id = `+thisTenant+` ORDER BY version DESC LIMIT 1) latest
		WHERE config #>> '{identity,displayName}' = $1`, was, name)
	return err
}

// FreeSlug is the address a new shop of this name would get: wanted is the one from the name, free the first of the
// numbered ones nobody has or keeps, empty when they are all taken (the signup then adds letters).
func FreeSlug(ctx context.Context, pool *pgxpool.Pool, name string) (free, wanted string, err error) {
	if Slugify(name) == "" {
		return "", "", nil
	}
	var all []string
	for attempt := range 6 {
		all = append(all, NthSlug(SlugFor(name), attempt))
	}
	rows, err := pool.Query(ctx, `SELECT slug FROM tenant WHERE slug = ANY($1) UNION SELECT slug FROM tenant_old_slug WHERE slug = ANY($1)`, all)
	if err != nil {
		return "", "", err
	}
	taken, err := pgx.CollectRows(rows, pgx.RowTo[string])
	if err != nil {
		return "", "", err
	}
	for _, s := range all {
		if !slices.Contains(taken, s) {
			return s, all[0], nil
		}
	}
	return "", all[0], nil
}
