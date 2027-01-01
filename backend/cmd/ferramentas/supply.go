package main

import (
	"context"
	"errors"
	"flag"
	"fmt"
	"os"
	"strconv"
	"time"

	"github.com/jackc/pgx/v5/pgxpool"

	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/identity"
	"criedoseujeito/api/internal/process"
	"criedoseujeito/api/internal/supply"
)

func appPool(ctx context.Context) (*pgxpool.Pool, error) {
	url, err := process.Env("MC_DATABASE_URL")
	if err != nil {
		return nil, err
	}
	return db.Open(ctx, url)
}

// supplierAdmin creates, suspends and approves suppliers (decision 0073): the moderation of the platform.
func supplierAdmin(ctx context.Context, args []string) error {
	const use = "use: ferramentas supplier add -email E -name N -city C -uf UF | suspend E | approve E"
	if len(args) < 2 {
		return errors.New(use)
	}
	pool, err := appPool(ctx)
	if err != nil {
		return err
	}
	defer pool.Close()
	switch args[0] {
	case "suspend", "approve":
		return supply.SetSupplier(ctx, pool, args[1], args[0] == "approve")
	case "add":
		flags := flag.NewFlagSet("supplier add", flag.ContinueOnError)
		email, name, city, uf := flags.String("email", "", ""), flags.String("name", "", ""), flags.String("city", "", ""), flags.String("uf", "", "")
		if err := flags.Parse(args[1:]); err != nil {
			return err
		}
		if err := identity.UsePepper(os.Getenv("MC_PASSWORD_PEPPER")); err != nil {
			return err
		}
		password, err := supply.NewSupplier(ctx, pool, *email, *name, *city, *uf)
		if err != nil {
			return err
		}
		fmt.Printf("fornecedor criado: %s\nsenha gerada (guarde agora, ela não será mostrada de novo): %s\n", *email, password)
		return nil
	}
	return errors.New(use)
}

// groupLot opens and cancels joint purchases (decision 0073).
func groupLot(ctx context.Context, args []string) error {
	const use = "use: ferramentas group-lot add -supplier E -item I -pack 5 -unit kg -price-cents N -min-packs N -days N -pickup T -terms T | cancel ID"
	if len(args) < 2 {
		return errors.New(use)
	}
	pool, err := appPool(ctx)
	if err != nil {
		return err
	}
	defer pool.Close()
	switch args[0] {
	case "cancel":
		return supply.CancelLot(ctx, pool, args[1])
	case "add":
		flags := flag.NewFlagSet("group-lot add", flag.ContinueOnError)
		supplier, item, pack, unit := flags.String("supplier", "", ""), flags.String("item", "", ""), flags.String("pack", "", ""), flags.String("unit", "", "")
		price, least, days := flags.String("price-cents", "", ""), flags.Int("min-packs", 0, ""), flags.Int("days", 7, "")
		pickup, terms := flags.String("pickup", "", ""), flags.String("terms", "", "")
		if err := flags.Parse(args[1:]); err != nil {
			return err
		}
		milli, kind, ok := supply.ParseAmount(*pack, *unit)
		cents, err := strconv.ParseInt(*price, 10, 64)
		if !ok || err != nil {
			return errors.New(use)
		}
		id, err := supply.NewLot(ctx, pool, *supplier, supply.Lot{Item: *item, Kind: kind, PackMilli: milli, PriceCents: cents, MinPacks: *least,
			ClosesAt: time.Now().AddDate(0, 0, *days), Pickup: *pickup, Terms: *terms})
		if err != nil {
			return err
		}
		fmt.Println("compra coletiva aberta:", id)
		return nil
	}
	return errors.New(use)
}
