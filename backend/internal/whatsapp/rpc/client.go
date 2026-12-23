package rpc

import (
	"context"
	"fmt"
	"log/slog"
	"time"

	"google.golang.org/grpc"
	"google.golang.org/grpc/backoff"
	"google.golang.org/grpc/codes"
	"google.golang.org/grpc/credentials/insecure"
	"google.golang.org/grpc/status"

	"criedoseujeito/api/internal/whatsapp"
	"criedoseujeito/api/internal/whatsapp/rpc/wapb"
)

// How long each kind of call may take. Reading is shown on pages, so it gives up soon.
const (
	readTimeout = 2 * time.Second
	actTimeout  = 20 * time.Second
)

// Client is the API's side: the worker's sessions, reached through the socket.
type Client struct {
	conn *grpc.ClientConn
	api  wapb.WhatsAppClient
	log  *slog.Logger
}

// Dial prepares the client. It does not need the worker to be up: the connection is made at the first
// call, and remade after the worker restarts.
func Dial(path string, log *slog.Logger) (*Client, error) {
	retry := backoff.DefaultConfig
	retry.BaseDelay, retry.MaxDelay = 100*time.Millisecond, time.Second
	// A local socket has no one in the middle: who may open it is decided by its permissions.
	conn, err := grpc.NewClient("unix:"+path, grpc.WithTransportCredentials(insecure.NewCredentials()),
		grpc.WithConnectParams(grpc.ConnectParams{Backoff: retry, MinConnectTimeout: time.Second}))
	if err != nil {
		return nil, err
	}
	return &Client{conn: conn, api: wapb.NewWhatsAppClient(conn), log: log}, nil
}

// Close ends the connection; the sessions stay up in the worker.
func (c *Client) Close() error { return c.conn.Close() }

// failed gives back the errors the API tells apart. A worker that cannot be reached means no shop can send.
func failed(err error) error {
	switch status.Code(err) {
	case codes.OK:
		return nil
	case codes.NotFound:
		return whatsapp.ErrUnknownConnection
	case codes.ResourceExhausted:
		return whatsapp.ErrTooManyConnections
	case codes.FailedPrecondition:
		return whatsapp.ErrNotConnected
	case codes.Unavailable, codes.DeadlineExceeded:
		return fmt.Errorf("%w: worker: %v", whatsapp.ErrNotConnected, err)
	}
	return fmt.Errorf("whatsapp worker: %w", err)
}

// Status is the shop as a whole. Without the worker the shop is shown as disconnected, and the site goes on.
func (c *Client) Status(ctx context.Context, tenantID string) whatsapp.Status {
	ctx, cancel := context.WithTimeout(ctx, readTimeout)
	defer cancel()
	out, err := c.api.Status(ctx, &wapb.ShopRequest{TenantId: tenantID})
	if err != nil {
		c.log.Warn("whatsapp: status", "tenantId", tenantID, "error", err)
		return whatsapp.Status{State: whatsapp.StateDisconnected}
	}
	return statusIn(out)
}

// List is the shop's connections. It fails, rather than saying there is none, without the worker.
func (c *Client) List(ctx context.Context, tenantID string) ([]whatsapp.Connection, error) {
	ctx, cancel := context.WithTimeout(ctx, readTimeout)
	defer cancel()
	out, err := c.api.List(ctx, &wapb.ShopRequest{TenantId: tenantID})
	if err != nil {
		return nil, failed(err)
	}
	list := []whatsapp.Connection{}
	for _, item := range out.Connections {
		list = append(list, connectionIn(item))
	}
	return list, nil
}

func (c *Client) Pair(ctx context.Context, tenantID, label string) (whatsapp.Connection, error) {
	ctx, cancel := context.WithTimeout(ctx, actTimeout)
	defer cancel()
	out, err := c.api.Pair(ctx, &wapb.PairRequest{TenantId: tenantID, Label: label})
	if err != nil {
		return whatsapp.Connection{}, failed(err)
	}
	return connectionIn(out), nil
}

func (c *Client) Rename(ctx context.Context, tenantID, id, label string) (whatsapp.Connection, error) {
	ctx, cancel := context.WithTimeout(ctx, actTimeout)
	defer cancel()
	out, err := c.api.Rename(ctx, &wapb.RenameRequest{TenantId: tenantID, Id: id, Label: label})
	if err != nil {
		return whatsapp.Connection{}, failed(err)
	}
	return connectionIn(out), nil
}

func (c *Client) Logout(ctx context.Context, tenantID, id string) error {
	ctx, cancel := context.WithTimeout(ctx, actTimeout)
	defer cancel()
	_, err := c.api.Logout(ctx, &wapb.LogoutRequest{TenantId: tenantID, Id: id})
	return failed(err)
}

func (c *Client) Send(ctx context.Context, tenantID, phone, text string) error {
	ctx, cancel := context.WithTimeout(ctx, actTimeout)
	defer cancel()
	_, err := c.api.Send(ctx, &wapb.SendRequest{TenantId: tenantID, Phone: phone, Text: text})
	return failed(err)
}

func statusIn(s *wapb.ConnectionStatus) whatsapp.Status {
	return whatsapp.Status{State: s.GetState(), QR: s.GetQr(), Phone: s.GetPhone(), Error: s.GetError()}
}

func connectionIn(c *wapb.Connection) whatsapp.Connection {
	return whatsapp.Connection{ID: c.GetId(), Label: c.GetLabel(), CreatedAt: c.GetCreatedAt().AsTime(), Status: statusIn(c.GetStatus())}
}
