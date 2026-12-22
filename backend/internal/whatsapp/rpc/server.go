// Package rpc carries the calls about WhatsApp between the API and the worker, over a local socket
// (decision 0038). Both ends run under the same system user; the socket is closed to everyone else.
package rpc

import (
	"context"
	"errors"
	"fmt"
	"io/fs"
	"log/slog"
	"net"
	"os"
	"path/filepath"
	"syscall"

	"google.golang.org/grpc"
	"google.golang.org/grpc/codes"
	"google.golang.org/grpc/status"
	"google.golang.org/protobuf/types/known/timestamppb"

	"criedoseujeito/api/internal/whatsapp"
	"criedoseujeito/api/internal/whatsapp/rpc/wapb"
)

// Sessions is what the worker has: the shops' linked numbers.
type Sessions interface {
	Status(tenantID string) whatsapp.Status
	List(tenantID string) []whatsapp.Connection
	Pair(tenantID, label string) (whatsapp.Connection, error)
	Rename(ctx context.Context, tenantID, id, label string) (whatsapp.Connection, error)
	Logout(ctx context.Context, tenantID, id string) error
	Send(ctx context.Context, tenantID, phone, text string) error
}

// Listen opens the socket, readable and writable only by this user. A file left by a worker that died is
// replaced; the caller makes sure no other worker is running.
func Listen(path string) (net.Listener, error) {
	if err := os.MkdirAll(filepath.Dir(path), 0o700); err != nil {
		return nil, err
	}
	switch info, err := os.Lstat(path); {
	case errors.Is(err, fs.ErrNotExist):
	case err != nil:
		return nil, err
	case info.Mode()&fs.ModeSocket == 0:
		return nil, fmt.Errorf("%s exists and is not a socket", path)
	default:
		if err := os.Remove(path); err != nil {
			return nil, err
		}
	}
	// The mask closes the socket from the moment it exists, not after a chmod.
	old := syscall.Umask(0o177)
	defer syscall.Umask(old)
	return net.Listen("unix", path)
}

// NewServer serves the sessions.
func NewServer(sessions Sessions, log *slog.Logger) *grpc.Server {
	s := grpc.NewServer()
	wapb.RegisterWhatsAppServer(s, &server{sessions: sessions, log: log})
	return s
}

type server struct {
	wapb.UnimplementedWhatsAppServer
	sessions Sessions
	log      *slog.Logger
}

// The errors the API tells apart travel as codes; anything else is logged here, where it happened.
var codeOf = []struct {
	err  error
	code codes.Code
}{
	{whatsapp.ErrUnknownConnection, codes.NotFound},
	{whatsapp.ErrTooManyConnections, codes.ResourceExhausted},
	{whatsapp.ErrNotConnected, codes.FailedPrecondition},
}

func (s *server) fail(method, tenantID string, err error) error {
	for _, c := range codeOf {
		if errors.Is(err, c.err) {
			return status.Error(c.code, c.err.Error())
		}
	}
	s.log.Warn("whatsapp: request failed", "method", method, "tenantId", tenantID, "error", err)
	return status.Error(codes.Unknown, err.Error())
}

func (s *server) Status(_ context.Context, in *wapb.ShopRequest) (*wapb.ConnectionStatus, error) {
	return statusOut(s.sessions.Status(in.TenantId)), nil
}

func (s *server) List(_ context.Context, in *wapb.ShopRequest) (*wapb.ListReply, error) {
	out := &wapb.ListReply{}
	for _, c := range s.sessions.List(in.TenantId) {
		out.Connections = append(out.Connections, connectionOut(c))
	}
	return out, nil
}

func (s *server) Pair(_ context.Context, in *wapb.PairRequest) (*wapb.Connection, error) {
	c, err := s.sessions.Pair(in.TenantId, in.Label)
	if err != nil {
		return nil, s.fail("Pair", in.TenantId, err)
	}
	return connectionOut(c), nil
}

func (s *server) Rename(ctx context.Context, in *wapb.RenameRequest) (*wapb.Connection, error) {
	c, err := s.sessions.Rename(ctx, in.TenantId, in.Id, in.Label)
	if err != nil {
		return nil, s.fail("Rename", in.TenantId, err)
	}
	return connectionOut(c), nil
}

func (s *server) Logout(ctx context.Context, in *wapb.LogoutRequest) (*wapb.LogoutReply, error) {
	if err := s.sessions.Logout(ctx, in.TenantId, in.Id); err != nil {
		return nil, s.fail("Logout", in.TenantId, err)
	}
	return &wapb.LogoutReply{}, nil
}

func (s *server) Send(ctx context.Context, in *wapb.SendRequest) (*wapb.SendReply, error) {
	if err := s.sessions.Send(ctx, in.TenantId, in.Phone, in.Text); err != nil {
		return nil, s.fail("Send", in.TenantId, err)
	}
	return &wapb.SendReply{}, nil
}

func statusOut(s whatsapp.Status) *wapb.ConnectionStatus {
	return &wapb.ConnectionStatus{State: s.State, Qr: s.QR, Phone: s.Phone, Error: s.Error}
}

func connectionOut(c whatsapp.Connection) *wapb.Connection {
	return &wapb.Connection{Id: c.ID, Label: c.Label, CreatedAt: timestamppb.New(c.CreatedAt), Status: statusOut(c.Status)}
}
