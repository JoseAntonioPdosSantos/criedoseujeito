// Command meucake runs the API and its administrative tasks.
package main

import (
	"bytes"
	"context"
	"crypto/rand"
	"encoding/json"
	"errors"
	"flag"
	"fmt"
	"log/slog"
	"net/http"
	"os"
	"os/signal"
	"strconv"
	"syscall"
	"time"

	"github.com/jackc/pgx/v5"

	"meucake/api/internal/attendance"
	"meucake/api/internal/catalog"
	"meucake/api/internal/chat"
	"meucake/api/internal/db"
	"meucake/api/internal/httpapi"
	"meucake/api/internal/identity"
	"meucake/api/internal/ordering"
	"meucake/api/internal/photos"
	"meucake/api/internal/retention"
	"meucake/api/internal/tenant"
	"meucake/api/internal/whatsapp"
)

func main() {
	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()
	if err := run(ctx, os.Args[1:]); err != nil {
		fmt.Fprintln(os.Stderr, "meucake:", err)
		os.Exit(1)
	}
}

func run(ctx context.Context, args []string) error {
	if len(args) == 0 {
		return errors.New("use: meucake serve | migrate | create-shop | load-catalog")
	}
	switch args[0] {
	case "serve":
		return serve(ctx)
	case "migrate":
		url, err := env("MC_MIGRATE_DATABASE_URL")
		if err != nil {
			return err
		}
		return db.Migrate(ctx, url)
	case "create-shop":
		return createShop(ctx, args[1:])
	case "load-catalog":
		return loadCatalog(ctx, args[1:])
	}
	return fmt.Errorf("unknown command %q", args[0])
}

func env(name string) (string, error) {
	v := os.Getenv(name)
	if v == "" {
		return "", fmt.Errorf("set %s", name)
	}
	return v, nil
}

func serve(ctx context.Context) error {
	url, err := env("MC_DATABASE_URL")
	if err != nil {
		return err
	}
	addr := os.Getenv("MC_ADDR")
	if addr == "" {
		addr = "127.0.0.1:8090"
	}
	pool, err := db.Open(ctx, url)
	if err != nil {
		return err
	}
	defer pool.Close()
	log := slog.New(slog.NewJSONHandler(os.Stdout, nil))
	chatURL, err := env("MC_CHAT_DATABASE_URL")
	if err != nil {
		return err
	}
	key, err := env("MC_LINK_KEY")
	if err != nil {
		return err
	}
	publicURL, err := env("MC_PUBLIC_URL")
	if err != nil {
		return err
	}
	links, err := attendance.New(pool, key, publicURL)
	if err != nil {
		return err
	}
	// Only one instance of the API may run: it owns the WhatsApp sessions.
	wa, err := whatsapp.New(ctx, chatURL, pool, chat.New(pool, links).Handle, log)
	if err != nil {
		return err
	}
	defer wa.Close()
	if err := wa.Start(ctx); err != nil {
		return err
	}
	// Customers' pictures stay in a private folder, outside the web root.
	uploads := os.Getenv("MC_UPLOAD_DIR")
	if uploads == "" {
		uploads = "data/uploads"
	}
	store, err := photos.NewStore(uploads)
	if err != nil {
		return err
	}
	// Orders a link may have waiting for an answer; unset means no limit.
	if v := os.Getenv("MC_MAX_WAITING"); v != "" {
		n, err := strconv.Atoi(v)
		if err != nil || n < 0 {
			return errors.New("MC_MAX_WAITING must be a number, 0 for no limit")
		}
		ordering.MaxWaiting = n
	}
	// Time limits on personal data: now, and every few hours.
	go retention.Run(ctx, pool, store, log, 6*time.Hour)
	handler, err := httpapi.New(pool, links, wa, store, log)
	if err != nil {
		return err
	}
	srv := &http.Server{
		Addr: addr, Handler: handler,
		ReadHeaderTimeout: 5 * time.Second, ReadTimeout: 15 * time.Second,
		WriteTimeout: 30 * time.Second, IdleTimeout: time.Minute,
	}
	failed := make(chan error, 1)
	go func() { failed <- srv.ListenAndServe() }()
	log.Info("listening", "addr", addr)
	select {
	case err := <-failed:
		return err
	case <-ctx.Done():
		shutdown, cancel := context.WithTimeout(context.Background(), 10*time.Second)
		defer cancel()
		return srv.Shutdown(shutdown)
	}
}

// createShop takes the password from MC_SHOP_PASSWORD, never from a flag; when
// it is empty one is generated and printed once.
func createShop(ctx context.Context, args []string) error {
	flags := flag.NewFlagSet("create-shop", flag.ContinueOnError)
	slug := flags.String("slug", "", "shop address, e.g. primeiro-pedaco")
	name := flags.String("name", "", "shop name")
	email := flags.String("email", "", "owner's email")
	if err := flags.Parse(args); err != nil {
		return err
	}
	if *slug == "" || *name == "" || *email == "" {
		return errors.New("create-shop needs -slug, -name and -email")
	}
	url, err := env("MC_MIGRATE_DATABASE_URL")
	if err != nil {
		return err
	}
	password := os.Getenv("MC_SHOP_PASSWORD")
	generated := password == ""
	if generated {
		password = rand.Text()
	}
	hash, err := identity.HashPassword(password)
	if err != nil {
		return err
	}
	if err := tenant.CreateShop(ctx, url, *slug, *name, *email, hash); err != nil {
		return err
	}
	fmt.Printf("loja %q criada; dona: %s\n", *name, *email)
	if generated {
		fmt.Printf("senha gerada (guarde agora, ela não será mostrada de novo): %s\n", password)
	}
	return nil
}

// loadCatalog replaces a shop's draft by the catalogue of a file. It never
// publishes: that is the confectioner's decision, in the panel.
func loadCatalog(ctx context.Context, args []string) error {
	flags := flag.NewFlagSet("load-catalog", flag.ContinueOnError)
	slug := flags.String("slug", "", "shop address")
	file := flags.String("file", "", "catalogue in JSON")
	if err := flags.Parse(args); err != nil {
		return err
	}
	if *slug == "" || *file == "" {
		return errors.New("load-catalog needs -slug and -file")
	}
	raw, err := os.ReadFile(*file)
	if err != nil {
		return err
	}
	var doc catalog.Document
	strict := json.NewDecoder(bytes.NewReader(raw))
	strict.DisallowUnknownFields()
	if err := strict.Decode(&doc); err != nil {
		return fmt.Errorf("read %s: %w", *file, err)
	}
	url, err := env("MC_DATABASE_URL")
	if err != nil {
		return err
	}
	pool, err := db.Open(ctx, url)
	if err != nil {
		return err
	}
	defer pool.Close()
	var tenantID string
	if err := pool.QueryRow(ctx, `SELECT id FROM tenant WHERE slug = $1`, *slug).Scan(&tenantID); err != nil {
		return fmt.Errorf("shop %q: %w", *slug, err)
	}
	if err := db.WithTenant(ctx, pool, tenantID, func(tx pgx.Tx) error {
		draft, err := catalog.Draft(ctx, tx)
		if err != nil {
			return err
		}
		_, err = catalog.SaveDraft(ctx, tx, draft.Revision, doc)
		return err
	}); err != nil {
		return err
	}
	fmt.Println("rascunho carregado; revise e publique no painel, em Catálogo e preços")
	return nil
}
