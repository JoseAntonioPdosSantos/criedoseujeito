// Package attendance issues the customers' personal links and their sessions.
package attendance

import (
	"context"
	"crypto/aes"
	"crypto/cipher"
	"crypto/rand"
	"crypto/sha256"
	"encoding/base64"
	"encoding/hex"
	"errors"
	"fmt"
	"strings"
	"time"
	"unicode/utf8"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"criedoseujeito/api/internal/account"
	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/phone"
	"criedoseujeito/api/internal/shoplife"
	"criedoseujeito/api/internal/verify"
)

const (
	// LinkTTL counts from the last time the link was asked for or opened.
	LinkTTL    = 30 * 24 * time.Hour
	SessionTTL = 24 * time.Hour
)

// ErrUnavailable covers every reason a link cannot be used, so the answer
// reveals nothing about which one.
var ErrUnavailable = errors.New("attendance: link unavailable")

// ErrBadLimit means the number of waiting orders is out of range.
var ErrBadLimit = errors.New("attendance: the limit must be between 0 and 50")

type Links struct {
	pool      *pgxpool.Pool
	aead      cipher.AEAD
	publicURL string
	// Vault protects the other private values of the system, with keys of its own made from the same one.
	Vault *verify.Vault
}

// New takes the 32 byte key, in hex, that encrypts the tokens.
func New(pool *pgxpool.Pool, hexKey, publicURL string) (*Links, error) {
	key, err := hex.DecodeString(hexKey)
	if err != nil || len(key) != 32 {
		return nil, errors.New("attendance: the link key must be 64 hexadecimal characters")
	}
	block, err := aes.NewCipher(key)
	if err != nil {
		return nil, err
	}
	aead, err := cipher.NewGCMWithRandomNonce(block)
	if err != nil {
		return nil, err
	}
	vault, err := verify.NewVault(hexKey)
	if err != nil {
		return nil, err
	}
	return &Links{pool: pool, aead: aead, publicURL: strings.TrimRight(publicURL, "/"), Vault: vault}, nil
}

// Ensure returns the person's link in the shop of the transaction, creating a
// new one when there is none or it expired or was revoked.
//
// verified says the number is the one that wrote to the shop's WhatsApp, so the
// link goes to its owner and no one else: only such a link opens the person's
// account. A link the staff made by typing a number is not verified. The two
// kinds never share a token: asking for the other kind replaces it, so a token
// the staff saw never gets into an account.
func (l *Links) Ensure(ctx context.Context, tx pgx.Tx, tenantID, e164, name string, verified bool) (string, error) {
	var slug string
	if err := tx.QueryRow(ctx, `SELECT slug FROM tenant WHERE id = nullif(current_setting('app.tenant_id', true), '')::uuid`).Scan(&slug); err != nil {
		return "", err
	}
	name = clip(strings.TrimSpace(name), 80)

	// Two requests for the same person wait for each other.
	if _, err := tx.Exec(ctx, `SELECT pg_advisory_xact_lock(hashtextextended($1, 0))`, tenantID+e164); err != nil {
		return "", err
	}
	var id, stored string
	var enc []byte
	var usable, was bool
	err := tx.QueryRow(ctx, `
		SELECT id, phone, token_enc, revoked_at IS NULL AND expires_at > now(), phone_verified
		FROM customer_link WHERE phone = ANY($1) ORDER BY (phone = $2) DESC LIMIT 1`,
		phone.Variants(e164), e164).Scan(&id, &stored, &enc, &usable, &was)
	exists := err == nil
	if err != nil && !errors.Is(err, pgx.ErrNoRows) {
		return "", err
	}

	if exists && usable && was == verified {
		// A token that cannot be decrypted (the key changed) is replaced.
		if token, err := l.aead.Open(nil, nil, enc, aad(tenantID, stored)); err == nil {
			_, err := tx.Exec(ctx, `
				UPDATE customer_link SET expires_at = now() + $2::interval, name = coalesce(nullif($3, ''), name)
				WHERE id = $1`, id, LinkTTL, name)
			if err != nil {
				return "", err
			}
			if err == nil && verified {
				_, err = account.Attach(ctx, tx, id, stored, name)
			}
			return l.url(slug, string(token)), err
		}
	}

	token := newToken()
	if !exists {
		stored = e164
		err = tx.QueryRow(ctx, `
			INSERT INTO customer_link (tenant_id, phone, name, token_enc, expires_at, phone_verified)
			VALUES (nullif(current_setting('app.tenant_id', true), '')::uuid, $1, $2, $3, now() + $4::interval, $5) RETURNING id`,
			stored, name, l.aead.Seal(nil, nil, []byte(token), aad(tenantID, stored)), LinkTTL, verified).Scan(&id)
	} else {
		// Replacing the token also ends the sessions opened with the old one.
		if err := drop(ctx, tx, id); err != nil {
			return "", err
		}
		_, err = tx.Exec(ctx, `
			UPDATE customer_link SET token_enc = $2, expires_at = now() + $3::interval, revoked_at = NULL,
			  name = coalesce(nullif($4, ''), name), phone_verified = $5
			WHERE id = $1`, id, l.aead.Seal(nil, nil, []byte(token), aad(tenantID, stored)), LinkTTL, name, verified)
	}
	if err != nil {
		return "", err
	}
	if _, err = tx.Exec(ctx, `INSERT INTO link_route (token_hash, tenant_id, link_id) VALUES ($1, nullif(current_setting('app.tenant_id', true), '')::uuid, $2)`,
		hash(token), id); err != nil {
		return "", err
	}
	if verified {
		_, err = account.Attach(ctx, tx, id, stored, name)
	}
	return l.url(slug, token), err
}

