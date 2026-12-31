package branding

import (
	"context"
	"slices"

	"github.com/jackc/pgx/v5"
)

// The structure of the shop's public page (decision 0056). A template only arranges the same page: it is
// not a colour, has no route or rule of its own, and a shop can only pick one of these.
const (
	TemplateClassic   = "classic" // the page shops had before the templates
	TemplateAtelier   = "atelier"
	TemplateGallery   = "gallery"
	TemplateEssential = "essential"
	TemplateStudio    = "studio"
)

var templates = []string{TemplateClassic, TemplateAtelier, TemplateGallery, TemplateEssential, TemplateStudio}

// ValidTemplate says whether this is a template the page knows how to draw.
func ValidTemplate(s string) bool { return slices.Contains(templates, s) }

// Template is what the page draws: the config's choice, or the shop's default when it chose none, or
// one the platform no longer knows. Classic is the last resort.
func Template(c Config, fallback string) string {
	if ValidTemplate(c.Template) {
		return c.Template
	}
	if ValidTemplate(fallback) {
		return fallback
	}
	return TemplateClassic
}

// DefaultTemplate is the template of the shop of this transaction while it chooses none.
func DefaultTemplate(ctx context.Context, tx pgx.Tx) (string, error) {
	var s string
	err := tx.QueryRow(ctx, `SELECT storefront_default FROM tenant WHERE id = nullif(current_setting('app.tenant_id', true), '')::uuid`).Scan(&s)
	return s, err
}
