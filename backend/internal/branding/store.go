package branding

import (
	"context"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"errors"
	"log/slog"
	"time"

	"criedoseujeito/api/internal/photos"

	"github.com/jackc/pgx/v5"
)

var (
	ErrConflict  = errors.New("branding: the draft changed")
	ErrNotFound  = errors.New("branding: not found")
	ErrImage     = errors.New("branding: not a usable image")
	ErrTooMany   = errors.New("branding: too many images")
	ErrNoVersion = errors.New("branding: no such version")
)

// InvalidError carries the findings that stopped a save or a publication.
type InvalidError struct{ Findings []Finding }

func (e *InvalidError) Error() string { return "branding: invalid identity" }

const (
	maxAssets = 30
	logoEdge  = 1200
	iconEdge  = 256
	// MaxUpload is the largest image file taken from the browser.
	MaxUpload = 5 << 20
)

// Draft is the working copy; Revision grows with each save (optimistic lock).
type Draft struct {
	Revision  int       `json:"revision"`
	Config    Config    `json:"config"`
	UpdatedAt time.Time `json:"updatedAt"`
}

// Revision is one published version, immutable.
type Revision struct {
	Version       int       `json:"version"`
	Config        Config    `json:"config"`
	SourceVersion *int      `json:"sourceVersion,omitempty"`
	PublishedAt   time.Time `json:"publishedAt"`
	PublishedBy   string    `json:"publishedBy,omitempty"`
}

func readConfig(raw []byte) Config {
	var c Config
	if json.Unmarshal(raw, &c) != nil {
		return Config{}.Normalize()
	}
	if c.Template != "" && !ValidTemplate(c.Template) {
		// Stored by a version that knew more templates: the shop falls back to its default.
		slog.Warn("branding: unknown storefront template ignored")
		c.Template = ""
	}
	return c.Normalize()
}

// Published is the shop's current identity, or nil when it never published one.
func Published(ctx context.Context, tx pgx.Tx) (*Revision, error) {
	var r Revision
	var raw []byte
	err := tx.QueryRow(ctx, `
		SELECT r.version, r.config, r.source_version, r.published_at, coalesce(u.email, '')
		FROM brand_revision r LEFT JOIN app_user u ON u.id = r.created_by
		ORDER BY r.version DESC LIMIT 1`).Scan(&r.Version, &raw, &r.SourceVersion, &r.PublishedAt, &r.PublishedBy)
	if errors.Is(err, pgx.ErrNoRows) {
		return nil, nil
	}
	if err != nil {
		return nil, err
	}
	r.Config = readConfig(raw)
	return &r, nil
}

// GetDraft returns the working copy. A shop that never edited has none: the
// answer is revision 0 with the published config (or an empty one).
func GetDraft(ctx context.Context, tx pgx.Tx) (Draft, error) {
	var d Draft
	var raw []byte
	err := tx.QueryRow(ctx, `SELECT revision, config, updated_at FROM brand_draft`).Scan(&d.Revision, &raw, &d.UpdatedAt)
	if err == nil {
		d.Config = readConfig(raw)
		return d, nil
	}
	if !errors.Is(err, pgx.ErrNoRows) {
		return d, err
	}
	pub, err := Published(ctx, tx)
	if err != nil {
		return d, err
	}
	d.Config = Config{}.Normalize()
	if pub != nil {
		d.Config = pub.Config
	}
	return d, nil
}

func structural(c Config) error {
	// Saving a draft only refuses what is not well formed; contrast and the rest
	// are shown in the editor and stop publishing instead.
	if f := c.format(); len(f) > 0 {
		return &InvalidError{f}
	}
	return nil
}

// checkAssets makes sure each image belongs to this shop (row level security
// hides the others) and has the right kind.
func checkAssets(ctx context.Context, tx pgx.Tx, c Config) error {
	for _, x := range []struct {
		id   *string
		kind string
		f    string
	}{{c.Identity.LogoAssetID, "LOGO", "identity.logoAssetId"}, {c.Identity.IconAssetID, "ICON", "identity.iconAssetId"}} {
		if x.id == nil {
			continue
		}
		var n int
		if err := tx.QueryRow(ctx, `SELECT count(*) FROM brand_asset WHERE id::text = $1 AND kind = $2`, *x.id, x.kind).Scan(&n); err != nil {
			return err
		}
		if n == 0 {
			return &InvalidError{[]Finding{{x.f, "error", "Imagem não encontrada: envie o arquivo de novo."}}}
		}
	}
	return nil
}