// drop removes the route and the sessions of a link. Both tables are global,
// hence the explicit tenant filter.
func drop(ctx context.Context, tx pgx.Tx, linkID string) error {
	for _, table := range []string{"link_route", "customer_session"} {
		if _, err := tx.Exec(ctx, `DELETE FROM `+table+` WHERE tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid AND link_id = $1`, linkID); err != nil {
			return err
		}
	}
	return nil
}

// Link is what the shop sees; the token is never listed.
type Link struct {
	ID         string     `json:"id"`
	Phone      string     `json:"phone"`
	Name       string     `json:"name"`
	ExpiresAt  time.Time  `json:"expiresAt"`
	RevokedAt  *time.Time `json:"revokedAt"`
	LastUsedAt *time.Time `json:"lastUsedAt"`
	ErasedAt   *time.Time `json:"erasedAt"`   // the person's data was erased
	MaxWaiting int        `json:"maxWaiting"` // orders that may wait for an answer; 0: no limit
}

func (l *Links) List(ctx context.Context, tx pgx.Tx) ([]Link, error) {
	rows, err := tx.Query(ctx, `
		SELECT id, phone, name, expires_at, revoked_at, last_used_at, erased_at, max_waiting
		FROM customer_link WHERE NOT preview AND merged_into IS NULL ORDER BY created_at DESC LIMIT 200`)
	if err != nil {
		return nil, err
	}
	return pgx.CollectRows(rows, pgx.RowToStructByPos[Link])
}

// SetLimit chooses how many orders of this customer may wait for an answer
// at the same time; 0 removes the limit.
func (l *Links) SetLimit(ctx context.Context, tx pgx.Tx, id string, n int) error {
	if n < 0 || n > 50 {
		return ErrBadLimit
	}
	tag, err := tx.Exec(ctx, `UPDATE customer_link SET max_waiting = $2 WHERE id::text = $1 AND erased_at IS NULL`, id, n)
	if err != nil {
		return err
	}
	if tag.RowsAffected() == 0 {
		return ErrUnavailable
	}
	return nil
}

// Revoke ends a link of the transaction's shop.
func (l *Links) Revoke(ctx context.Context, tx pgx.Tx, id string) error {
	tag, err := tx.Exec(ctx, `UPDATE customer_link SET revoked_at = now() WHERE id::text = $1`, id)
	if err != nil {
		return err
	}
	if tag.RowsAffected() == 0 {
		return ErrUnavailable
	}
	return drop(ctx, tx, id)
}

