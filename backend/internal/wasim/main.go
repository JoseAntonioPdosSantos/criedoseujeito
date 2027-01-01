// Command wasim stands in for the worker's WhatsApp in the browser tests, where there is no real number: it answers
// the API's calls on the worker's socket, takes "incoming messages" by HTTP on this machine only, and hands those of
// the platform's number to the same code the worker runs. It is not under cmd/, so no build of the system has it.
package main

import (
	"context"
	"encoding/json"
	"fmt"
	"log/slog"
	"net/http"
	"os"
	"sync"
	"time"

	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/phoneproof"
	"criedoseujeito/api/internal/process"
	"criedoseujeito/api/internal/verify"
	"criedoseujeito/api/internal/whatsapp"
	"criedoseujeito/api/internal/whatsapp/rpc"
)

const number = "+5511900000000"

type sim struct {
	mu       sync.Mutex
	platform *whatsapp.Connection
	sent     []string // what the system tried to send through a shop
}

func (s *sim) Status(tenantID string) whatsapp.Status {
	s.mu.Lock()
	defer s.mu.Unlock()
	if tenantID != whatsapp.PlatformID {
		return whatsapp.Status{State: whatsapp.StateConnected}
	}
	if s.platform == nil {
		return whatsapp.Status{State: whatsapp.StateDisconnected}
	}
	return s.platform.Status
}

func (s *sim) List(tenantID string) []whatsapp.Connection {
	s.mu.Lock()
	defer s.mu.Unlock()
	if tenantID != whatsapp.PlatformID || s.platform == nil {
		return []whatsapp.Connection{}
	}
	return []whatsapp.Connection{*s.platform}
}

// A white square stands for the QR code.
const qr = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/x8AAusB9Wn0pX0AAAAASUVORK5CYII="

func (s *sim) Pair(tenantID, label string) (whatsapp.Connection, error) {
	s.mu.Lock()
	defer s.mu.Unlock()
	if tenantID != whatsapp.PlatformID || s.platform != nil {
		return whatsapp.Connection{}, whatsapp.ErrTooManyConnections
	}
	s.platform = &whatsapp.Connection{ID: "platform-1", Label: label, CreatedAt: time.Now(),
		Status: whatsapp.Status{State: whatsapp.StatePairing, QR: qr}}
	return *s.platform, nil
}

func (s *sim) Rename(context.Context, string, string, string) (whatsapp.Connection, error) {
	return whatsapp.Connection{}, whatsapp.ErrUnknownConnection
}

func (s *sim) Logout(context.Context, string, string) error {
	s.mu.Lock()
	defer s.mu.Unlock()
	s.platform = nil
	return nil
}

func (s *sim) Send(_ context.Context, _, phone, text string) error {
	s.mu.Lock()
	defer s.mu.Unlock()
	s.sent = append(s.sent, phone+" "+text)
	return nil
}

func main() {
	if err := run(context.Background()); err != nil {
		fmt.Fprintln(os.Stderr, "wasim:", err)
		os.Exit(1)
	}
}

func run(ctx context.Context) error {
	pool, err := db.Open(ctx, os.Getenv("MC_DATABASE_URL"))
	if err != nil {
		return err
	}
	vault, err := verify.NewVault(os.Getenv("MC_LINK_KEY"))
	if err != nil {
		return err
	}
	proofs := phoneproof.New(pool, vault)
	s := &sim{}
	listener, err := process.Listen(process.WorkerSocket())
	if err != nil {
		return err
	}
	go func() { _ = rpc.NewServer(s, slog.Default()).Serve(listener) }()

	mux := http.NewServeMux()
	// The QR code was read.
	mux.HandleFunc("POST /scan", func(w http.ResponseWriter, _ *http.Request) {
		s.mu.Lock()
		defer s.mu.Unlock()
		if s.platform == nil {
			w.WriteHeader(http.StatusConflict)
			return
		}
		s.platform.Status = whatsapp.Status{State: whatsapp.StateConnected, Phone: number}
		w.WriteHeader(http.StatusNoContent)
	})
	mux.HandleFunc("GET /sent", func(w http.ResponseWriter, _ *http.Request) {
		s.mu.Lock()
		defer s.mu.Unlock()
		_ = json.NewEncoder(w).Encode(s.sent)
	})
	// A message reached the platform's number.
	mux.HandleFunc("POST /message", func(w http.ResponseWriter, r *http.Request) {
		var in struct{ From, Text string }
		if err := json.NewDecoder(r.Body).Decode(&in); err != nil {
			w.WriteHeader(http.StatusBadRequest)
			return
		}
		replies, err := proofs.Handle(r.Context(), in.From, in.Text)
		if err != nil {
			http.Error(w, err.Error(), http.StatusInternalServerError)
			return
		}
		_ = json.NewEncoder(w).Encode(map[string][]string{"replies": replies})
	})
	return (&http.Server{Addr: "127.0.0.1:8092", Handler: mux, ReadHeaderTimeout: time.Second}).ListenAndServe()
}
