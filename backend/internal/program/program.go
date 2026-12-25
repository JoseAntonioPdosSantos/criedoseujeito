// Package program runs the program of one area (decision 0038): its routes and
// its pages, on a local socket that the proxy calls.
package program

import (
	"context"
	"errors"
	"fmt"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"criedoseujeito/api/internal/attendance"
	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/identity"
	"criedoseujeito/api/internal/photos"
	"criedoseujeito/api/internal/process"
	"criedoseujeito/api/internal/web"
	"criedoseujeito/api/internal/whatsapp/rpc"
)

// Main runs an area until the program is told to stop. It does not return.
func Main(area string, register func(comum.Mux, *comum.Server)) {
	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	err := run(ctx, area, register)
	stop()
	if err != nil {
		fmt.Fprintln(os.Stderr, area+":", err)
		os.Exit(1)
	}
	os.Exit(0)
}

func run(ctx context.Context, area string, register func(comum.Mux, *comum.Server)) error {
	url, err := process.Env("MC_DATABASE_URL")
	if err != nil {
		return err
	}
	key, err := process.Env("MC_LINK_KEY")
	if err != nil {
		return err
	}
	if err := identity.UsePepper(os.Getenv("MC_PASSWORD_PEPPER")); err != nil {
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
	log := process.Logger().With("area", area)
	links, err := attendance.New(pool, key, publicURL)
	if err != nil {
		return err
	}
	// The WhatsApp sessions and the time limits on personal data are the worker's (cmd/worker).
	wa, err := rpc.Dial(process.WorkerSocket(), log)
	if err != nil {
		return err
	}
	defer wa.Close()
	store, err := photos.NewStore(process.UploadDir())
	if err != nil {
		return err
	}
	base, err := comum.NewServer(pool, links, wa, store, log)
	if err != nil {
		return err
	}
	handler := base.Handler(func(mux *http.ServeMux) {
		base.Health(mux)
		register(mux, base)
		web.Register(mux, area)
	})
	socket := process.AreaSocket(area)
	listener, err := process.Listen(socket)
	if err != nil {
		return err
	}
	srv := &http.Server{
		Handler:           process.Patient(handler),
		ReadHeaderTimeout: 5 * time.Second, ReadTimeout: 15 * time.Second,
		WriteTimeout: 30 * time.Second, IdleTimeout: time.Minute,
	}
	failed := make(chan error, 1)
	go func() { failed <- srv.Serve(listener) }()
	log.Info("listening", "socket", socket)
	select {
	case err := <-failed:
		if errors.Is(err, http.ErrServerClosed) {
			return nil
		}
		return err
	case <-ctx.Done():
		shutdown, cancel := context.WithTimeout(context.Background(), 10*time.Second)
		defer cancel()
		return srv.Shutdown(shutdown)
	}
}