// Customer is what a session may see.
type Customer struct {
	// Closed: the shop is off; only the orders already made can be seen.
	Closed   bool   `json:"closed,omitempty"`
	Name     string `json:"name"`
	ShopName string `json:"shopName"`
	// Slug is the shop's address: a page under another shop's address must not show this one.
	Slug           string `json:"slug"`
	InstagramURL   string `json:"instagramUrl"`
	InstagramLabel string `json:"instagramLabel"`
	// Used by the server only: which shop and link this is and whose number.
	TenantID string `json:"-"`
	LinkID   string `json:"-"`
	Phone    string `json:"-"`
	// Preview is the shop looking at its own page: draft menu, nothing sent.
	Preview bool `json:"preview,omitempty"`
	// AccountID is the customer's account, above the shops (see package account),
	// and Verified says this link may open it (see Ensure).
	AccountID string `json:"-"`
	Verified  bool   `json:"-"`
	// CartKey tells the page whose cart it is holding, so another person on the same
	// device does not inherit it. It says nothing about who the person is.
	CartKey string `json:"cartKey"`
}

// Open exchanges a link token for a session.
func (l *Links) Open(ctx context.Context, token string) (string, Customer, error) {
	var tenantID, linkID string
	err := l.pool.QueryRow(ctx, `SELECT tenant_id, link_id FROM link_route WHERE token_hash = $1`, hash(token)).
		Scan(&tenantID, &linkID)
	if errors.Is(err, pgx.ErrNoRows) {
		return "", Customer{}, ErrUnavailable
	}
	if err != nil {
		return "", Customer{}, err
	}
	return l.open(ctx, tenantID, linkID, false)
}

// OpenForAccount opens the shop of a link the account already has, for a person
// who entered their account: the link may have lapsed from lack of use, which
// the account's own login makes up for, but never one the shop revoked. The
// shop and the link come from the account, not from the browser.
func (l *Links) OpenForAccount(ctx context.Context, tenantID, linkID string) (string, Customer, error) {
	return l.open(ctx, tenantID, linkID, true)
}

func (l *Links) open(ctx context.Context, tenantID, linkID string, lapsedOK bool) (string, Customer, error) {
	session := newToken()
	var c Customer
	err := db.WithTenant(ctx, l.pool, tenantID, func(tx pgx.Tx) error {
		tag, err := tx.Exec(ctx, `
			UPDATE customer_link SET last_used_at = now(), expires_at = now() + $2::interval
			WHERE id = $1 AND revoked_at IS NULL AND erased_at IS NULL AND (expires_at > now() OR $3)`, linkID, LinkTTL, lapsedOK)
		if err != nil {
			return err
		}
		if tag.RowsAffected() == 0 {
			return ErrUnavailable
		}
		c, err = customer(ctx, tx, linkID)
		if errors.Is(err, ErrUnavailable) {
			// The shop is off, but who already ordered still gets in to see their orders.
			var ordered bool
			if err := tx.QueryRow(ctx, `SELECT EXISTS (SELECT 1 FROM customer_order WHERE link_id = $1)`, linkID).Scan(&ordered); err != nil {
				return err
			}
			if ordered {
				if c, err = lookup(ctx, tx, linkID, true); err == nil {
					c.Closed = true
				}
			}
		}
		if err != nil {
			return err
		}
		_, err = tx.Exec(ctx, `
			INSERT INTO customer_session (token_hash, tenant_id, link_id, expires_at)
			VALUES ($1, nullif(current_setting('app.tenant_id', true), '')::uuid, $2, now() + $3::interval)`, hash(session), linkID, SessionTTL)
		return err
	})
	if err != nil {
		return "", Customer{}, err
	}
	return session, c, nil
}

// Session returns the customer behind a session token.
func (l *Links) Session(ctx context.Context, session string) (c Customer, err error) {
	err = l.Within(ctx, session, func(_ pgx.Tx, found Customer) error {
		c = found
		return nil
	})
	return c, err
}

