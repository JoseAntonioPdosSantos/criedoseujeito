package rpc_test

import (
	"context"
	"errors"
	"io"
	"log/slog"
	"os"
	"path/filepath"
	"testing"
	"time"

	"criedoseujeito/api/internal/process"
	"criedoseujeito/api/internal/whatsapp"
	"criedoseujeito/api/internal/whatsapp/rpc"
)

var at = time.Date(2026, 3, 10, 12, 0, 0, 0, time.UTC)

type sessions struct{ sent []string }

func (s *sessions) Status(string) whatsapp.Status {
	return whatsapp.Status{State: whatsapp.StateConnected, Phone: "+5581900000000"}
}
func (s *sessions) List(tenant string) []whatsapp.Connection {
	return []whatsapp.Connection{{ID: tenant + "-1", Label: "Balcão", CreatedAt: at, Status: whatsapp.Status{State: whatsapp.StatePairing, QR: "data:x"}}}
}
func (s *sessions) Pair(string, string) (whatsapp.Connection, error) {
	return whatsapp.Connection{}, whatsapp.ErrTooManyConnections
}
func (s *sessions) Rename(_ context.Context, _, id, label string) (whatsapp.Connection, error) {
	return whatsapp.Connection{ID: id, Label: label}, nil
}
func (s *sessions) Logout(context.Context, string, string) error {
	return whatsapp.ErrUnknownConnection
}
func (s *sessions) Send(_ context.Context, tenant, phone, text string) error {
	if phone == "" {
		return errors.New("number not found")
	}
	s.sent = append(s.sent, tenant+" "+phone+" "+text)
	return nil
}

func TestTheAPIReachesTheWorkersSessions(t *testing.T) {
	log := slog.New(slog.NewTextHandler(io.Discard, nil))
	// A short folder: the path of a socket has a small limit.
	dir, err := os.MkdirTemp("", "wa")
	if err != nil {
		t.Fatal(err)
	}
	defer os.RemoveAll(dir)
	path := filepath.Join(dir, "run", "w.sock")

	client, err := rpc.Dial(path, log)
	if err != nil {
		t.Fatal(err)
	}
	defer client.Close()
	ctx := context.Background()

	// Without the worker: the shop is shown offline, and nothing pretends to have worked.
	if st := client.Status(ctx, "a"); st.State != whatsapp.StateDisconnected {
		t.Errorf("status without worker = %+v", st)
	}
	if _, err := client.List(ctx, "a"); !errors.Is(err, whatsapp.ErrNotConnected) {
		t.Errorf("list without worker: %v", err)
	}
	if err := client.Send(ctx, "a", "+55", "oi"); !errors.Is(err, whatsapp.ErrNotConnected) {
		t.Errorf("send without worker: %v", err)
	}

	// The worker comes up after the API: the same client finds it.
	have := &sessions{}
	listener, err := process.Listen(path)
	if err != nil {
		t.Fatal(err)
	}
	srv := rpc.NewServer(have, log)
	go srv.Serve(listener)
	defer srv.Stop()
	for name, want := range map[string]os.FileMode{path: 0o600, filepath.Dir(path): 0o700} {
		info, err := os.Stat(name)
		if err != nil || info.Mode().Perm() != want {
			t.Errorf("%s: mode %v, %v; want %v", name, info.Mode().Perm(), err, want)
		}
	}
	deadline := time.Now().Add(5 * time.Second)
	for client.Status(ctx, "a").State != whatsapp.StateConnected {
		if time.Now().After(deadline) {
			t.Fatal("the client did not reconnect")
		}
		time.Sleep(50 * time.Millisecond)
	}

	list, err := client.List(ctx, "loja-a")
	want := have.List("loja-a")[0]
	if err != nil || len(list) != 1 || list[0] != want {
		t.Errorf("list = %+v, %v; want %+v", list, err, want)
	}
	if _, err := client.Pair(ctx, "a", "x"); !errors.Is(err, whatsapp.ErrTooManyConnections) {
		t.Errorf("pair: %v", err)
	}
	if c, err := client.Rename(ctx, "a", "7", "Novo"); err != nil || c.ID != "7" || c.Label != "Novo" {
		t.Errorf("rename = %+v, %v", c, err)
	}
	if err := client.Logout(ctx, "a", "7"); !errors.Is(err, whatsapp.ErrUnknownConnection) {
		t.Errorf("logout: %v", err)
	}
	if err := client.Send(ctx, "a", "+5581", "oi"); err != nil || len(have.sent) != 1 || have.sent[0] != "a +5581 oi" {
		t.Errorf("send = %v %v", have.sent, err)
	}
	// Another failure stays a failure, not "no WhatsApp".
	if err := client.Send(ctx, "a", "", "oi"); err == nil || errors.Is(err, whatsapp.ErrNotConnected) {
		t.Errorf("send to nobody: %v", err)
	}
}
