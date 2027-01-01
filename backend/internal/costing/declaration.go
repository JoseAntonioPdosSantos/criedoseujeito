package costing

import (
	"context"
	"errors"

	"github.com/jackc/pgx/v5"
)

// Declaration is what only the shop can say about the cost of a product: that it has no base cost, and what
// happens with packaging. Nothing declared is a pending, never a zero.
type Declaration struct {
	ProductID string `json:"productId"`
	Base      string `json:"base"`      // "" or "not_applicable"
	Packaging string `json:"packaging"` // "", "required", "included" or "not_applicable"
	Revision  int    `json:"revision"`
}

// Declarations are the shop's, by product.
func Declarations(ctx context.Context, tx pgx.Tx) (map[string]Declaration, error) {
	rows, err := tx.Query(ctx, `SELECT product_id, base, packaging, revision FROM cost_product`)
	if err != nil {
		return nil, err
	}
	out := map[string]Declaration{}
	var d Declaration
	_, err = pgx.ForEachRow(rows, []any{&d.ProductID, &d.Base, &d.Packaging, &d.Revision}, func() error {
		out[d.ProductID] = d
		return nil
	})
	return out, err
}

// SaveDeclaration creates or changes it. in.Revision is the one read (0 while there is none).
func SaveDeclaration(ctx context.Context, tx pgx.Tx, actor string, in Declaration) (Declaration, error) {
	if err := Lock(ctx, tx, true); err != nil {
		return in, err
	}
	switch {
	case in.ProductID == "" || len(in.ProductID) > 80:
		return in, bad("productId", "Escolha o produto")
	case in.Base != "" && in.Base != "not_applicable":
		return in, bad("base", "Escolha uma das opções do custo da base")
	case in.Packaging != "" && in.Packaging != "required" && in.Packaging != "included" && in.Packaging != "not_applicable":
		return in, bad("packaging", "Escolha uma das opções de embalagem")
	}
	var rev int
	err := tx.QueryRow(ctx, `SELECT revision FROM cost_product WHERE product_id = $1 FOR UPDATE`, in.ProductID).Scan(&rev)
	if err != nil && !errors.Is(err, pgx.ErrNoRows) {
		return in, err
	}
	if in.Revision != rev {
		return in, ErrChanged
	}
	in.Revision = rev + 1
	_, err = tx.Exec(ctx, `
		INSERT INTO cost_product (tenant_id, product_id, base, packaging, revision, updated_by)
		VALUES (nullif(current_setting('app.tenant_id', true), '')::uuid, $1, $2, $3, $4, nullif($5, '')::uuid)
		ON CONFLICT (tenant_id, product_id) DO UPDATE SET base = $2, packaging = $3, revision = $4, updated_at = now(), updated_by = nullif($5, '')::uuid`,
		in.ProductID, in.Base, in.Packaging, in.Revision, actor)
	return in, err
}
