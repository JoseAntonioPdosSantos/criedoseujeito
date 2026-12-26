package chat

import (
	"context"
	"criedoseujeito/api/internal/defaults"
	"criedoseujeito/api/internal/shoplife"
	"encoding/json"
	"errors"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"criedoseujeito/api/internal/attendance"
	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/identity"
	"criedoseujeito/api/internal/tenant"
)

// Incoming is a message of a one-to-one chat. Its text is used and discarded.
type Incoming struct {
	// Phone is the other person's number, in E.164.
	Phone string
	Name  string
	Text  string
	// FromShop marks a message the shop typed itself.
	FromShop bool
	// ConnectionID is the shop's WhatsApp connection that received it, set by the session. Empty means the
	// shop's default flow, as before connections had flows of their own.
	ConnectionID string
}

type Service struct {
	pool  *pgxpool.Pool
	links *attendance.Links
	// replies caps the answers per contact, against loops between robots.
	replies *identity.Limiter
	now     func() time.Time
}

func New(pool *pgxpool.Pool, links *attendance.Links) *Service {
	return &Service{pool: pool, links: links, replies: identity.NewLimiter(15, 10*time.Minute), now: time.Now}
}

// Config reads the shop's menu. A shop that has none yet gets a copy of the
// platform's default menu, which is then the shop's own. The messages the shop
// left empty take the default's wording.
func Config(ctx context.Context, tx pgx.Tx) (enabled bool, m Menu, err error) {
	var raw []byte
	err = tx.QueryRow(ctx, `SELECT enabled, menu FROM chat_menu`).Scan(&enabled, &raw)
	if errors.Is(err, pgx.ErrNoRows) {
		if err = defaults.Get(ctx, tx, defaults.ChatMenu, &m); err != nil {
			return false, Menu{}, err
		}
		return true, m, SaveConfig(ctx, tx, true, m)
	}
	if err != nil {
		return false, Menu{}, err
	}
	if err = json.Unmarshal(raw, &m); err != nil {
		return false, Menu{}, err
	}
	if err = fillMessages(ctx, tx, &m); err != nil {
		return false, Menu{}, err
	}
	return enabled, m, nil
}

// SaveConfig stores a menu that passed Validate.
func SaveConfig(ctx context.Context, tx pgx.Tx, enabled bool, m Menu) error {
	raw, err := json.Marshal(m)
	if err != nil {
		return err
	}
	_, err = tx.Exec(ctx, `
		INSERT INTO chat_menu (tenant_id, enabled, menu) VALUES (nullif(current_setting('app.tenant_id', true), '')::uuid, $1, $2)
		ON CONFLICT (tenant_id) DO UPDATE SET enabled = excluded.enabled, menu = excluded.menu, updated_at = now()`,
		enabled, raw)
	return err
}

// contactStore is where one conversation's state lives: with the shop's default flow it is chat_contact, by phone; with
// a custom flow it is chat_flow_contact, by connection and phone, so two numbers never share a pause or a screen.
type contactStore struct {
	load func() (State, error)
	save func(State) error
}

func defaultContact(ctx context.Context, tx pgx.Tx, phone string) contactStore {
	return contactStore{
		load: func() (State, error) {
			if _, err := tx.Exec(ctx, `
				INSERT INTO chat_contact (tenant_id, phone) VALUES (`+thisTenant+`, $1) ON CONFLICT DO NOTHING`, phone); err != nil {
				return State{}, err
			}
			var raw []byte
			if err := tx.QueryRow(ctx, `SELECT state FROM chat_contact WHERE phone = $1 FOR UPDATE`, phone).Scan(&raw); err != nil {
				return State{}, err
			}
			var st State
			return st, json.Unmarshal(raw, &st)
		},
		save: func(st State) error {
			raw, err := json.Marshal(st)
			if err != nil {
				return err
			}
			_, err = tx.Exec(ctx, `UPDATE chat_contact SET state = $2, updated_at = now() WHERE phone = $1`, phone, raw)
			return err
		},
	}
}

