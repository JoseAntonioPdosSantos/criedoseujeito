// What the person's own space reads about the account: the shops they have a proven tie to and the sessions
// open. The orders stay with each shop and are read inside its own tenant (see httpapi/usuario).
package account

import (
	"context"
	"errors"
	"time"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/shoplife"
)

// Bond is the tie of the account to one shop, proven when the system sent a link to the person's phone. The
// tenant and the link never come from the browser.
type Bond struct {
	TenantID, LinkID, Slug, Name string
	// Available: the shop is on the air. A shop that left stays in the history.
	Available bool
}

// Bonds lists the shops of the account. A link the shop revoked or erased is no longer a tie.
func (s *Service) Bonds(ctx context.Context, id string) ([]Bond, error) {
	rows, err := s.pool.Query(ctx, `
		SELECT t.id::text, x.link_id::text, t.slug, t.display_name, coalesce(t.status = 'ATIVA' AND `+shoplife.Visible+`, false)
		FROM account_shop x JOIN tenant t ON t.id = x.tenant_id
		WHERE x.account_id = $1 ORDER BY lower(t.display_name), t.id LIMIT $2`, id, maxShops)
	if err != nil {
		return nil, err
	}
	list, err := pgx.CollectRows(rows, func(row pgx.CollectableRow) (b Bond, err error) {
		return b, row.Scan(&b.TenantID, &b.LinkID, &b.Slug, &b.Name, &b.Available)
	})
	if err != nil {
		return nil, err
	}
	out := list[:0]
	for _, b := range list {
		var usable bool
		err := db.WithTenant(ctx, s.pool, b.TenantID, func(tx pgx.Tx) error {
			return tx.QueryRow(ctx, `SELECT revoked_at IS NULL AND erased_at IS NULL AND NOT preview FROM customer_link WHERE id = $1`, b.LinkID).Scan(&usable)
		})
		if err != nil && !errors.Is(err, pgx.ErrNoRows) {
			return nil, err
		}
		if usable {
			out = append(out, b)
		}
	}
	return out, nil
}

// Session is one way the account is open now. Nothing about the device is kept.
type Session struct {
	Via       string    `json:"via"`
	CreatedAt time.Time `json:"createdAt"`
	ExpiresAt time.Time `json:"expiresAt"`
	Current   bool      `json:"current"`
}

// Sessions lists the open sessions of the account, the newest first.
func (s *Service) Sessions(ctx context.Context, id, token string) ([]Session, error) {
	rows, err := s.pool.Query(ctx, `
		SELECT via, created_at, expires_at, token_hash = $2 FROM account_session
		WHERE account_id = $1 AND expires_at > now() ORDER BY created_at DESC LIMIT 50`, id, hash(token))
	if err != nil {
		return nil, err
	}
	return pgx.CollectRows(rows, pgx.RowToStructByPos[Session])
}

// EndOtherSessions leaves only this browser inside: the other sessions of the account end, and so do the
// sessions of its shops opened elsewhere. shopToken is the shop session of this browser, if any, which stays.
// A session that showed nothing but a shop's link, which can be forwarded, ends only the others of the same kind
// and the sessions of that shop: never those of who entered with a password or a code (decision 0061).
func (s *Service) EndOtherSessions(ctx context.Context, a Account, token, shopToken string) error {
	all := a.Confirmed
	return pgx.BeginFunc(ctx, s.pool, func(tx pgx.Tx) error {
		if _, err := tx.Exec(ctx, `DELETE FROM account_session WHERE account_id = $1 AND token_hash <> $2
			AND ($3 OR via = 'LINK' AND confirmed_at IS NULL)`, a.ID, hash(token), all); err != nil {
			return err
		}
		_, err := tx.Exec(ctx, `
			DELETE FROM customer_session c USING account_shop x
			WHERE x.account_id = $1 AND c.tenant_id = x.tenant_id AND c.link_id = x.link_id AND c.token_hash <> $2
			  AND ($3 OR c.tenant_id = nullif($4, '')::uuid)`, a.ID, hash(shopToken), all, a.OpenedBy)
		return err
	})
}

// EndShopSession ends the shop session of a browser when it is of this account: leaving the account must not
// leave the person's orders open to whoever uses the device next. It tells whether it ended one.
func (s *Service) EndShopSession(ctx context.Context, id, shopToken string) (bool, error) {
	tag, err := s.pool.Exec(ctx, `
		DELETE FROM customer_session c USING account_shop x
		WHERE c.token_hash = $2 AND x.account_id = $1 AND c.tenant_id = x.tenant_id AND c.link_id = x.link_id`, id, hash(shopToken))
	return tag.RowsAffected() > 0, err
}

// EndStrangerShopSession ends the shop session of a browser when it belongs to another account than the one
// that just entered.
func (s *Service) EndStrangerShopSession(ctx context.Context, id, shopToken string) (bool, error) {
	tag, err := s.pool.Exec(ctx, `
		DELETE FROM customer_session c USING account_shop x
		WHERE c.token_hash = $2 AND x.account_id <> $1 AND c.tenant_id = x.tenant_id AND c.link_id = x.link_id`, id, hash(shopToken))
	return tag.RowsAffected() > 0, err
}
