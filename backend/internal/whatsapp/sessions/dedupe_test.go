package sessions

import (
	"testing"
	"time"

	"go.mau.fi/whatsmeow"
	"go.mau.fi/whatsmeow/proto/waE2E"
	"go.mau.fi/whatsmeow/store"
	"go.mau.fi/whatsmeow/types"
	"go.mau.fi/whatsmeow/types/events"
	"google.golang.org/protobuf/proto"
)

// WhatsApp can hand over the same message twice; the menu must answer it once.
func TestSameMessageIsQueuedOnce(t *testing.T) {
	m := &Manager{}
	s := &session{
		client: &whatsmeow.Client{Store: &store.Device{}},
		queue:  make(chan job, 10), sent: map[types.MessageID]time.Time{}, seen: map[types.MessageID]time.Time{},
	}
	msg := func(id string) *events.Message {
		return &events.Message{
			Info: types.MessageInfo{
				MessageSource: types.MessageSource{Chat: types.NewJID("5581987654321", types.DefaultUserServer)},
				ID:            id, Timestamp: time.Now(),
			},
			Message: &waE2E.Message{Conversation: proto.String("/menu")},
		}
	}
	m.message(s, msg("A1"))
	m.message(s, msg("A1")) // the copy
	if len(s.queue) != 1 {
		t.Fatalf("a repeated message was queued %d times", len(s.queue))
	}
	m.message(s, msg("A2")) // a new message is still answered
	if len(s.queue) != 2 {
		t.Fatalf("a new message was dropped: %d queued", len(s.queue))
	}
}