// SaveDraft replaces the working copy. expected is the revision the editor saw.
func SaveDraft(ctx context.Context, tx pgx.Tx, userID string, expected int, c Config) (Draft, error) {
	c = c.Normalize()
	if err := structural(c); err != nil {
		return Draft{}, err
	}
	if err := checkAssets(ctx, tx, c); err != nil {
		return Draft{}, err
	}
	raw, _ := json.Marshal(c)
	var d Draft
	if expected == 0 {
		err := tx.QueryRow(ctx, `
			INSERT INTO brand_draft (tenant_id, revision, config, updated_by) VALUES (nullif(current_setting('app.tenant_id', true), '')::uuid, 1, $1, nullif($2, '')::uuid)
			ON CONFLICT (tenant_id) DO NOTHING RETURNING revision, updated_at`, raw, userID).Scan(&d.Revision, &d.UpdatedAt)
		if errors.Is(err, pgx.ErrNoRows) {
			return Draft{}, ErrConflict
		}
		d.Config = c
		return d, err
	}
	err := tx.QueryRow(ctx, `
		UPDATE brand_draft SET config = $1, revision = revision + 1, updated_by = nullif($2, '')::uuid, updated_at = now()
		WHERE revision = $3 RETURNING revision, updated_at`, raw, userID, expected).Scan(&d.Revision, &d.UpdatedAt)
	if errors.Is(err, pgx.ErrNoRows) {
		return Draft{}, ErrConflict
	}
	d.Config = c
	return d, err
}

// Check runs the full validation of the draft, assets included.
func Check(ctx context.Context, tx pgx.Tx, c Config) ([]Finding, error) {
	c = c.Normalize()
	out := c.Validate()
	if err := checkAssets(ctx, tx, c); err != nil {
		var inv *InvalidError
		if errors.As(err, &inv) {
			return append(out, inv.Findings...), nil
		}
		return nil, err
	}
	return out, nil
}

// Publish turns the draft the editor saw into the shop's current identity.
// If someone saved in between (revision moved) nothing is published.
func Publish(ctx context.Context, tx pgx.Tx, userID string, expected int) (Revision, error) {
	var raw []byte
	var rev int
	err := tx.QueryRow(ctx, `SELECT revision, config FROM brand_draft FOR UPDATE`).Scan(&rev, &raw)
	if errors.Is(err, pgx.ErrNoRows) {
		return Revision{}, ErrNotFound
	}
	if err != nil {
		return Revision{}, err
	}
	if rev != expected {
		return Revision{}, ErrConflict
	}
	c := readConfig(raw)
	findings, err := Check(ctx, tx, c)
	if err != nil {
		return Revision{}, err
	}
	if Blocked(findings) {
		return Revision{}, &InvalidError{findings}
	}
	return insertRevision(ctx, tx, userID, c, nil)
}

func insertRevision(ctx context.Context, tx pgx.Tx, userID string, c Config, source *int) (Revision, error) {
	// One publication at a time per shop: the draft row is locked by the caller,
	// and the unique (tenant, version) refuses a duplicate anyway.
	raw, _ := json.Marshal(c)
	r := Revision{Config: c, SourceVersion: source}
	err := tx.QueryRow(ctx, `
		INSERT INTO brand_revision (tenant_id, version, schema_version, config, source_version, created_by)
		SELECT nullif(current_setting('app.tenant_id', true), '')::uuid, coalesce(max(version), 0) + 1, $1, $2, $3, $4 FROM brand_revision
		RETURNING version, published_at`, SchemaVersion, raw, source, userID).Scan(&r.Version, &r.PublishedAt)
	return r, err
}

// Revisions lists the history, newest first.
func Revisions(ctx context.Context, tx pgx.Tx, limit int) ([]Revision, error) {
	rows, err := tx.Query(ctx, `
		SELECT r.version, r.config, r.source_version, r.published_at, coalesce(u.email, '')
		FROM brand_revision r LEFT JOIN app_user u ON u.id = r.created_by
		ORDER BY r.version DESC LIMIT $1`, limit)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	out := []Revision{}
	for rows.Next() {
		var r Revision
		var raw []byte
		if err := rows.Scan(&r.Version, &raw, &r.SourceVersion, &r.PublishedAt, &r.PublishedBy); err != nil {
			return nil, err
		}
		r.Config = readConfig(raw)
		out = append(out, r)
	}
	return out, rows.Err()
}

// Restore publishes a new revision with the config of an older one and makes it
// the draft too. The old revision stays as it was.
func Restore(ctx context.Context, tx pgx.Tx, userID string, version int) (Revision, error) {
	var raw []byte
	err := tx.QueryRow(ctx, `SELECT config FROM brand_revision WHERE version = $1`, version).Scan(&raw)
	if errors.Is(err, pgx.ErrNoRows) {
		return Revision{}, ErrNoVersion
	}
	if err != nil {
		return Revision{}, err
	}
	c := readConfig(raw)
	if _, err := tx.Exec(ctx, `
		INSERT INTO brand_draft (tenant_id, revision, config, updated_by) VALUES (nullif(current_setting('app.tenant_id', true), '')::uuid, 1, $1, $2)
		ON CONFLICT (tenant_id) DO UPDATE SET config = $1, revision = brand_draft.revision + 1, updated_by = $2, updated_at = now()`,
		raw, userID); err != nil {
		return Revision{}, err
	}
	return insertRevision(ctx, tx, userID, c, &version)
}

