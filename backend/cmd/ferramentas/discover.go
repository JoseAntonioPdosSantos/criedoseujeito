package main

// The platform's moderation of the search between shops (decision 0067): a shop taken out of the search keeps its
// own page, which has its own rules.

import (
	"context"
	"errors"
	"fmt"
	"strings"

	"github.com/jackc/pgx/v5"
)

const discoverUse = "use: ferramentas discover hold SLUG [motivo] | release SLUG | list"

func discoverAdmin(ctx context.Context, args []string) error {
	if len(args) == 1 && args[0] == "list" {
		return platform(ctx, func(tx pgx.Tx) error {
			rows, err := tx.Query(ctx, `SELECT t.slug, h.reason, h.created_at::text FROM discovery_hold h JOIN tenant t ON t.id = h.tenant_id ORDER BY h.created_at`)
			if err != nil {
				return err
			}
			var slug, reason, at string
			_, err = pgx.ForEachRow(rows, []any{&slug, &reason, &at}, func() error {
				fmt.Printf("%s\t%s\t%s\n", slug, at, reason)
				return nil
			})
			return err
		})
	}
	if len(args) < 2 || args[0] != "hold" && args[0] != "release" {
		return errors.New(discoverUse)
	}
	return platform(ctx, func(tx pgx.Tx) error {
		var id string
		if err := tx.QueryRow(ctx, `SELECT id::text FROM tenant WHERE slug = $1`, args[1]).Scan(&id); err != nil {
			return fmt.Errorf("no shop at this address: %w", err)
		}
		if args[0] == "release" {
			_, err := tx.Exec(ctx, `DELETE FROM discovery_hold WHERE tenant_id = $1`, id)
			return err
		}
		_, err := tx.Exec(ctx, `INSERT INTO discovery_hold (tenant_id, reason) VALUES ($1, $2) ON CONFLICT (tenant_id) DO UPDATE SET reason = $2`,
			id, strings.Join(args[2:], " "))
		return err
	})
}
