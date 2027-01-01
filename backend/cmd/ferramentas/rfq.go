package main

import (
	"context"
	"errors"

	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/process"
	"criedoseujeito/api/internal/rfq"
)

// rfqHold takes a request for a quote out of sight (decision 0071), for moderation.
func rfqHold(ctx context.Context, args []string) error {
	if len(args) != 1 {
		return errors.New("usage: rfq-hold <id do pedido de orçamento>")
	}
	url, err := process.Env("MC_DATABASE_URL")
	if err != nil {
		return err
	}
	pool, err := db.Open(ctx, url)
	if err != nil {
		return err
	}
	defer pool.Close()
	return rfq.Hold(ctx, pool, args[0])
}
