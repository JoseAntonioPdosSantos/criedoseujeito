package rfq_test

import (
	"context"
	"errors"
	"testing"
	"time"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/rfq"
	"criedoseujeito/api/internal/testdb"
)

func TestWhatOnePersonMayKeepAndPublishIsBounded(t *testing.T) {
	d := testdb.New(t)
	ctx := context.Background()
	pool, err := db.Open(ctx, d.App)
	if err != nil {
		t.Fatal(err)
	}
	defer pool.Close()
	admin, err := pgx.Connect(ctx, d.Admin)
	if err != nil {
		t.Fatal(err)
	}
	defer admin.Close(ctx)
	var account string
	if err := admin.QueryRow(ctx, `INSERT INTO customer_account (phone, name) VALUES ('+5581900000001', 'Pessoa') RETURNING id::text`).Scan(&account); err != nil {
		t.Fatal(err)
	}
	now := time.Now()
	request := rfq.Request{Category: "Bolo", Description: "Tema jardim", City: "Olinda", UF: "PE",
		Day: now.AddDate(0, 0, 10).Format("2006-01-02"), Quantity: 1}
	drafts := []string{}
	for range rfq.MaxDrafts {
		id, err := rfq.Create(ctx, pool, account, request, now)
		if err != nil {
			t.Fatal(err)
		}
		drafts = append(drafts, id)
	}
	if _, err := rfq.Create(ctx, pool, account, request, now); !errors.Is(err, rfq.ErrQuota) {
		t.Fatalf("drafts without end: %v", err)
	}
	for _, id := range drafts[:rfq.MaxOpen] {
		if err := rfq.Publish(ctx, pool, account, id, now); err != nil {
			t.Fatal(err)
		}
	}
	if err := rfq.Publish(ctx, pool, account, drafts[rfq.MaxOpen], now); !errors.Is(err, rfq.ErrQuota) {
		t.Fatalf("open at once: %v", err)
	}
	// Closing makes room, but not past the day's publications.
	published := rfq.MaxOpen
	for i := 0; published < rfq.MaxPerDay; i++ {
		if err := rfq.Close(ctx, pool, account, drafts[i]); err != nil {
			t.Fatal(err)
		}
		if err := rfq.Publish(ctx, pool, account, drafts[published], now); err != nil {
			t.Fatal(err)
		}
		published++
	}
	if err := rfq.Close(ctx, pool, account, drafts[published-1]); err != nil {
		t.Fatal(err)
	}
	if err := rfq.Publish(ctx, pool, account, drafts[published], now); !errors.Is(err, rfq.ErrQuota) {
		t.Fatalf("past the day's limit: %v", err)
	}
}
