package main

// The platform's side of the access by assistants (decision 0066): which applications may ask, and what is turned
// off at once. Neither command shows or creates a credential.

import (
	"context"
	"errors"
	"flag"
	"fmt"
	"strings"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/mcpauth"
	"criedoseujeito/api/internal/process"
)

func platform(ctx context.Context, fn func(pgx.Tx) error) error {
	url, err := process.Env("MC_DATABASE_URL")
	if err != nil {
		return err
	}
	pool, err := db.Open(ctx, url)
	if err != nil {
		return err
	}
	defer pool.Close()
	return db.PlatformTx(ctx, pool, fn)
}

const clientUse = "use: ferramentas mcp-client add -name NOME -redirect URL[,URL] | list | disable ID"

func mcpClient(ctx context.Context, args []string) error {
	if len(args) == 0 {
		return errors.New(clientUse)
	}
	switch args[0] {
	case "add":
		flags := flag.NewFlagSet("mcp-client add", flag.ContinueOnError)
		name := flags.String("name", "", "name shown to who consents")
		redirect := flags.String("redirect", "", "redirect addresses, comma separated")
		if err := flags.Parse(args[1:]); err != nil {
			return err
		}
		return platform(ctx, func(tx pgx.Tx) error {
			id, err := mcpauth.RegisterClient(ctx, tx, *name, strings.Split(*redirect, ","))
			if err != nil {
				return err
			}
			fmt.Println("client_id:", id)
			return nil
		})
	case "list":
		return platform(ctx, func(tx pgx.Tx) error {
			rows, err := tx.Query(ctx, `SELECT id, name, array_to_string(redirect_uris, ' '), disabled_at IS NOT NULL FROM mcp_client ORDER BY created_at`)
			if err != nil {
				return err
			}
			var id, name, uris string
			var off bool
			_, err = pgx.ForEachRow(rows, []any{&id, &name, &uris, &off}, func() error {
				state := "ativo"
				if off {
					state = "desligado"
				}
				fmt.Printf("%s\t%s\t%s\t%s\n", id, name, state, uris)
				return nil
			})
			return err
		})
	case "disable":
		if len(args) != 2 {
			return errors.New(clientUse)
		}
		return platform(ctx, func(tx pgx.Tx) error {
			tag, err := tx.Exec(ctx, `UPDATE mcp_client SET disabled_at = now() WHERE id = $1 AND disabled_at IS NULL`, args[1])
			if err == nil && tag.RowsAffected() == 0 {
				return errors.New("no active application with this id")
			}
			return err
		})
	}
	return errors.New(clientUse)
}

const blockUse = "use: ferramentas mcp-block on|off all | shop SLUG | client ID | tool NAME [reason]; ferramentas mcp-block list"

func mcpBlock(ctx context.Context, args []string) error {
	if len(args) == 1 && args[0] == "list" {
		return platform(ctx, func(tx pgx.Tx) error {
			rows, err := tx.Query(ctx, `SELECT kind, value, reason, created_at::text FROM mcp_block ORDER BY created_at`)
			if err != nil {
				return err
			}
			var kind, value, reason, at string
			_, err = pgx.ForEachRow(rows, []any{&kind, &value, &reason, &at}, func() error {
				fmt.Printf("%s\t%s\t%s\t%s\n", strings.ToLower(kind), value, at, reason)
				return nil
			})
			return err
		})
	}
	if len(args) < 2 || args[0] != "on" && args[0] != "off" {
		return errors.New(blockUse)
	}
	kind, rest := strings.ToUpper(args[1]), args[2:]
	value := ""
	switch kind {
	case "ALL":
	case "SHOP", "CLIENT", "TOOL":
		if len(rest) == 0 {
			return errors.New(blockUse)
		}
		value, rest = rest[0], rest[1:]
	default:
		return errors.New(blockUse)
	}
	return platform(ctx, func(tx pgx.Tx) error {
		if kind == "SHOP" {
			if err := tx.QueryRow(ctx, `SELECT id::text FROM tenant WHERE slug = $1`, value).Scan(&value); err != nil {
				return fmt.Errorf("no shop at this address: %w", err)
			}
		}
		if args[0] == "off" {
			_, err := tx.Exec(ctx, `DELETE FROM mcp_block WHERE kind = $1 AND value = $2`, kind, value)
			return err
		}
		_, err := tx.Exec(ctx, `INSERT INTO mcp_block (kind, value, reason) VALUES ($1, $2, $3) ON CONFLICT (kind, value) DO NOTHING`,
			kind, value, strings.Join(rest, " "))
		return err
	})
}
