package chat

import (
	"context"
	"criedoseujeito/api/internal/defaults"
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
	if m.Messages.OrderLinkNote == "" || m.Messages.NoInstagram == "" || m.Messages.OrderCode == "" {
		var d Menu
		if err = defaults.Get(ctx, tx, defaults.ChatMenu, &d); err != nil {
			return false, Menu{}, err
		}
		m.Messages.Fill(d.Messages)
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

// Handle processes a message received by a shop's WhatsApp and returns the
// texts to send back. tenantID comes from the session that received it.
func (s *Service) Handle(ctx context.Context, tenantID string, in Incoming) ([]string, error) {
	var out []string
	err := db.WithTenant(ctx, s.pool, tenantID, func(tx pgx.Tx) error {
		var status string
		if err := tx.QueryRow(ctx, `SELECT status FROM tenant WHERE id = nullif(current_setting('app.tenant_id', true), '')::uuid`).Scan(&status); err != nil {
			return err
		}
		enabled, menu, err := Config(ctx, tx)
		if err != nil || !enabled || status != "ATIVA" {
			return err
		}

		// Conversations idle for a month are forgotten.
		if _, err := tx.Exec(ctx, `DELETE FROM chat_contact WHERE updated_at < now() - interval '30 days'`); err != nil {
			return err
		}
		if _, err := tx.Exec(ctx, `
			INSERT INTO chat_contact (tenant_id, phone) VALUES (nullif(current_setting('app.tenant_id', true), '')::uuid, $1) ON CONFLICT DO NOTHING`,
			in.Phone); err != nil {
			return err
		}
		var raw []byte
		if err := tx.QueryRow(ctx, `SELECT state FROM chat_contact WHERE phone = $1 FOR UPDATE`, in.Phone).Scan(&raw); err != nil {
			return err
		}
		var state State
		if err := json.Unmarshal(raw, &state); err != nil {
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

		raw, err = json.Marshal(state)
		if err != nil {
			return err
		}
		_, err = tx.Exec(ctx, `UPDATE chat_contact SET state = $2, updated_at = now() WHERE phone = $1`, in.Phone, raw)
		return err
	})
	if err != nil {
		return nil, err
	}
	return out, nil
}
