package regmonitor

import (
	"context"
	"errors"
	"io"
	"log/slog"
	"os"
	"path/filepath"
	"testing"
	"time"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/testdb"
)

func TestTheDailyRunHappensOnceADayAndObeysTheSwitches(t *testing.T) {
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
	dir := t.TempDir()
	if err := os.WriteFile(filepath.Join(dir, "a.json"), []byte(`[{"url":"https://www.gov.br/anvisa/x","title":"Norma de teste","body":"texto"}]`), 0o600); err != nil {
		t.Fatal(err)
	}
	quiet := slog.New(slog.NewTextHandler(io.Discard, nil))
	runs := func() (n int) {
		if err := admin.QueryRow(ctx, `SELECT count(*) FROM guide_monitor_run`).Scan(&n); err != nil {
			t.Fatal(err)
		}
		return n
	}
	due := func(at time.Time) bool {
		ok, err := Due(ctx, pool, at)
		if err != nil {
			t.Fatal(err)
		}
		return ok
	}
	// once runs the loop until it has looked once, and stops it.
	once := func(folder string) {
		ctx, cancel := context.WithTimeout(ctx, 2*time.Second)
		defer cancel()
		Daily(ctx, pool, folder, quiet)
	}

	// TestOneRunAtATime: while another program holds the run, this one reads nothing.
	if _, err := admin.Exec(ctx, `SELECT pg_advisory_lock(hashtext('regmonitor'))`); err != nil {
		t.Fatal(err)
	}
	if _, err := Run(ctx, pool, Fixtures{FS: os.DirFS(dir)}, 0); !errors.Is(err, ErrBusy) {
		t.Errorf("two at once: %v", err)
	}
	if _, err := admin.Exec(ctx, `SELECT pg_advisory_unlock(hashtext('regmonitor'))`); err != nil {
		t.Fatal(err)
	}
	t.Setenv("MC_FEATURE_GUIDE_MONITOR", "")
	once(dir)
	t.Setenv("MC_FEATURE_GUIDE_MONITOR", "on")
	once("") // no folder of fixtures: there is nothing it may read
	if runs() != 0 || !due(time.Now()) {
		t.Fatalf("ran while off: %d", runs())
	}
	once(dir)
	once(dir)
	if runs() != 1 {
		t.Fatalf("runs in one day: %d", runs())
	}
	if due(time.Now()) || !due(time.Now().Add(25*time.Hour)) {
		t.Error("the day of the run is not what bounds it")
	}
	if _, err := admin.Exec(ctx, `INSERT INTO platform_switch (feature, off) VALUES ('guide_monitor', true)
		ON CONFLICT (feature) DO UPDATE SET off = true`); err != nil {
		t.Fatal(err)
	}
	if due(time.Now().Add(25 * time.Hour)) {
		t.Error("the switch does not stop it")
	}
}
