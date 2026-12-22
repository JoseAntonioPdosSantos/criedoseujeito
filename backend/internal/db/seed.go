package db

import (
	"context"
	"encoding/json"
	"fmt"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/product"
)

// seedLibrary puts the platform's initial models in the library, and brings a
// newer version of a model the program ships. A model the administration has
// edited is never touched.
func seedLibrary(ctx context.Context, conn *pgx.Conn) error {
	list, err := product.Templates()
	if err != nil {
		return err
	}
	return pgx.BeginFunc(ctx, conn, func(tx pgx.Tx) error {
		for _, t := range list {
			def, err := json.Marshal(t.Type)
			if err != nil {
				return err
			}
			tag, err := tx.Exec(ctx, `
				INSERT INTO product_template (key, name, summary, commercial, position, active, version, definition)
				VALUES ($1, $2, $3, $4, $5, true, $6, $7)
				ON CONFLICT (key) DO UPDATE SET name = EXCLUDED.name, summary = EXCLUDED.summary, commercial = EXCLUDED.commercial,
				       version = EXCLUDED.version, definition = EXCLUDED.definition, updated_at = now()
				 WHERE product_template.updated_by IS NULL AND product_template.version < EXCLUDED.version`,
				t.Key, t.Name, t.Summary, t.Commercial, t.Position, t.Version, def)
			if err != nil {
				return fmt.Errorf("seed %s: %w", t.Key, err)
			}
			if tag.RowsAffected() == 1 {
				if _, err := tx.Exec(ctx, `
					INSERT INTO product_template_version (key, version, name, summary, commercial, position, active, definition)
					VALUES ($1, $2, $3, $4, $5, $6, true, $7) ON CONFLICT (key, version) DO NOTHING`,
					t.Key, t.Version, t.Name, t.Summary, t.Commercial, t.Position, def); err != nil {
					return err
				}
			}
		}
		return nil
	})
}
