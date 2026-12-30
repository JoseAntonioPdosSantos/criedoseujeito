package catalog

import (
	"context"
	"errors"

	"github.com/jackc/pgx/v5"
)

// ErrTemplateChanged means someone saved the model after the version the editor saw.
var ErrTemplateChanged = errors.New("catalog: the model changed")

// TemplateInput is a model of the global library as the platform saves it.
type TemplateInput struct {
	Key, Name, Summary, Commercial string
	Segment                        string // empty keeps the model's (a new one goes to the first segment, confectionery)
	Position                       int
	Active                         bool
	Definition                     []byte
	Expected                       int    // the version the editor saw; 0 for a new model
	By                             string // the administrator
}

// SaveTemplate writes a model and keeps the version it replaces (versions never change
// once written). It returns the new version, or ErrTemplateChanged when the model moved
// on since Expected. The caller runs it with the platform role.
func SaveTemplate(ctx context.Context, tx pgx.Tx, in TemplateInput) (int, error) {
	var current int
	err := tx.QueryRow(ctx, `SELECT version FROM product_template WHERE key = $1 FOR UPDATE`, in.Key).Scan(&current)
	next := 1
	switch {
	case errors.Is(err, pgx.ErrNoRows):
		if in.Expected != 0 {
			return 0, ErrTemplateChanged
		}
		if _, err := tx.Exec(ctx, `INSERT INTO product_template (key, name, summary, commercial, position, active, version, definition, updated_by)
			VALUES ($1, $2, $3, $4, $5, $6, 1, $7::jsonb, $8::uuid)`,
			in.Key, in.Name, in.Summary, in.Commercial, in.Position, in.Active, in.Definition, in.By); err != nil {
			return 0, err
		}
		if err := setSegment(ctx, tx, in); err != nil {
			return 0, err
		}
	case err != nil:
		return 0, err
	default:
		if current != in.Expected {
			return 0, ErrTemplateChanged
		}
		next = current + 1
		if _, err := tx.Exec(ctx, `UPDATE product_template SET name = $2, summary = $3, commercial = $4, position = $5, active = $6,
			version = $7, definition = $8::jsonb, updated_at = now(), updated_by = $9::uuid WHERE key = $1`,
			in.Key, in.Name, in.Summary, in.Commercial, in.Position, in.Active, next, in.Definition, in.By); err != nil {
			return 0, err
		}
		if err := setSegment(ctx, tx, in); err != nil {
			return 0, err
		}
	}
	_, err = tx.Exec(ctx, `INSERT INTO product_template_version (key, version, name, summary, commercial, position, active, definition, created_by)
		VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb, $9::uuid)`,
		in.Key, next, in.Name, in.Summary, in.Commercial, in.Position, in.Active, in.Definition, in.By)
	return next, err
}

// setSegment files the model. The segment only says who is offered the model; it is not part of its versions.
func setSegment(ctx context.Context, tx pgx.Tx, in TemplateInput) error {
	if in.Segment == "" {
		return nil
	}
	_, err := tx.Exec(ctx, `UPDATE product_template SET segment_key = $2 WHERE key = $1`, in.Key, in.Segment)
	return err
}
