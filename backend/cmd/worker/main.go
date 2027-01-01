// Command worker keeps the shops' WhatsApp sessions, answers their messages and applies the time limits on
// personal data. Only one may run for a database (decision 0038): the API reaches it through a local socket,
// and can be restarted or published again without dropping a session.
package main

import (
	"context"
	"criedoseujeito/api/internal/contracts"
	"criedoseujeito/api/internal/mailer"
	"criedoseujeito/api/internal/personal"
	"errors"
	"fmt"
	"log/slog"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/jackc/pgx/v5/pgxpool"

	"criedoseujeito/api/internal/attendance"
	"criedoseujeito/api/internal/chat"
	"criedoseujeito/api/internal/connect"
	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/feature"
	"criedoseujeito/api/internal/growth"
	"criedoseujeito/api/internal/intelligence"
	"criedoseujeito/api/internal/phoneproof"
	"criedoseujeito/api/internal/photos"
	"criedoseujeito/api/internal/process"
	"criedoseujeito/api/internal/protect"
	"criedoseujeito/api/internal/registry"
	"criedoseujeito/api/internal/regmonitor"
	"criedoseujeito/api/internal/retention"
	"criedoseujeito/api/internal/rfq"
	"criedoseujeito/api/internal/safety"
	"criedoseujeito/api/internal/shoplife"
	"criedoseujeito/api/internal/supply"
	"criedoseujeito/api/internal/whatsapp/rpc"
	"criedoseujeito/api/internal/whatsapp/sessions"
)

func main() {
	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()
	if err := run(ctx); err != nil {
		fmt.Fprintln(os.Stderr, "worker:", err)
		os.Exit(1)
	}
}

// onlyOne holds a lock in the database for as long as the program lives: two workers would open the same
// sessions, and a shop would answer twice.
func onlyOne(ctx context.Context, pool *pgxpool.Pool) (release func(), err error) {
	conn, err := pool.Acquire(ctx)
	if err != nil {
		return nil, err
	}
	var got bool
	if err := conn.QueryRow(ctx, `SELECT pg_try_advisory_lock(hashtextextended('criedoseujeito.worker', 0))`).Scan(&got); err != nil {
		conn.Release()
		return nil, err
	}
	if !got {
		conn.Release()
		return nil, errors.New("another worker is already running on this database")
	}
	// The lock is given up before the connection is closed: the database drops it by itself only a moment after,
	// and the next worker would be turned away. The connection is closed, not given back.
	return func() {
		c := conn.Hijack()
		_, _ = c.Exec(context.Background(), `SELECT pg_advisory_unlock_all()`)
		_ = c.Close(context.Background())
	}, nil
}

// every runs a task now and then at each interval, until ctx ends. A failure is logged and the next round tries again.
func every(ctx context.Context, interval time.Duration, log *slog.Logger, what string, task func() error) {
	for {
		if err := task(); err != nil && ctx.Err() == nil {
			log.Error(what, "error", err)
		}
		select {
		case <-ctx.Done():
			return
		case <-time.After(interval):
		}
	}
}

func run(ctx context.Context) error {
	url, err := process.Env("MC_DATABASE_URL")
	if err != nil {
		return err
	}
	chatURL, err := process.Env("MC_CHAT_DATABASE_URL")
	if err != nil {
		return err
	}
	key, err := process.Env("MC_LINK_KEY")
	if err != nil {
		return err
	}
	publicURL, err := process.Env("MC_PUBLIC_URL")
	if err != nil {
		return err
	}
	pool, err := db.Open(ctx, url)
	if err != nil {
		return err
	}
	defer pool.Close()
	release, err := onlyOne(ctx, pool)
	if err != nil {
		return err
	}
	defer release()
	log := process.Logger()
	links, err := attendance.New(pool, key, publicURL)
	if err != nil {
		return err
	}
	wa, err := sessions.New(ctx, chatURL, pool, chat.New(pool, links).Handle, log)
	if err != nil {
		return err
	}
	defer wa.Close()
	// The platform's own number proves phones (decision 0060): no shop, no menu.
	wa.SetPlatform(phoneproof.New(pool, links.Vault).Handle)
	if err := wa.Start(ctx); err != nil {
		return err
	}
	store, err := photos.NewStore(process.UploadDir())
	if err != nil {
		return err
	}
	// Time limits on personal data: now, and every few hours.
	go retention.Run(ctx, pool, store, log, 6*time.Hour)
	// Shops whose deletion is due (decision 0047); their phones are unlinked first.
	go shoplife.Run(ctx, pool, store, func(ctx context.Context, tenantID string) error {
		for _, c := range wa.List(tenantID) {
			if err := wa.Logout(ctx, tenantID, c.ID); err != nil {
				return err
			}
		}
		return nil
	}, log, time.Minute) // an immediate removal by the platform waits for this
	// Trust and safety: what happened is weighed again, and old company consultations are redone.
	provider, err := registry.FromEnv()
	if err != nil {
		return err
	}
	go safety.Run(ctx, pool, &safety.Companies{Pool: pool, Registry: provider}, log, 30*time.Second)

	// Contracts: renewals, programmed changes, what is owed and what has to be told (decision 0051).
	mail, err := mailer.FromEnv()
	if err != nil {
		return err
	}
	go contracts.Run(ctx, pool, mail, log, time.Hour)
	// What the kitchen was told is erased when no longer owed (decision 0069).
	go every(ctx, 6*time.Hour, log, "protection sweep", func() error {
		_, err := protect.Sweep(ctx, pool, time.Now())
		return err
	})
	go regmonitor.Daily(ctx, pool, os.Getenv("MC_GUIDE_MONITOR_FIXTURES"), log)
	go growth.Run(ctx, pool, os.Getenv("MC_CAMPAIGN_DIR"), publicURL, log)
	// Contacts of old quote requests are erased (decision 0071).
	go every(ctx, 6*time.Hour, log, "quote sweep", func() error { return rfq.Sweep(ctx, pool, time.Now()) })
	// Joint purchases whose time came are settled (decision 0073).
	go every(ctx, time.Minute, log, "joint purchases", func() error { return supply.Close(ctx, pool, time.Now()) })
	// Closed months of demand are compiled once (decision 0074).
	go every(ctx, time.Hour, log, "demand", func() error {
		if !feature.On(ctx, pool, feature.Intelligence) {
			return nil
		}
		return intelligence.Compile(ctx, pool, time.Now())
	})
	// Signed notices waiting to be sent, only to released addresses (decision 0075).
	go every(ctx, 10*time.Second, log, "webhooks", func() error {
		if !feature.On(ctx, pool, feature.Connect) {
			return nil
		}
		return connect.Deliver(ctx, pool, links.Vault, time.Now())
	})
	// Reminders of dates, to who asked for them (decision 0068). Off unless turned on.
	go personal.Run(ctx, pool, mail, publicURL, log)

	socket := process.WorkerSocket()
	listener, err := process.Listen(socket)
	if err != nil {
		return err
	}
	srv := rpc.NewServer(wa, log)
	failed := make(chan error, 1)
	go func() { failed <- srv.Serve(listener) }()
	log.Info("worker listening", "socket", socket)
	select {
	case err := <-failed:
		return err
	case <-ctx.Done():
		srv.GracefulStop()
		return nil
	}
}
