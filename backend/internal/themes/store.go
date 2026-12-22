package themes

import (
	"context"
	"errors"
	"fmt"
	"strconv"
	"strings"
	"time"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/branding"
)

// The writes run in the platform role (db.PlatformTx); the shop's list only reads.

const cols = `primary_color, secondary_color, accent_color, background_color`

type scanner interface{ Scan(...any) error }

func scanTemplate(row scanner) (Template, error) {
	var t Template
	var rid, rname, rdesc, rp, rs, ra, rb *string
	var rver *int
	var rat *time.Time
	var origin, originTenant *string
	err := row.Scan(&t.ID, &t.Slug, &t.Status, &t.UpdatedAt, &origin, &originTenant, &t.Revision, &t.Draft.Name, &t.Draft.Description,
		&t.Draft.Colors.Primary, &t.Draft.Colors.Secondary, &t.Draft.Colors.Accent, &t.Draft.Colors.Background,
		&rid, &rver, &rname, &rdesc, &rp, &rs, &ra, &rb, &rat)
	if err != nil {
		return t, err
	}
	if origin != nil {
		t.Origin, t.OriginTenant = *origin, *originTenant
	}
	if rid != nil {
		t.Published = &Revision{ID: *rid, Version: *rver, Name: *rname, Description: *rdesc, CreatedAt: *rat,
			Colors: Colors{*rp, *rs, *ra, *rb}}
		t.Pending = t.Draft.Name != *rname || t.Draft.Description != *rdesc || t.Draft.Colors != t.Published.Colors
	} else {
		t.Pending = true
	}
	return t, nil
}

const selectTemplate = `
	SELECT t.id::text, t.slug, t.status, t.updated_at, t.origin, t.origin_tenant_id::text, d.revision, d.name, d.description,
	       d.primary_color, d.secondary_color, d.accent_color, d.background_color,
	       r.id::text, r.version, r.name, r.description, r.primary_color, r.secondary_color, r.accent_color, r.background_color, r.created_at
	FROM theme_template t
	JOIN theme_template_draft d ON d.template_id = t.id
	LEFT JOIN theme_template_revision r ON r.id = t.published_revision_id`

// Counts are the library's totals, whatever the filter.
type Counts struct {
	Total     int `json:"total"`
	Published int `json:"published"`
	Draft     int `json:"draft"`
	Archived  int `json:"archived"`
}

