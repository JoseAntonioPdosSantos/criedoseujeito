package main

import (
	"bytes"
	"context"
	"errors"
	"log/slog"
	"strings"
	"testing"
	"time"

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

func TestTheLoopRunsAtOnceRepeatsAfterAFailureAndStops(t *testing.T) {
	var out bytes.Buffer
	ctx, cancel := context.WithCancel(context.Background())
	runs := 0
	done := make(chan struct{})
	go func() {
		defer close(done)
		every(ctx, time.Millisecond, slog.New(slog.NewTextHandler(&out, nil)), "a sweep", func() error {
			runs++
			if runs == 3 {
				cancel()
				return errors.New("cut by the shutdown")
			}
			return errors.New("round " + strings.Repeat("x", runs))
		})
	}()
	select {
	case <-done:
	case <-time.After(5 * time.Second):
		t.Fatal("did not stop")
	}
	// A failure does not end it; the one that comes from stopping is not logged.
	if runs != 3 || strings.Count(out.String(), "a sweep") != 2 {
		t.Fatalf("runs %d, log %s", runs, out.String())
	}
}
