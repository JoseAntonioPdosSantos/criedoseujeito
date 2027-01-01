package sessions

import (
	"context"
	"errors"
	"testing"
	"time"

	"go.mau.fi/whatsmeow"
	"go.mau.fi/whatsmeow/proto/waE2E"
	"go.mau.fi/whatsmeow/store"
	"go.mau.fi/whatsmeow/types"
	"go.mau.fi/whatsmeow/types/events"
	"google.golang.org/protobuf/proto"

	"criedoseujeito/api/internal/chat"
	"criedoseujeito/api/internal/whatsapp"
)

// The platform's number has no menu, answers only who writes to it, never starts a conversation, and takes nothing
// from a sender whose number it cannot tell.
func TestThePlatformNumberOnlyAnswers(t *testing.T) {
	var heard []string
	m := &Manager{sessions: map[string]*session{}, handle: func(context.Context, string, chat.Incoming) ([]string, error) {
		t.Error("the platform's message reached a shop's menu")
		return nil, nil
	}}
	m.SetPlatform(func(_ context.Context, phone, text string) ([]string, error) {
		heard = append(heard, phone+" "+text)
		return nil, nil
	})
	s := &session{tenantID: whatsapp.PlatformID, client: &whatsmeow.Client{Store: &store.Device{LIDs: &store.NoopStore{}}},
		queue: make(chan job, 10), sent: map[types.MessageID]time.Time{}, seen: map[types.MessageID]time.Time{}}
	msg := func(id string, from types.JID, mine bool) *events.Message {
		return &events.Message{
			Info:    types.MessageInfo{MessageSource: types.MessageSource{Chat: from, IsFromMe: mine}, ID: id, Timestamp: time.Now()},
			Message: &waE2E.Message{Conversation: proto.String("SIM")},
		}
	}
	m.message(s, msg("1", types.NewJID("99887766554433", types.HiddenUserServer), false)) // number hidden and unknown
	m.message(s, msg("2", types.NewJID("5581987654321", types.DefaultUserServer), true))  // typed on the platform's phone
	if len(s.queue) != 0 {
		t.Fatalf("queued: %d", len(s.queue))
	}
	m.message(s, msg("3", types.NewJID("5581987654321", types.DefaultUserServer), false))
	if len(s.queue) != 1 {
		t.Fatalf("queued: %d", len(s.queue))
	}
	if err := m.answer(context.Background(), s, <-s.queue); err != nil {
		t.Fatal(err)
	}
	if len(heard) != 1 || heard[0] != "+5581987654321 SIM" {
		t.Errorf("heard: %v", heard)
	}
	if err := m.Send(context.Background(), whatsapp.PlatformID, "+5581987654321", "oi"); !errors.Is(err, whatsapp.ErrNotConnected) {
		t.Errorf("the platform started a conversation: %v", err)
	}
}