// Within runs fn in the shop of a customer's session, only while the session,
// the link and the shop are active. The shop comes from the session alone.
func (l *Links) Within(ctx context.Context, session string, fn func(pgx.Tx, Customer) error) error {
	var tenantID, linkID string
	err := l.pool.QueryRow(ctx, `SELECT tenant_id, link_id FROM customer_session WHERE token_hash = $1 AND expires_at > now()`,
		hash(session)).Scan(&tenantID, &linkID)
	if errors.Is(err, pgx.ErrNoRows) {
		return ErrUnavailable
	}
	if err != nil {
		return err
	}
	return db.WithTenant(ctx, l.pool, tenantID, func(tx pgx.Tx) error {
		c, err := customer(ctx, tx, linkID)
		if err != nil {
			return err
		}
		return fn(tx, c)
	})
}

// Records runs fn for what the customer already has in the shop: their orders, and what they can say about
// them. It asks for the session and the link, not for the shop to be open: a shop taken down or suspended
// does not take the customer's orders, nor their right to report it, with it. Nothing is sold through here.
func (l *Links) Records(ctx context.Context, session string, fn func(pgx.Tx, Customer) error) error {
	var tenantID, linkID string
	err := l.pool.QueryRow(ctx, `SELECT tenant_id, link_id FROM customer_session WHERE token_hash = $1 AND expires_at > now()`,
		hash(session)).Scan(&tenantID, &linkID)
	if errors.Is(err, pgx.ErrNoRows) {
		return ErrUnavailable
	}
	if err != nil {
		return err
	}
	return db.WithTenant(ctx, l.pool, tenantID, func(tx pgx.Tx) error {
		c, err := lookup(ctx, tx, linkID, true)
		if err != nil {
			return err
		}
		return fn(tx, c)
	})
}

// customer loads the view of a link, only while the link and the shop are on.
func customer(ctx context.Context, tx pgx.Tx, linkID string) (Customer, error) {
	return lookup(ctx, tx, linkID, false)
}

func lookup(ctx context.Context, tx pgx.Tx, linkID string, records bool) (Customer, error) {
	var c Customer
	var instagram string
	var enabled bool
	err := tx.QueryRow(ctx, `
		SELECT l.id, l.phone, l.name, t.display_name, coalesce(p.instagram_username, ''), coalesce(p.instagram_enabled, false),
		       coalesce(p.instagram_label, ''), l.preview, coalesce(l.account_id::text, ''), l.phone_verified, l.tenant_id::text, t.slug
		FROM customer_link l
		JOIN tenant t ON t.id = l.tenant_id
		LEFT JOIN store_profile p ON p.tenant_id = l.tenant_id
		WHERE l.id = $1 AND l.revoked_at IS NULL AND l.expires_at > now()
		  AND ($2 AND NOT l.preview OR t.status = 'ATIVA' AND (l.preview OR `+shoplife.Visible+`))`, linkID, records).
		Scan(&c.LinkID, &c.Phone, &c.Name, &c.ShopName, &instagram, &enabled, &c.InstagramLabel, &c.Preview, &c.AccountID, &c.Verified, &c.TenantID, &c.Slug)
	if errors.Is(err, pgx.ErrNoRows) {
		return c, ErrUnavailable
	}
	c.CartKey = hex.EncodeToString(hash("cart|" + c.LinkID)[:12])
	if enabled {
		c.InstagramURL = "https://www.instagram.com/" + instagram + "/"
	}
	return c, err
}

func (l *Links) url(slug, token string) string {
	return fmt.Sprintf("%s/%s/a#%s", l.publicURL, slug, token)
}

// aad ties a ciphertext to its shop and phone, so it cannot be moved.
func aad(tenantID, e164 string) []byte { return []byte(tenantID + "|" + e164) }

func newToken() string {
	b := make([]byte, 32)
	rand.Read(b)
	return base64.RawURLEncoding.EncodeToString(b)
}

func hash(token string) []byte {
	sum := sha256.Sum256([]byte(token))
	return sum[:]
}

func clip(s string, max int) string {
	s = strings.ToValidUTF8(strings.ReplaceAll(s, "\x00", ""), "")
	if utf8.RuneCountInString(s) <= max {
		return s
	}
	return string([]rune(s)[:max])
}

// PublicURL is the address of the system, as the settings give it: what goes inside links sent to people.
func (l *Links) PublicURL() string { return l.publicURL }
