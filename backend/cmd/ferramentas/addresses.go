package main

// Addresses reserved after shops existed (decisions 0066 and 0067): this is asked before publishing a version that
// adds a route of the same name, which would hide the page of a shop at it. It only reads.

import (
	"context"
	"fmt"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/tenant"
)

func reservedAddresses(ctx context.Context) error {
	return platform(ctx, func(tx pgx.Tx) error {
		rows, err := tx.Query(ctx, `SELECT slug, display_name, 'em uso' FROM tenant WHERE slug = ANY($1)
			UNION ALL SELECT o.slug, t.display_name, 'antigo, ainda leva à loja' FROM tenant_old_slug o JOIN tenant t ON t.id = o.tenant_id WHERE o.slug = ANY($1)
			ORDER BY 1`, tenant.NewlyReserved)
		if err != nil {
			return err
		}
		var slug, name, how string
		found, err := pgx.ForEachRow(rows, []any{&slug, &name, &how}, func() error {
			fmt.Printf("/%s\t%s\t%s\n", slug, name, how)
			return nil
		})
		if err != nil {
			return err
		}
		if n := found.RowsAffected(); n > 0 {
			return fmt.Errorf("%d loja(s) usam um endereço reservado: resolva antes de publicar", n)
		}
		fmt.Println("nenhuma loja usa um endereço reservado")
		return nil
	})
}