// Reset empties the draft (every colour back to the institutional one, no
// logo); the template of the shop page is structure, not colour, and stays. It is not published: the shop reviews it and publishes when ready.
func Reset(ctx context.Context, tx pgx.Tx, userID string, expected int) (Draft, error) {
	cur, err := GetDraft(ctx, tx)
	if err != nil {
		return Draft{}, err
	}
	name := cur.Config.Identity.DisplayName
	c := Config{Identity: Identity{DisplayName: name}, Template: cur.Config.Template}.Normalize()
	return SaveDraft(ctx, tx, userID, expected, c)
}

// Asset is a stored image.
type Asset struct {
	ID     string `json:"assetId"`
	Kind   string `json:"kind"`
	Width  int    `json:"width"`
	Height int    `json:"height"`
	Bytes  []byte `json:"-"`
}

// PutAsset cleans an uploaded logo or icon and stores it for the shop. What is
// kept is a re-encoded PNG: the original bytes, with their metadata and any
// active content, are never stored or served.
func PutAsset(ctx context.Context, tx pgx.Tx, userID, kind string, data []byte) (Asset, error) {
	edge := logoEdge
	if kind == "ICON" {
		edge = iconEdge
	} else if kind != "LOGO" {
		return Asset{}, ErrImage
	}
	var n int
	if err := tx.QueryRow(ctx, `SELECT count(*) FROM brand_asset`).Scan(&n); err != nil {
		return Asset{}, err
	}
	if n >= maxAssets {
		return Asset{}, ErrTooMany
	}
	clean, w, h, err := photos.Mark(data, edge)
	if err != nil {
		return Asset{}, ErrImage
	}
	sum := sha256.Sum256(clean)
	a := Asset{Kind: kind, Width: w, Height: h}
	err = tx.QueryRow(ctx, `
		INSERT INTO brand_asset (tenant_id, kind, content_type, width, height, bytes, digest, created_by)
		VALUES (nullif(current_setting('app.tenant_id', true), '')::uuid, $1, 'image/png', $2, $3, $4, $5, nullif($6, '')::uuid) RETURNING id::text`,
		kind, w, h, clean, hex.EncodeToString(sum[:]), userID).Scan(&a.ID)
	return a, err
}

// ReadAsset returns an image of the shop, the ones still in a draft included.
func ReadAsset(ctx context.Context, tx pgx.Tx, id string) (Asset, error) {
	if !assetID.MatchString(id) {
		return Asset{}, ErrNotFound
	}
	var a Asset
	err := tx.QueryRow(ctx, `SELECT id::text, kind, width, height, bytes FROM brand_asset WHERE id::text = $1`, id).
		Scan(&a.ID, &a.Kind, &a.Width, &a.Height, &a.Bytes)
	if errors.Is(err, pgx.ErrNoRows) {
		return Asset{}, ErrNotFound
	}
	return a, err
}

// ReadPublishedAsset serves the public: only an image the current revision uses.
func ReadPublishedAsset(ctx context.Context, tx pgx.Tx, id string) (Asset, error) {
	pub, err := Published(ctx, tx)
	if err != nil {
		return Asset{}, err
	}
	if pub == nil || !uses(pub.Config, id) {
		return Asset{}, ErrNotFound
	}
	return ReadAsset(ctx, tx, id)
}

func uses(c Config, id string) bool {
	return (c.Identity.LogoAssetID != nil && *c.Identity.LogoAssetID == id) || (c.Identity.IconAssetID != nil && *c.Identity.IconAssetID == id)
}

// View is what a screen needs to draw an identity.
type View struct {
	SchemaVersion int               `json:"schemaVersion"`
	Revision      int               `json:"revision"`
	DisplayName   string            `json:"displayName"`
	LogoURL       *string           `json:"logoUrl"`
	LogoShape     string            `json:"logoShape"`
	LogoHideName  bool              `json:"logoHideName"`
	IconURL       *string           `json:"iconUrl"`
	Colors        Colors            `json:"colors"`
	Tokens        map[string]string `json:"tokens"`
	// Management is only filled for the shop's own panel.
	Management *Management `json:"management,omitempty"`
}

// Project builds the view of a revision. assetBase is where the images are
// served for this audience; the version is in the URL so a new logo is never cached.
func Project(r *Revision, assetBase string, withManagement bool) View {
	v := View{SchemaVersion: SchemaVersion, Tokens: Resolve(Config{}).Tokens, Colors: Config{}.effective(), LogoShape: ShapeCircle}
	if r == nil {
		return v
	}
	c := r.Config
	v.Revision, v.DisplayName, v.Colors, v.Tokens = r.Version, c.Identity.DisplayName, c.effective(), Resolve(c).Tokens
	url := func(id *string) *string {
		if id == nil {
			return nil
		}
		u := assetBase + *id + "?v=" + itoa(r.Version)
		return &u
	}
	v.LogoURL, v.IconURL = url(c.Identity.LogoAssetID), url(c.Identity.IconAssetID)
	v.LogoShape, v.LogoHideName = Shape(c.Identity.LogoShape), c.Identity.LogoHideName
	if withManagement {
		m := c.Management
		v.Management = &m
	}
	return v
}

func itoa(n int) string {
	b, _ := json.Marshal(n)
	return string(b)
}