// List returns the themes whose name or identifier contains q (case aside), by
// status when given, and the totals of the whole library.
func List(ctx context.Context, tx pgx.Tx, q, status string) ([]Template, Counts, error) {
	var c Counts
	if err := tx.QueryRow(ctx, `SELECT count(*)::int, count(*) FILTER (WHERE status = 'PUBLISHED')::int,
		count(*) FILTER (WHERE status = 'DRAFT')::int, count(*) FILTER (WHERE status = 'ARCHIVED')::int FROM theme_template`).
		Scan(&c.Total, &c.Published, &c.Draft, &c.Archived); err != nil {
		return nil, c, err
	}
	where, args := []string{"true"}, []any{}
	if q = strings.TrimSpace(q); q != "" {
		args = append(args, "%"+strings.NewReplacer(`\`, `\\`, `%`, `\%`, `_`, `\_`).Replace(strings.ToLower(q))+"%")
		where = append(where, fmt.Sprintf(`(lower(d.name) LIKE $%d OR t.slug LIKE $%d)`, len(args), len(args)))
	}
	if status != "" {
		args = append(args, status)
		where = append(where, "t.status = $"+strconv.Itoa(len(args)))
	}
	rows, err := tx.Query(ctx, selectTemplate+` WHERE `+strings.Join(where, " AND ")+` ORDER BY t.created_at, t.slug LIMIT 200`, args...)
	if err != nil {
		return nil, c, err
	}
	defer rows.Close()
	out := []Template{}
	for rows.Next() {
		t, err := scanTemplate(rows)
		if err != nil {
			return nil, c, err
		}
		out = append(out, t)
	}
	return out, c, rows.Err()
}

// Get reads one theme.
func Get(ctx context.Context, tx pgx.Tx, id string) (Template, error) {
	t, err := scanTemplate(tx.QueryRow(ctx, selectTemplate+` WHERE t.id::text = $1`, id))
	if errors.Is(err, pgx.ErrNoRows) {
		return t, ErrNotFound
	}
	return t, err
}

// Create makes a new theme with a draft and nothing published. slug empty: made from the name, with -2, -3 if taken.
func Create(ctx context.Context, tx pgx.Tx, admin, wantSlug string, in Input) (Template, error) {
	in, err := in.Clean()
	if err != nil {
		return Template{}, err
	}
	derived := wantSlug == ""
	base := wantSlug
	if derived {
		base = Slugify(in.Name)
	}
	if !ValidSlug(base) {
		return Template{}, bad("slug", "Use de 1 a 40 letras minúsculas, números ou hífen.")
	}
	chosen := base
	for n := 2; ; n++ {
		var taken bool
		if err := tx.QueryRow(ctx, `SELECT EXISTS (SELECT 1 FROM theme_template WHERE slug = $1)`, chosen).Scan(&taken); err != nil {
			return Template{}, err
		}
		if !taken {
			break
		}
		if !derived {
			return Template{}, ErrSlugTaken
		}
		suffix := "-" + strconv.Itoa(n)
		chosen = strings.TrimRight(base[:min(len(base), 40-len(suffix))], "-") + suffix
	}
	var id string
	if err := tx.QueryRow(ctx, `INSERT INTO theme_template (slug, status, created_by, updated_by) VALUES ($1, 'DRAFT', nullif($2, '')::uuid, nullif($2, '')::uuid) RETURNING id::text`,
		chosen, admin).Scan(&id); err != nil {
		return Template{}, err
	}
	if _, err := tx.Exec(ctx, `INSERT INTO theme_template_draft (template_id, name, description, `+cols+`, updated_by)
		VALUES ($1::uuid, $2, $3, $4, $5, $6, $7, nullif($8, '')::uuid)`,
		id, in.Name, in.Description, in.Colors.Primary, in.Colors.Secondary, in.Colors.Accent, in.Colors.Background, admin); err != nil {
		return Template{}, err
	}
	return Get(ctx, tx, id)
}

// lock reads the status of a theme and holds it for the transaction.
func lock(ctx context.Context, tx pgx.Tx, id string) (status string, err error) {
	err = tx.QueryRow(ctx, `SELECT status FROM theme_template WHERE id::text = $1 FOR UPDATE`, id).Scan(&status)
	if errors.Is(err, pgx.ErrNoRows) {
		return "", ErrNotFound
	}
	return status, err
}

// SaveDraft changes the draft the editor read at revision expected. Colours that read badly are saved (the findings
// say so); only publishing is blocked by them.
func SaveDraft(ctx context.Context, tx pgx.Tx, admin, id string, expected int, in Input) (Template, error) {
	in, err := in.Clean()
	if err != nil {
		return Template{}, err
	}
	status, err := lock(ctx, tx, id)
	if err != nil {
		return Template{}, err
	}
	if status == Archived {
		return Template{}, &StateError{"O tema está arquivado: restaure-o antes de editar."}
	}
	tag, err := tx.Exec(ctx, `UPDATE theme_template_draft SET name = $3, description = $4, primary_color = $5, secondary_color = $6,
		accent_color = $7, background_color = $8, revision = revision + 1, updated_at = now(), updated_by = nullif($9, '')::uuid
		WHERE template_id::text = $1 AND revision = $2`,
		id, expected, in.Name, in.Description, in.Colors.Primary, in.Colors.Secondary, in.Colors.Accent, in.Colors.Background, admin)
	if err != nil {
		return Template{}, err
	}
	if tag.RowsAffected() == 0 {
		return Template{}, ErrChanged
	}
	if _, err := tx.Exec(ctx, `UPDATE theme_template SET updated_at = now(), updated_by = nullif($2, '')::uuid WHERE id::text = $1`, id, admin); err != nil {
		return Template{}, err
	}
	return Get(ctx, tx, id)
}

// Publish makes exactly the draft the editor saw (revision expected) a new immutable version. Findings of level
// error stop it. A draft equal to what is published has nothing to publish.
func Publish(ctx context.Context, tx pgx.Tx, admin, id string, expected int) (Template, error) {
	status, err := lock(ctx, tx, id)
	if err != nil {
		return Template{}, err
	}
	if status == Archived {
		return Template{}, &StateError{"O tema está arquivado: restaure-o antes de publicar."}
	}
	t, err := Get(ctx, tx, id)
	if err != nil {
		return t, err
	}
	if t.Revision != expected {
		return t, ErrChanged
	}
	if found := Check(t.Draft.Colors); branding.Blocked(found) {
		return t, &BlockedError{found}
	}
	if t.Published != nil && !t.Pending {
		return t, &StateError{"O rascunho é igual à versão publicada: não há o que publicar."}
	}
	var rid string
	if err := tx.QueryRow(ctx, `INSERT INTO theme_template_revision (template_id, version, name, description, `+cols+`, published_by)
		SELECT $1::uuid, coalesce(max(version), 0) + 1, $2, $3, $4, $5, $6, $7, nullif($8, '')::uuid FROM theme_template_revision WHERE template_id = $1::uuid
		RETURNING id::text`,
		id, t.Draft.Name, t.Draft.Description, t.Draft.Colors.Primary, t.Draft.Colors.Secondary, t.Draft.Colors.Accent, t.Draft.Colors.Background, admin).Scan(&rid); err != nil {
		return t, err
	}
	if _, err := tx.Exec(ctx, `UPDATE theme_template SET status = 'PUBLISHED', published_revision_id = $2::uuid, updated_at = now(), updated_by = nullif($3, '')::uuid
		WHERE id::text = $1`, id, rid, admin); err != nil {
		return t, err
	}
	return Get(ctx, tx, id)
}

// Duplicate copies the draft into a new theme that starts unpublished.
func Duplicate(ctx context.Context, tx pgx.Tx, admin, id string) (Template, error) {
	src, err := Get(ctx, tx, id)
	if err != nil {
		return Template{}, err
	}
	in := src.Draft
	suffix := " (cópia)"
	if r := []rune(in.Name); len(r) > 60-len([]rune(suffix)) {
		in.Name = string(r[:60-len([]rune(suffix))])
	}
	in.Name = strings.TrimSpace(in.Name) + suffix
	return Create(ctx, tx, admin, "", in)
}

// Archive takes a theme out of the shops' choices. What shops already copied from it is not touched.
func Archive(ctx context.Context, tx pgx.Tx, admin, id string) (Template, error) {
	status, err := lock(ctx, tx, id)
	if err != nil {
		return Template{}, err
	}
	if status == Archived {
		return Template{}, &StateError{"O tema já está arquivado."}
	}
	if _, err := tx.Exec(ctx, `UPDATE theme_template SET status = 'ARCHIVED', updated_at = now(), updated_by = nullif($2, '')::uuid WHERE id::text = $1`, id, admin); err != nil {
		return Template{}, err
	}
	return Get(ctx, tx, id)
}

// Restore brings an archived theme back: published again if it has a published version, otherwise a draft.
func Restore(ctx context.Context, tx pgx.Tx, admin, id string) (Template, error) {
	status, err := lock(ctx, tx, id)
	if err != nil {
		return Template{}, err
	}
	if status != Archived {
		return Template{}, &StateError{"O tema não está arquivado."}
	}
	if _, err := tx.Exec(ctx, `UPDATE theme_template SET status = CASE WHEN published_revision_id IS NULL THEN 'DRAFT' ELSE 'PUBLISHED' END,
		updated_at = now(), updated_by = nullif($2, '')::uuid WHERE id::text = $1`, id, admin); err != nil {
		return Template{}, err
	}
	return Get(ctx, tx, id)
}

// Revisions are the published versions of a theme, newest first.
func Revisions(ctx context.Context, tx pgx.Tx, id string) ([]Revision, error) {
	if _, err := lockless(ctx, tx, id); err != nil {
		return nil, err
	}
	rows, err := tx.Query(ctx, `SELECT id::text, version, name, description, `+cols+`, created_at FROM theme_template_revision
		WHERE template_id::text = $1 ORDER BY version DESC`, id)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	out := []Revision{}
	for rows.Next() {
		var r Revision
		if err := rows.Scan(&r.ID, &r.Version, &r.Name, &r.Description, &r.Colors.Primary, &r.Colors.Secondary, &r.Colors.Accent, &r.Colors.Background, &r.CreatedAt); err != nil {
			return nil, err
		}
		out = append(out, r)
	}
	return out, rows.Err()
}

func lockless(ctx context.Context, tx pgx.Tx, id string) (string, error) {
	var status string
	err := tx.QueryRow(ctx, `SELECT status FROM theme_template WHERE id::text = $1`, id).Scan(&status)
	if errors.Is(err, pgx.ErrNoRows) {
		return "", ErrNotFound
	}
	return status, err
}

// Choice is what a shop sees of a published theme: nothing of the draft, the author or other versions.
type Choice struct {
	ID          string `json:"id"`
	Slug        string `json:"slug"`
	Name        string `json:"name"`
	Description string `json:"description"`
	Version     int    `json:"version"`
	Colors      Colors `json:"colors"`
}

// Choices lists the themes a shop may pick: published, not archived, in the version published.
func Choices(ctx context.Context, tx pgx.Tx) ([]Choice, error) {
	rows, err := tx.Query(ctx, `SELECT t.id::text, t.slug, r.name, r.description, r.version, r.primary_color, r.secondary_color, r.accent_color, r.background_color
		FROM theme_template t JOIN theme_template_revision r ON r.id = t.published_revision_id
		WHERE t.status = 'PUBLISHED' ORDER BY t.created_at, t.slug`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	out := []Choice{}
	for rows.Next() {
		var c Choice
		if err := rows.Scan(&c.ID, &c.Slug, &c.Name, &c.Description, &c.Version, &c.Colors.Primary, &c.Colors.Secondary, &c.Colors.Accent, &c.Colors.Background); err != nil {
			return nil, err
		}
		out = append(out, c)
	}
	return out, rows.Err()
}

// Audit records what the administration did, in the platform's own log.
func Audit(ctx context.Context, tx pgx.Tx, admin, action, subject, requestID, detail string) error {
	_, err := tx.Exec(ctx, `INSERT INTO platform_audit_log (admin_id, action, subject, detail, request_id)
		VALUES (nullif($1, '')::uuid, $2, $3, $4::jsonb, $5)`, admin, action, subject, detail, requestID)
	return err
}

// Origin says who proposed a theme that did not come from the administration.
type Origin struct{ TenantID, KeyID string }

// ImportDraftsLimit is how many imported themes may wait for a review at once. Above it an agent has to pick an
// existing theme: the review queue of the administration must stay readable.
const ImportDraftsLimit = 200

// ErrQueueFull means the review queue of imported themes is at its limit.
var ErrQueueFull = errors.New("themes: too many imported themes waiting for review")

// ErrKeyToday means the key already proposed a theme in the last day.
var ErrKeyToday = errors.New("themes: this key already proposed a theme today")

// CreateImported makes a DRAFT theme an agent proposed. It runs in the platform role (the caller's db.AsPlatform) and
// only inserts: nothing is published, and the slug is made from the name with -2, -3 if taken. The limits are checked
// here, in the same transaction as the insert.
func CreateImported(ctx context.Context, tx pgx.Tx, o Origin, in Input) (Template, error) {
	in, err := in.Clean()
	if err != nil {
		return Template{}, err
	}
	var waiting, today int
	if err := tx.QueryRow(ctx, `SELECT count(*) FILTER (WHERE status = 'DRAFT')::int,
		count(*) FILTER (WHERE origin_key_id = $1::uuid AND created_at > now() - interval '24 hours')::int
		FROM theme_template WHERE origin = 'import'`, o.KeyID).Scan(&waiting, &today); err != nil {
		return Template{}, err
	}
	switch {
	case today > 0:
		return Template{}, ErrKeyToday
	case waiting >= ImportDraftsLimit:
		return Template{}, ErrQueueFull
	}
	base := Slugify(in.Name)
	if !ValidSlug(base) {
		base = "importado"
	}
	chosen := base
	for n := 2; ; n++ {
		var taken bool
		if err := tx.QueryRow(ctx, `SELECT EXISTS (SELECT 1 FROM theme_template WHERE slug = $1)`, chosen).Scan(&taken); err != nil {
			return Template{}, err
		}
		if !taken {
			break
		}
		suffix := "-" + strconv.Itoa(n)
		chosen = strings.TrimRight(base[:min(len(base), 40-len(suffix))], "-") + suffix
	}
	var id string
	if err := tx.QueryRow(ctx, `INSERT INTO theme_template (slug, status, origin, origin_tenant_id, origin_key_id)
		VALUES ($1, 'DRAFT', 'import', $2::uuid, $3::uuid) RETURNING id::text`, chosen, o.TenantID, o.KeyID).Scan(&id); err != nil {
		return Template{}, err
	}
	if _, err := tx.Exec(ctx, `INSERT INTO theme_template_draft (template_id, name, description, `+cols+`)
		VALUES ($1::uuid, $2, $3, $4, $5, $6, $7)`,
		id, in.Name, in.Description, in.Colors.Primary, in.Colors.Secondary, in.Colors.Accent, in.Colors.Background); err != nil {
		return Template{}, err
	}
	return Get(ctx, tx, id)
}

// Neighbour is a theme an imported palette can be compared with.
type Neighbour struct {
	Slug   string `json:"slug"`
	Name   string `json:"name"`
	Status string `json:"status"`
	Colors Colors `json:"colors"`
}

// Neighbours lists the palettes to compare with: every published theme, and the newest imported drafts. Drafts are
// compared but never shown to a shop (they carry another shop's colours).
func Neighbours(ctx context.Context, tx pgx.Tx) ([]Neighbour, error) {
	rows, err := tx.Query(ctx, `
		(SELECT t.slug, r.name, 'PUBLISHED', r.primary_color, r.secondary_color, r.accent_color, r.background_color
		   FROM theme_template t JOIN theme_template_revision r ON r.id = t.published_revision_id
		  WHERE t.status = 'PUBLISHED' ORDER BY t.created_at LIMIT 500)
		UNION ALL
		(SELECT t.slug, d.name, 'DRAFT', d.primary_color, d.secondary_color, d.accent_color, d.background_color
		   FROM theme_template t JOIN theme_template_draft d ON d.template_id = t.id
		  WHERE t.status = 'DRAFT' AND t.origin = 'import' ORDER BY t.created_at DESC LIMIT `+strconv.Itoa(ImportDraftsLimit)+`)`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	var out []Neighbour
	for rows.Next() {
		var n Neighbour
		if err := rows.Scan(&n.Slug, &n.Name, &n.Status, &n.Colors.Primary, &n.Colors.Secondary, &n.Colors.Accent, &n.Colors.Background); err != nil {
			return nil, err
		}
		out = append(out, n)
	}
	return out, rows.Err()
}

// Published returns the colours of a published theme by its slug.
func PublishedBySlug(ctx context.Context, tx pgx.Tx, slug string) (Neighbour, error) {
	var n Neighbour
	err := tx.QueryRow(ctx, `SELECT t.slug, r.name, 'PUBLISHED', r.primary_color, r.secondary_color, r.accent_color, r.background_color
		FROM theme_template t JOIN theme_template_revision r ON r.id = t.published_revision_id
		WHERE t.status = 'PUBLISHED' AND t.slug = $1`, slug).Scan(&n.Slug, &n.Name, &n.Status, &n.Colors.Primary, &n.Colors.Secondary, &n.Colors.Accent, &n.Colors.Background)
	if errors.Is(err, pgx.ErrNoRows) {
		return n, ErrNotFound
	}
	return n, err
}
