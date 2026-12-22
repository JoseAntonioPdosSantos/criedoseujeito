// Package whatsapp keeps the linked devices of the shops (none, one or several each), through the unofficial
// whatsmeow library (see docs/decisions/0003). Adapted from Vorgan.
package whatsapp

import (
	"context"
	"database/sql"
	"encoding/base64"
	"errors"
	"fmt"
	"log/slog"
	"slices"
	"strings"
	"sync"
	"time"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5/pgconn"
	"github.com/jackc/pgx/v5/pgxpool"
	_ "github.com/jackc/pgx/v5/stdlib" // database/sql driver for whatsmeow
	"go.mau.fi/whatsmeow"
	"go.mau.fi/whatsmeow/proto/waE2E"
	"go.mau.fi/whatsmeow/store"
	"go.mau.fi/whatsmeow/store/sqlstore"
	"go.mau.fi/whatsmeow/types"
	"go.mau.fi/whatsmeow/types/events"
	waLog "go.mau.fi/whatsmeow/util/log"
	"google.golang.org/protobuf/proto"
	"rsc.io/qr"

	"criedoseujeito/api/internal/chat"
)

// Handler answers a message received by a shop.
type Handler func(ctx context.Context, tenantID string, in chat.Incoming) ([]string, error)

const (
	StateDisconnected = "disconnected"
	StateConnecting   = "connecting"
	StatePairing      = "pairing"
	StateConnected    = "connected"
)

// MaxConnections is how many WhatsApp numbers one shop can link: every one is a
// connection kept open by this server.
const MaxConnections = 10

