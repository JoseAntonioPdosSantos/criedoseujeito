// Package whatsapp is what the rest of the system knows about the shops' WhatsApp: the state of their
// connections and what can go wrong. The sessions themselves live in the worker (package sessions), and the
// API reaches them through package rpc (decision 0038).
package whatsapp

import (
	"errors"
	"time"
)

const (
	StateDisconnected = "disconnected"
	StateConnecting   = "connecting"
	StatePairing      = "pairing"
	StateConnected    = "connected"
)

// MaxConnections is how many WhatsApp numbers one shop can link: every one is a
// connection kept open by the worker.
const MaxConnections = 10

var (
	// ErrUnknownConnection: no such connection in this shop.
	ErrUnknownConnection = errors.New("whatsapp: unknown connection")
	// ErrTooManyConnections: the shop reached MaxConnections.
	ErrTooManyConnections = errors.New("whatsapp: too many connections")
	// ErrNotConnected means the shop has no WhatsApp that can send right now.
	ErrNotConnected = errors.New("whatsapp: not connected")
)

type Status struct {
	State string `json:"state"`
	// QR is a PNG data URL to scan while pairing.
	QR    string `json:"qr,omitempty"`
	Phone string `json:"phone,omitempty"`
	Error string `json:"error,omitempty"`
}

// Connection is one WhatsApp number of a shop, with what the panel shows about it.
type Connection struct {
	ID        string    `json:"id"`
	Label     string    `json:"label"`
	CreatedAt time.Time `json:"createdAt"`
	Status
}
