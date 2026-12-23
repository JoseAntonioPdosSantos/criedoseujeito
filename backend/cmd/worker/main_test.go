package main

import (
	"context"
	"testing"

	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/testdb"
)

func TestOnlyOneWorkerRunsOnADatabase(t *testing.T) {
	d := testdb.New(t)
	ctx := context.Background()
	pool, err := db.Open(ctx, d.App)
	if err != nil {
		t.Fatal(err)
	}
	defer pool.Close()
	release, err := onlyOne(ctx, pool)
	if err != nil {
		t.Fatal(err)
	}
	if _, err := onlyOne(ctx, pool); err == nil {
		t.Fatal("a second worker was let in")
	}
	release()
	again, err := onlyOne(ctx, pool)
	if err != nil {
		t.Fatalf("after the first one left: %v", err)
	}
	again()
}
