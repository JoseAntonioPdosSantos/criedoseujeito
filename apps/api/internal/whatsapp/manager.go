// Package whatsapp keeps one linked device per shop, through the unofficial
// whatsmeow library (see docs/decisions/0003). Adapted from Vorgan.
package whatsapp

import (
	"context"
	"database/sql"
	"encoding/base64"
	"errors"
	"fmt"
	"log/slog"
	"sync"
	"time"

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

type Status struct {
	State string `json:"state"`
	// QR is a PNG data URL to scan while pairing.
	QR    string `json:"qr,omitempty"`
	Phone string `json:"phone,omitempty"`
	Error string `json:"error,omitempty"`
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
	sessions map[string]*session // by tenant
}

type session struct {
	tenantID string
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

// Start reconnects every shop that was already paired.
func (m *Manager) Start(ctx context.Context) error {
	rows, err := m.pool.Query(ctx, `SELECT tenant_id, jid FROM chat_device`)
	if err != nil {
		return err
	}
	devices := map[string]string{}
	var tenantID, jid string
	for rows.Next() {
		if err := rows.Scan(&tenantID, &jid); err != nil {
			return err
		}
		devices[tenantID] = jid
	}
	if err := rows.Err(); err != nil {
		return err
	}
	// One shop failing to connect must not keep the others offline.
	for tenantID, raw := range devices {
		jid, err := types.ParseJID(raw)
		if err != nil {
			m.log.Error("whatsapp: invalid device", "tenantId", tenantID)
			continue
		}
		device, err := m.container.GetDevice(ctx, jid)
		if err != nil || device == nil {
			m.log.Error("whatsapp: session not found", "tenantId", tenantID, "error", err)
			continue
		}
		m.mu.Lock()
		s := m.newSession(tenantID, device)
		s.status = Status{State: StateConnecting}
		m.mu.Unlock()
		if err := s.client.Connect(); err != nil {
			m.log.Error("whatsapp: connect", "tenantId", tenantID, "error", err)
		}
	}
	return nil
}

func (m *Manager) Close() {
	m.mu.Lock()
	defer m.mu.Unlock()
	for tenantID := range m.sessions {
		m.remove(tenantID)
	}
}

func (m *Manager) Status(tenantID string) Status {
	m.mu.Lock()
	defer m.mu.Unlock()
	s := m.sessions[tenantID]
	if s == nil {
		return Status{State: StateDisconnected}
	}
	st := s.status
	if st.State == StateConnected && s.client.Store.ID != nil {
		st.Phone = "+" + s.client.Store.ID.User
	}
	return st
}

// Pair starts linking the shop's phone; the QR code shows up in Status.
func (m *Manager) Pair(tenantID string) error {
	m.mu.Lock()
	defer m.mu.Unlock()
	if s := m.sessions[tenantID]; s != nil {
		switch {
		case s.status.State == StatePairing:
			return nil
		case s.client.Store.ID != nil:
			if s.client.IsConnected() {
				return nil
			}
			return s.client.Connect()
		}
		m.remove(tenantID)
	}
	s := m.newSession(tenantID, m.container.NewDevice())
	ctx, cancel := context.WithCancel(context.Background())
	codes, err := s.client.GetQRChannel(ctx)
	if err == nil {
		err = s.client.Connect()
	}
	if err != nil {
		cancel()
		m.remove(tenantID)
		return fmt.Errorf("connect to WhatsApp: %w", err)
	}
	s.cancelQR = cancel
	s.status = Status{State: StatePairing}

	go func() {
		for item := range codes {
			m.mu.Lock()
			// Ignore a pairing that was already replaced.
			if m.sessions[tenantID] == s && s.status.State == StatePairing {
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
					s.status = Status{State: StateDisconnected, Error: "O código expirou. Gere outro."}
				}
			}
			m.mu.Unlock()
		}
	}()
	return nil
}

// Logout unlinks the shop's phone.
func (m *Manager) Logout(ctx context.Context, tenantID string) error {
	m.mu.Lock()
	defer m.mu.Unlock()
	if s := m.sessions[tenantID]; s != nil && s.client.Store.ID != nil {
		if err := s.client.Logout(ctx); err != nil {
			// Unlink locally even if the server could not be told.
			m.log.Warn("whatsapp: logout", "tenantId", tenantID, "error", err)
			if err := s.client.Store.Delete(ctx); err != nil {
				return err
			}
		}
	}
	m.remove(tenantID)
	_, err := m.pool.Exec(ctx, `DELETE FROM chat_device WHERE tenant_id = $1`, tenantID)
	return err
}

// newSession and remove require m.mu.
func (m *Manager) newSession(tenantID string, device *store.Device) *session {
	client := whatsmeow.NewClient(device, waLog.Noop)
	client.InitialAutoReconnect = device.ID != nil
	client.AutoReconnectHook = func(err error) bool {
		m.log.Warn("whatsapp: reconnecting", "tenantId", tenantID, "error", err)
		client.AutoReconnectErrors = min(client.AutoReconnectErrors, maxReconnectErrors)
		return true
	}
	s := &session{
		tenantID: tenantID, client: client, status: Status{State: StateDisconnected},
		queue: make(chan job, queueSize), done: make(chan struct{}), sent: map[types.MessageID]time.Time{}, seen: map[types.MessageID]time.Time{},
	}
	client.AddEventHandler(func(evt any) { m.event(s, evt) })
	m.sessions[tenantID] = s
	go m.work(s)
	return s
}

func (m *Manager) remove(tenantID string) {
	s := m.sessions[tenantID]
	if s == nil {
		return
	}
	delete(m.sessions, tenantID)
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
			if err := m.Logout(context.Background(), s.tenantID); err != nil {
				m.log.Error("whatsapp: logged out", "tenantId", s.tenantID, "error", err)
			}
		}()
	case *events.Message:
		m.message(s, e)
	}
}

// paired records which device is the shop's. A number already answering for
// another shop is refused, or two menus would reply to the same chat.
func (m *Manager) paired(s *session, jid types.JID) {
	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()
	_, err := m.pool.Exec(ctx, `
		INSERT INTO chat_device (tenant_id, jid, phone) VALUES ($1, $2, $3)
		ON CONFLICT (tenant_id) DO UPDATE SET jid = excluded.jid, phone = excluded.phone`,
		s.tenantID, jid.String(), "+"+jid.User)
	if err == nil {
		return
	}
	m.log.Error("whatsapp: pairing refused", "tenantId", s.tenantID, "error", err)
	if err := m.Logout(ctx, s.tenantID); err != nil {
		m.log.Error("whatsapp: logout", "tenantId", s.tenantID, "error", err)
	}
}

func (m *Manager) setState(s *session, state string) {
	m.mu.Lock()
	defer m.mu.Unlock()
	if m.sessions[s.tenantID] == s {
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
		m.log.Warn("whatsapp: queue full, message ignored", "tenantId", s.tenantID)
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
				m.log.Error("whatsapp: answer", "tenantId", s.tenantID, "error", err)
			}
			cancel()
		}
	}
}

func (m *Manager) answer(ctx context.Context, s *session, j job) error {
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

// ErrNotConnected means the shop's WhatsApp cannot send right now.
var ErrNotConnected = errors.New("whatsapp: not connected")

// Send delivers a message about a customer's own order. phone is in E.164; the
// number is looked up so that Brazil's optional ninth digit does not matter.
func (m *Manager) Send(ctx context.Context, tenantID, phone, text string) error {
	if m.Status(tenantID).State != StateConnected {
		return ErrNotConnected
	}
	m.mu.Lock()
	s := m.sessions[tenantID]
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