// flowContact keeps the state under the flow it was made in: after a connection moves to another flow, the old
// navigation and pause are not read by the new one.
func flowContact(ctx context.Context, tx pgx.Tx, connectionID, flowID, phone string) contactStore {
	return contactStore{
		load: func() (State, error) {
			if _, err := tx.Exec(ctx, `
				INSERT INTO chat_flow_contact (tenant_id, connection_id, phone, flow_id) VALUES (`+thisTenant+`, $1::uuid, $2, $3::uuid)
				ON CONFLICT (tenant_id, connection_id, phone) DO UPDATE
				  SET flow_id = excluded.flow_id, state = CASE WHEN chat_flow_contact.flow_id = excluded.flow_id THEN chat_flow_contact.state ELSE '{}' END`,
				connectionID, phone, flowID); err != nil {
				return State{}, err
			}
			var raw []byte
			if err := tx.QueryRow(ctx, `SELECT state FROM chat_flow_contact WHERE connection_id::text = $1 AND phone = $2 FOR UPDATE`, connectionID, phone).Scan(&raw); err != nil {
				return State{}, err
			}
			var st State
			return st, json.Unmarshal(raw, &st)
		},
		save: func(st State) error {
			raw, err := json.Marshal(st)
			if err != nil {
				return err
			}
			_, err = tx.Exec(ctx, `UPDATE chat_flow_contact SET state = $3, updated_at = now() WHERE connection_id::text = $1 AND phone = $2`, connectionID, phone, raw)
			return err
		},
	}
}

// route finds the flow that answers a connection, always inside the shop of the transaction. A connection without a
// custom flow follows the shop's default one. A connection or flow that cannot be found, or a custom flow that is off,
// answers nothing: there is no fallback to the default flow, which would send a menu the shop did not choose.
func (s *Service) route(ctx context.Context, tx pgx.Tx, in Incoming) (menu Menu, on bool, store contactStore, err error) {
	var flowID string
	if in.ConnectionID != "" {
		switch flowID, err = FlowOf(ctx, tx, in.ConnectionID); {
		case errors.Is(err, ErrConnectionNotFound):
			return Menu{}, false, contactStore{}, nil
		case err != nil:
			return Menu{}, false, contactStore{}, err
		}
	}
	if flowID == "" {
		on, menu, err = Config(ctx, tx)
		return menu, on, defaultContact(ctx, tx, in.Phone), err
	}
	f, _, err := GetFlow(ctx, tx, flowID)
	if errors.Is(err, ErrFlowNotFound) {
		return Menu{}, false, contactStore{}, nil
	}
	if err != nil {
		return Menu{}, false, contactStore{}, err
	}
	if f.Enabled {
		if err = fillMessages(ctx, tx, &f.Menu); err != nil {
			return Menu{}, false, contactStore{}, err
		}
	}
	return f.Menu, f.Enabled, flowContact(ctx, tx, in.ConnectionID, f.ID, in.Phone), nil
}

// Handle processes a message received by a shop's WhatsApp and returns the
// texts to send back. tenantID comes from the session that received it.
func (s *Service) Handle(ctx context.Context, tenantID string, in Incoming) ([]string, error) {
	var out []string
	err := db.WithTenant(ctx, s.pool, tenantID, func(tx pgx.Tx) error {
		var status string
		if err := tx.QueryRow(ctx, `SELECT CASE WHEN `+shoplife.Visible+` THEN t.status ELSE '' END FROM tenant t WHERE t.id = `+thisTenant).Scan(&status); err != nil {
			return err
		}
		menu, enabled, contact, err := s.route(ctx, tx, in)
		if err != nil || !enabled || status != "ATIVA" {
			return err
		}

		// Conversations idle for a month are forgotten.
		if _, err := tx.Exec(ctx, `DELETE FROM chat_contact WHERE updated_at < now() - interval '30 days'`); err != nil {
			return err
		}
		if _, err := tx.Exec(ctx, `DELETE FROM chat_flow_contact WHERE updated_at < now() - interval '30 days'`); err != nil {
			return err
		}
		state, err := contact.load()
		if err != nil {
			return err
		}

		var replies []Reply
		if in.FromShop {
			state = menu.Pause(state, s.now())
		} else {
			replies, state = menu.Handle(state, in.Text, s.now())
		}
		if len(replies) > 0 && !s.replies.Allow(tenantID+in.Phone) {
			replies = nil
		}
		for _, r := range replies {
			text := r.Text
			switch {
			case r.OrderLink:
				url, err := s.links.Ensure(ctx, tx, tenantID, in.Phone, in.Name, true)
				if err != nil {
					return err
				}
				text += "\n" + url + "\n\n" + menu.Messages.OrderLinkNote
			case r.Instagram:
				settings, err := tenant.Get(ctx, tx)
				if err != nil {
					return err
				}
				if settings.InstagramEnabled {
					text += "\n" + settings.InstagramURL
				} else {
					text = menu.Messages.NoInstagram
				}
			}
			out = append(out, text)
		}
		return contact.save(state)
	})
	if err != nil {
		return nil, err
	}
	return out, nil
}