var (
	// ErrUnknownConnection: no such connection in this shop.
	ErrUnknownConnection = errors.New("whatsapp: unknown connection")
	// ErrTooManyConnections: the shop reached MaxConnections.
	ErrTooManyConnections = errors.New("whatsapp: too many connections")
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

const (
	// After a reconnect WhatsApp delivers what arrived meanwhile; answering
	// old messages would be confusing.
	maxMessageAge      = 2 * time.Minute
	maxReconnectErrors = 30
	queueSize          = 200
)

type Manager struct {
	container *sqlstore.Container
	pool      *pgxpool.Pool
	handle    Handler
	log       *slog.Logger

	mu       sync.Mutex
	sessions map[string]*session // by connection id
}

type session struct {
	id       string
	tenantID string
	label    string
	created  time.Time
	client   *whatsmeow.Client
	status   Status
	cancelQR context.CancelFunc
	// queue keeps the order of the messages without blocking whatsmeow.
	queue chan job
	done  chan struct{}
	// sent holds the ids of the bot's own messages, so they are not mistaken
	// for the shop typing.
	sent map[types.MessageID]time.Time
	// seen holds the ids of the messages already queued: WhatsApp can deliver the
	// same message more than once (linked devices, reconnection), and each copy
	// would be answered.
	seen map[types.MessageID]time.Time
}

type job struct {
	chat types.JID
	in   chat.Incoming
}

// New opens the session store (the "wa" schema) and creates its tables.
func New(ctx context.Context, chatURL string, pool *pgxpool.Pool, handle Handler, log *slog.Logger) (*Manager, error) {
	sqlDB, err := sql.Open("pgx", chatURL)
	if err != nil {
		return nil, err
	}
	container := sqlstore.NewWithDB(sqlDB, "pgx", waLog.Noop)
	if err := container.Upgrade(ctx); err != nil {
		sqlDB.Close()
		return nil, fmt.Errorf("prepare the WhatsApp session store: %w", err)
	}
	return &Manager{container: container, pool: pool, handle: handle, log: log, sessions: map[string]*session{}}, nil
}

// Start reconnects every connection that was already paired.
func (m *Manager) Start(ctx context.Context) error {
	rows, err := m.pool.Query(ctx, `SELECT id, tenant_id, jid, label, created_at FROM chat_device ORDER BY created_at`)
	if err != nil {
		return err
	}
	type saved struct {
		id, tenantID, jid, label string
		created                  time.Time
	}
	var devices []saved
	for rows.Next() {
		var d saved
		if err := rows.Scan(&d.id, &d.tenantID, &d.jid, &d.label, &d.created); err != nil {
			return err
		}
		devices = append(devices, d)
	}
	if err := rows.Err(); err != nil {
		return err
	}
	// One connection failing must not keep the others offline.
	for _, d := range devices {
		jid, err := types.ParseJID(d.jid)
		if err != nil {
			m.log.Error("whatsapp: invalid device", "tenantId", d.tenantID, "connection", d.id)
			continue
		}
		device, err := m.container.GetDevice(ctx, jid)
		if err != nil || device == nil {
			m.log.Error("whatsapp: session not found", "tenantId", d.tenantID, "connection", d.id, "error", err)
			continue
		}
		m.mu.Lock()
		s := m.newSession(d.id, d.tenantID, d.label, d.created, device)
		s.status = Status{State: StateConnecting}
		m.mu.Unlock()
		if err := s.client.Connect(); err != nil {
			m.log.Error("whatsapp: connect", "tenantId", d.tenantID, "connection", d.id, "error", err)
		}
	}
	return nil
}

func (m *Manager) Close() {
	m.mu.Lock()
	defer m.mu.Unlock()
	for id := range m.sessions {
		m.remove(id)
	}
}

// ofShop is the shop's sessions, oldest first. It requires m.mu.
func (m *Manager) ofShop(tenantID string) []*session {
	var out []*session
	for _, s := range m.sessions {
		if s.tenantID == tenantID {
			out = append(out, s)
		}
	}
	slices.SortFunc(out, func(a, b *session) int { return a.created.Compare(b.created) })
	return out
}

// shown is what the panel is told about a session. It requires m.mu.
func (s *session) shown() Connection {
	st := s.status
	if st.State == StateConnected && s.client.Store.ID != nil {
		st.Phone = "+" + s.client.Store.ID.User
	}
	return Connection{ID: s.id, Label: s.label, CreatedAt: s.created, Status: st}
}

// List is the shop's connections, oldest first; an empty list means none.
func (m *Manager) List(tenantID string) []Connection {
	m.mu.Lock()
	defer m.mu.Unlock()
	out := []Connection{}
	for _, s := range m.ofShop(tenantID) {
		out = append(out, s.shown())
	}
	return out
}

// Status is the shop as a whole: connected as soon as one connection is, which is
// what the customer's side needs to know.
func (m *Manager) Status(tenantID string) Status {
	m.mu.Lock()
	defer m.mu.Unlock()
	best := Status{State: StateDisconnected}
	rank := map[string]int{StateDisconnected: 0, StatePairing: 1, StateConnecting: 2, StateConnected: 3}
	for _, s := range m.ofShop(tenantID) {
		if st := s.shown().Status; rank[st.State] > rank[best.State] {
			best = st
		}
	}
	return best
}

// Pair links one more phone to the shop, with the name the shop gave it; the QR
// code shows up in the connection's status. The shop never has more than
// MaxConnections.
func (m *Manager) Pair(tenantID, label string) (Connection, error) {
	label = strings.TrimSpace(label)
	if len([]rune(label)) > 40 {
		label = string([]rune(label)[:40])
	}
	m.mu.Lock()
	defer m.mu.Unlock()
	if len(m.ofShop(tenantID)) >= MaxConnections {
		return Connection{}, ErrTooManyConnections
	}
	s := m.newSession(uuid.NewString(), tenantID, label, time.Now(), m.container.NewDevice())
	ctx, cancel := context.WithCancel(context.Background())
	codes, err := s.client.GetQRChannel(ctx)
	if err == nil {
		err = s.client.Connect()
	}
	if err != nil {
		cancel()
		m.remove(s.id)
		return Connection{}, fmt.Errorf("connect to WhatsApp: %w", err)
	}
	s.cancelQR = cancel
	s.status = Status{State: StatePairing}

	go func() {
		for item := range codes {
			m.mu.Lock()
			// Ignore a pairing that was already replaced.
			if m.sessions[s.id] == s && s.status.State == StatePairing {
				switch item.Event {
				case "code":
					code, err := qr.Encode(item.Code, qr.M)
					if err != nil {
						m.log.Error("whatsapp: qr", "error", err)
						break
					}
					s.status.QR = "data:image/png;base64," + base64.StdEncoding.EncodeToString(code.PNG())
				case "success":
					s.status = Status{State: StateConnecting}
				default:
					s.client.Disconnect()
					s.status = Status{State: StateDisconnected, Error: "O código expirou. Remova esta conexão e adicione de novo."}
				}
			}
			m.mu.Unlock()
		}
	}()
	return s.shown(), nil
}

// Get is one connection of the shop.
func (m *Manager) Get(tenantID, id string) (Connection, error) {
	m.mu.Lock()
	defer m.mu.Unlock()
	s := m.sessions[id]
	if s == nil || s.tenantID != tenantID {
		return Connection{}, ErrUnknownConnection
	}
	return s.shown(), nil
}

// Rename gives the connection another name (up to 40 letters).
func (m *Manager) Rename(ctx context.Context, tenantID, id, label string) (Connection, error) {
	label = strings.TrimSpace(label)
	if len([]rune(label)) > 40 {
		return Connection{}, errors.New("whatsapp: label too long")
	}
	m.mu.Lock()
	s := m.sessions[id]
	if s == nil || s.tenantID != tenantID {
		m.mu.Unlock()
		return Connection{}, ErrUnknownConnection
	}
	s.label = label
	paired := s.client.Store.ID != nil
	out := s.shown()
	m.mu.Unlock()
	if paired {
		if _, err := m.pool.Exec(ctx, `UPDATE chat_device SET label = $1 WHERE id = $2 AND tenant_id = $3`, label, id, tenantID); err != nil {
			return Connection{}, err
		}
	}
	return out, nil
}

// Logout unlinks one phone of the shop and forgets the connection.
func (m *Manager) Logout(ctx context.Context, tenantID, id string) error {
	m.mu.Lock()
	defer m.mu.Unlock()
	s := m.sessions[id]
	if s == nil || s.tenantID != tenantID {
		return ErrUnknownConnection
	}
	return m.unlink(ctx, s)
}

// unlink requires m.mu.
func (m *Manager) unlink(ctx context.Context, s *session) error {
	if s.client.Store.ID != nil {
		if err := s.client.Logout(ctx); err != nil {
			// Unlink locally even if the server could not be told.
			m.log.Warn("whatsapp: logout", "tenantId", s.tenantID, "connection", s.id, "error", err)
			if err := s.client.Store.Delete(ctx); err != nil {
				return err
			}
		}
	}
	m.remove(s.id)
	_, err := m.pool.Exec(ctx, `DELETE FROM chat_device WHERE id = $1`, s.id)
	return err
}

// newSession and remove require m.mu.
func (m *Manager) newSession(id, tenantID, label string, created time.Time, device *store.Device) *session {
	client := whatsmeow.NewClient(device, waLog.Noop)
	client.InitialAutoReconnect = device.ID != nil
	client.AutoReconnectHook = func(err error) bool {
		m.log.Warn("whatsapp: reconnecting", "tenantId", tenantID, "connection", id, "error", err)
		client.AutoReconnectErrors = min(client.AutoReconnectErrors, maxReconnectErrors)
		return true
	}
	s := &session{
		id: id, tenantID: tenantID, label: label, created: created, client: client, status: Status{State: StateDisconnected},
		queue: make(chan job, queueSize), done: make(chan struct{}), sent: map[types.MessageID]time.Time{}, seen: map[types.MessageID]time.Time{},
	}
	client.AddEventHandler(func(evt any) { m.event(s, evt) })
	m.sessions[id] = s
	go m.work(s)
	return s
}

func (m *Manager) remove(id string) {
	s := m.sessions[id]
	if s == nil {
		return
	}
	delete(m.sessions, id)
	if s.cancelQR != nil {
		s.cancelQR()
	}
	close(s.done)
	s.client.Disconnect()
}

func (m *Manager) event(s *session, evt any) {
	switch e := evt.(type) {
	case *events.PairSuccess:
		go m.paired(s, e.ID)
	case *events.Connected:
		m.setState(s, StateConnected)
	case *events.Disconnected:
		m.setState(s, StateConnecting) // whatsmeow reconnects by itself
	case *events.LoggedOut:
		go func() {
			if err := m.Logout(context.Background(), s.tenantID, s.id); err != nil && !errors.Is(err, ErrUnknownConnection) {
				m.log.Error("whatsapp: logged out", "tenantId", s.tenantID, "connection", s.id, "error", err)
			}
		}()
	case *events.Message:
		m.message(s, e)
	}
}

// paired records which device is this connection. A number already answering (for
// another shop, or for this one) is refused, or two menus would reply to the same
// chat; the connection stays in the list, with the reason, until the shop removes it.
func (m *Manager) paired(s *session, jid types.JID) {
	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()
	m.mu.Lock()
	label := s.label
	m.mu.Unlock()
	_, err := m.pool.Exec(ctx, `
		INSERT INTO chat_device (id, tenant_id, jid, phone, label, created_at) VALUES ($1, $2, $3, $4, $5, $6)
		ON CONFLICT (id) DO UPDATE SET jid = excluded.jid, phone = excluded.phone`,
		s.id, s.tenantID, jid.String(), "+"+jid.User, label, s.created)
	if err == nil {
		return
	}
	m.log.Error("whatsapp: pairing refused", "tenantId", s.tenantID, "connection", s.id, "error", err)
	why := "Não foi possível salvar esta conexão. Remova e tente de novo."
	var pg *pgconn.PgError
	if errors.As(err, &pg) && pg.Code == "23505" {
		why = "Este número já está conectado. Cada número só pode atender uma vez."
	}
	m.mu.Lock()
	defer m.mu.Unlock()
	if m.sessions[s.id] != s {
		return
	}
	if err := s.client.Logout(ctx); err != nil {
		m.log.Warn("whatsapp: logout", "connection", s.id, "error", err)
	}
	s.client.Disconnect()
	s.status = Status{State: StateDisconnected, Error: why}
}

func (m *Manager) setState(s *session, state string) {
	m.mu.Lock()
	defer m.mu.Unlock()
	if m.sessions[s.id] == s && s.status.Error == "" {
		s.status = Status{State: state}
	}
}

// message filters what reaches the menu: recent one-to-one messages with
// real content. Groups, statuses, reactions and edits are ignored.
func (m *Manager) message(s *session, e *events.Message) {
	info := e.Info
	if info.IsGroup || e.IsEdit || time.Since(info.Timestamp) > maxMessageAge ||
		(info.Chat.Server != types.DefaultUserServer && info.Chat.Server != types.HiddenUserServer) {
		return
	}
	msg := e.Message
	text := msg.GetConversation()
	if text == "" {
		text = msg.GetExtendedTextMessage().GetText()
	}
	if text == "" && msg.GetImageMessage() == nil && msg.GetAudioMessage() == nil &&
		msg.GetVideoMessage() == nil && msg.GetDocumentMessage() == nil {
		return
	}
	m.mu.Lock()
	_, own := s.sent[info.ID]
	_, again := s.seen[info.ID]
	if !own && !again {
		for old, at := range s.seen {
			if time.Since(at) > time.Hour {
				delete(s.seen, old)
			}
		}
		s.seen[info.ID] = time.Now()
	}
	m.mu.Unlock()
	if (info.IsFromMe && own) || again {
		return
	}
	other, name := info.SenderAlt, info.PushName
	if info.IsFromMe {
		other, name = info.RecipientAlt, ""
	}
	// Without a phone number there is nobody to give a link to.
	number := phoneOf(s.client, info.Chat, other)
	if number == "" || (s.client.Store.ID != nil && number == s.client.Store.ID.User) {
		return
	}
	select {
	case s.queue <- job{chat: info.Chat, in: chat.Incoming{Phone: "+" + number, Name: name, Text: text, FromShop: info.IsFromMe}}:
	default:
		m.log.Warn("whatsapp: queue full, message ignored", "tenantId", s.tenantID, "connection", s.id)
	}
}

func (m *Manager) work(s *session) {
	for {
		select {
		case <-s.done:
			return
		case j := <-s.queue:
			ctx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
			if err := m.answer(ctx, s, j); err != nil {
				m.log.Error("whatsapp: answer", "tenantId", s.tenantID, "connection", s.id, "error", err)
			}
			cancel()
		}
	}
}

func (m *Manager) answer(ctx context.Context, s *session, j job) error {
	j.in.ConnectionID = s.id // the flow is the one of the connection that received it, never one the message names
	replies, err := m.handle(ctx, s.tenantID, j.in)
	if err != nil {
		return err
	}
	for _, text := range replies {
		if err := m.send(ctx, s, j.chat, text); err != nil {
			return err
		}
	}
	return nil
}

// send remembers the id of what the robot sends, so its own message is not
// taken for the shop typing.
func (m *Manager) send(ctx context.Context, s *session, to types.JID, text string) error {
	id := s.client.GenerateMessageID()
	m.mu.Lock()
	for old, at := range s.sent {
		if time.Since(at) > time.Hour {
			delete(s.sent, old)
		}
	}
	s.sent[id] = time.Now()
	m.mu.Unlock()
	if _, err := s.client.SendMessage(ctx, to, &waE2E.Message{Conversation: proto.String(text)},
		whatsmeow.SendRequestExtra{ID: id}); err != nil {
		return errors.Join(errors.New("send failed"), err)
	}
	return nil
}

// ErrNotConnected means the shop has no WhatsApp that can send right now.
var ErrNotConnected = errors.New("whatsapp: not connected")

// Send delivers a message about a customer's own order, by the shop's oldest
// connection that is connected. phone is in E.164; the number is looked up so that
// Brazil's optional ninth digit does not matter.
func (m *Manager) Send(ctx context.Context, tenantID, phone, text string) error {
	m.mu.Lock()
	var s *session
	for _, c := range m.ofShop(tenantID) {
		if c.status.State == StateConnected {
			s = c
			break
		}
	}
	m.mu.Unlock()
	if s == nil {
		return ErrNotConnected
	}
	found, err := s.client.IsOnWhatsApp(ctx, []string{phone})
	if err != nil {
		return err
	}
	if len(found) == 0 || !found[0].IsIn {
		return errors.New("whatsapp: number not found")
	}
	return m.send(ctx, s, found[0].JID, text)
}

// phoneOf returns the number behind the first JID that has one, resolving the
// LIDs WhatsApp uses to hide numbers.
func phoneOf(client *whatsmeow.Client, jids ...types.JID) string {
	for _, jid := range jids {
		if jid.IsEmpty() {
			continue
		}
		if jid.Server == types.HiddenUserServer {
			pn, err := client.Store.LIDs.GetPNForLID(context.Background(), jid.ToNonAD())
			if err != nil || pn.IsEmpty() {
				continue
			}
			jid = pn
		}
		if jid.Server == types.DefaultUserServer {
			return jid.User
		}
	}
	return ""
}
