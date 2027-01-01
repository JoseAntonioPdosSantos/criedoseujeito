// Package account is the customer's own account, above the shops: one person,
// one verified phone number, the shops where they ordered, a photo and, if they
// want, an e-mail and password to enter without a link.
//
// The phone is never taken from the browser: it comes from the personal link or
// code the system sent to that number (see attendance). The account, for the
// person, is an e-mail and a password (decision 0063): a link or code of a shop
// serves only to order there, and to make the account while there is none.
package account

import (
	"context"
	"crypto/rand"
	"crypto/sha256"
	"encoding/base64"
	"errors"
	"net/mail"
	"strings"
	"time"
	"unicode/utf8"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"
	"github.com/jackc/pgx/v5/pgxpool"

	"criedoseujeito/api/internal/containment"
	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/identity"
	"criedoseujeito/api/internal/phone"
	"criedoseujeito/api/internal/shoplife"
)

const (
	// A session from a link lasts a day, like the shop's; one from a password
	// lasts as long as a shop owner's.
	LinkSessionTTL     = 24 * time.Hour
	PasswordSessionTTL = 14 * 24 * time.Hour

	ViaLink     = "LINK"
	ViaPassword = "PASSWORD"

	maxShops = 100
)

var (
	ErrCredentials = errors.New("account: wrong e-mail or password")
	ErrNoSession   = errors.New("account: no valid session")
	ErrEmailTaken  = errors.New("account: the e-mail belongs to another account")
	ErrBadEmail    = errors.New("account: not a usable e-mail")
	ErrNeedCurrent = errors.New("account: the current password is needed")
	ErrNeedCode    = errors.New("account: the code sent to the phone is needed")
	ErrNeedLogin   = errors.New("account: e-mail and password are needed")
	ErrUnconfirmed = errors.New("account: the e-mail is not confirmed yet")
	ErrNoShop      = errors.New("account: no link to this shop")
	ErrName        = errors.New("account: the name has 1 to 80 letters")
)

// Account is the person, as the person sees it.
type Account struct {
	ID          string    `json:"-"`
	Phone       string    `json:"-"`
	PhoneHint   string    `json:"phone"` // the end of the number only
	Name        string    `json:"name"`
	Handle      string    `json:"handle"` // the @, empty until chosen; never a way in
	Email       string    `json:"email"`
	HasPassword bool      `json:"hasPassword"`
	HasPhoto    bool      `json:"hasPhoto"`
	Via         string    `json:"via"`
	Since       time.Time `json:"since"`
	// EmailVerified: the link sent to the e-mail was used.
	EmailVerified bool `json:"emailVerified"`
	// AllShops: the orders of every shop are shown. Only with e-mail and password, and the e-mail confirmed.
	AllShops bool `json:"allShops"`
	// OpenedBy is the shop the session came from: the one whose link opened it or, with a password, the one this
	// browser had open. Empty when none.
	OpenedBy string `json:"-"`
}

// LoggedIn says the session was opened with e-mail and password. A link or code of a shop, which can be
// forwarded or read by who holds the shop's phone, is not a way into the account.
func (a Account) LoggedIn() bool { return a.Via == ViaPassword }

// Full is a session that may do everything: logged in, with the e-mail confirmed.
func (a Account) Full() bool { return a.LoggedIn() && a.EmailVerified }

// Sees says whether this session may be shown what the person has in a shop.
func (a Account) Sees(tenantID string) bool {
	return a.AllShops || tenantID != "" && tenantID == a.OpenedBy
}

// Shop is a shop where the person has a link.
type Shop struct {
	Slug        string     `json:"slug"`
	Name        string     `json:"name"`
	Orders      int        `json:"orders"`
	LastOrderAt *time.Time `json:"lastOrderAt"`
	Available   bool       `json:"available"` // on the air: it can be opened and visited
}

type Service struct {
	pool *pgxpool.Pool
	// decoy is verified when the e-mail is unknown, so both failures take the
	// same time.
	decoy string
}

func New(pool *pgxpool.Pool) (*Service, error) {
	decoy, err := identity.Decoy()
	if err != nil {
		return nil, err
	}
	return &Service{pool: pool, decoy: decoy}, nil
}

// Attach makes sure the person of a shop's link has an account and ties the
// link to it. It runs in the shop's transaction, with a number the caller has
// reason to trust: it was verified by the channel that carried the link.
func Attach(ctx context.Context, tx pgx.Tx, linkID, e164, name string) (string, error) {
	if _, err := tx.Exec(ctx, `SELECT pg_advisory_xact_lock(hashtextextended('account' || $1, 0))`, e164); err != nil {
		return "", err
	}
	name = clip(strings.TrimSpace(name), 80)
	var id string
	err := tx.QueryRow(ctx, `SELECT id FROM customer_account WHERE phone = ANY($1) ORDER BY (phone = $2) DESC LIMIT 1`,
		phone.Variants(e164), e164).Scan(&id)
	switch {
	case errors.Is(err, pgx.ErrNoRows):
		err = tx.QueryRow(ctx, `INSERT INTO customer_account (phone, name) VALUES ($1, $2) RETURNING id`, e164, name).Scan(&id)
	case err == nil && name != "":
		_, err = tx.Exec(ctx, `UPDATE customer_account SET name = $2 WHERE id = $1 AND name = ''`, id, name)
	}
	if err != nil {
		return "", err
	}
	if _, err := tx.Exec(ctx, `UPDATE customer_link SET account_id = $1 WHERE id = $2 AND account_id IS DISTINCT FROM $1`, id, linkID); err != nil {
		return "", err
	}
	_, err = tx.Exec(ctx, `
		INSERT INTO account_shop (account_id, tenant_id, link_id) VALUES ($1, nullif(current_setting('app.tenant_id', true), '')::uuid, $2)
		ON CONFLICT (account_id, tenant_id) DO UPDATE SET link_id = excluded.link_id`, id, linkID)
	return id, err
}

// Detach takes a link out of the accounts, when the shop erases the customer.
func Detach(ctx context.Context, tx pgx.Tx, linkID string) error {
	_, err := tx.Exec(ctx, `DELETE FROM account_shop WHERE tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid AND link_id = $1`, linkID)
	if err != nil {
		return err
	}
	_, err = tx.Exec(ctx, `UPDATE customer_link SET account_id = NULL WHERE id = $1`, linkID)
	return err
}

// OpenSession starts a session of the account and returns its token. openedBy is the shop whose link opened it,
// empty for a password.
func (s *Service) OpenSession(ctx context.Context, accountID, via, openedBy string) (string, error) {
	ttl := LinkSessionTTL
	if via == ViaPassword {
		ttl = PasswordSessionTTL
	}
	token := newToken()
	if _, err := s.pool.Exec(ctx, `DELETE FROM account_session WHERE account_id = $1 AND expires_at <= now()`, accountID); err != nil {
		return "", err
	}
	_, err := s.pool.Exec(ctx, `
		INSERT INTO account_session (token_hash, account_id, via, expires_at, opened_by)
		VALUES ($1, $2, $3, now() + $4::interval, nullif($5, '')::uuid)`,
		hash(token), accountID, via, ttl, openedBy)
	return token, err
}

// Authenticate resolves a session token.
func (s *Service) Authenticate(ctx context.Context, token string) (Account, error) {
	var a Account
	if token == "" {
		return a, ErrNoSession
	}
	err := accountRow{s.pool.QueryRow(ctx, accountSelect+`
		FROM account_session s JOIN customer_account a ON a.id = s.account_id
		WHERE s.token_hash = $1 AND s.expires_at > now()`, hash(token))}.scan(&a)
	if errors.Is(err, pgx.ErrNoRows) {
		return a, ErrNoSession
	}
	if err != nil {
		return a, err
	}
	// The containment switch is applied where the session is read, so every instance and every screen agree.
	if a.AllShops && !containment.On(ctx, s.pool, containment.Space) {
		a.AllShops = false
	}
	return a, nil
}

// Record keeps that a sensitive action was tried. Never a code, a number, a name or an e-mail.
func (s *Service) Record(ctx context.Context, accountID, event string, ok bool, requestID string) error {
	_, err := s.pool.Exec(ctx, `INSERT INTO security_event (account_id, event, ok, request_id) VALUES (nullif($1, '')::uuid, $2, $3, $4)`,
		accountID, event, ok, requestID)
	return err
}

// Login checks e-mail and password and opens a session.
func (s *Service) Login(ctx context.Context, email, password string) (string, Account, error) {
	var a Account
	var stored string
	err := s.pool.QueryRow(ctx, `SELECT id, password_hash FROM customer_account WHERE email = $1`, strings.TrimSpace(email)).Scan(&a.ID, &stored)
	found := err == nil
	if errors.Is(err, pgx.ErrNoRows) {
		stored = s.decoy
	} else if err != nil {
		return "", a, err
	}
	ok, err := identity.CheckPassword(stored, a.ID, password)
	if err != nil {
		return "", a, err
	}
	if !found || !ok {
		return "", a, ErrCredentials
	}
	if next, err := identity.Upgrade(stored, a.ID, password); err != nil {
		return "", a, err
	} else if next != "" {
		if _, err := s.pool.Exec(ctx, `UPDATE customer_account SET password_hash = $3 WHERE id = $1 AND password_hash = $2`, a.ID, stored, next); err != nil {
			return "", a, err
		}
	}
	token, err := s.OpenSession(ctx, a.ID, ViaPassword, "")
	if err != nil {
		return "", a, err
	}
	if _, err := s.pool.Exec(ctx, `UPDATE customer_account SET last_login_at = now() WHERE id = $1`, a.ID); err != nil {
		return "", a, err
	}
	a, err = s.Authenticate(ctx, token)
	return token, a, err
}

func (s *Service) Logout(ctx context.Context, token string) error {
	_, err := s.pool.Exec(ctx, `DELETE FROM account_session WHERE token_hash = $1`, hash(token))
	return err
}

// Narrow records the shop this browser had open when the person entered with the password: until the e-mail is
// confirmed, the session is shown only what is of it.
func (s *Service) Narrow(ctx context.Context, token, tenantID string) error {
	_, err := s.pool.Exec(ctx, `UPDATE account_session SET opened_by = nullif($2, '')::uuid WHERE token_hash = $1`, hash(token), tenantID)
	return err
}

// SetName changes the name shown.
func (s *Service) SetName(ctx context.Context, id, name string) error {
	name = clip(strings.TrimSpace(name), 80)
	if name == "" {
		return ErrName
	}
	_, err := s.pool.Exec(ctx, `UPDATE customer_account SET name = $2 WHERE id = $1`, id, name)
	return err
}

// password asks a session opened with the password to type it again.
func (s *Service) password(ctx context.Context, a Account, typed string) error {
	var stored string
	if err := s.pool.QueryRow(ctx, `SELECT password_hash FROM customer_account WHERE id = $1`, a.ID).Scan(&stored); err != nil {
		return err
	}
	ok, err := identity.CheckPassword(stored, a.ID, typed)
	if err == nil && !ok {
		return ErrNeedCurrent
	}
	return err
}

// CheckPassword asks a session opened with the password to type it again.
func (s *Service) CheckPassword(ctx context.Context, a Account, password string) error {
	if !a.LoggedIn() {
		return ErrNeedLogin
	}
	return s.password(ctx, a, password)
}

func usableEmail(typed string) (string, error) {
	addr, err := mail.ParseAddress(strings.TrimSpace(typed))
	if err != nil || addr.Address != strings.TrimSpace(typed) || len(addr.Address) > 254 {
		return "", ErrBadEmail
	}
	return addr.Address, nil
}

func emailTaken(err error) error {
	var pg *pgconn.PgError
	if errors.As(err, &pg) && pg.Code == "23505" {
		return ErrEmailTaken
	}
	return err
}

// Create makes the account of who holds a session of a link or code: the e-mail and password that did not exist.
// code checks what was sent to the phone, because a link can be forwarded; it is called only when the rest of the
// request is good, as a right code is used up. An account that has a password is never changed here. The
// sessions from before end and the token of a logged in one is returned.
func (s *Service) Create(ctx context.Context, a Account, email, password string, code func() (bool, error)) (string, error) {
	address, err := usableEmail(email)
	if err != nil {
		return "", err
	}
	if a.LoggedIn() || a.HasPassword {
		return "", ErrNeedLogin
	}
	if ok, err := code(); err != nil {
		return "", err
	} else if !ok {
		return "", ErrNeedCode
	}
	hashed, err := identity.HashPassword(a.ID, password)
	if err != nil {
		return "", err
	}
	tag, err := s.pool.Exec(ctx, `UPDATE customer_account SET email = $2, password_hash = $3, email_verified_at = NULL
		WHERE id = $1 AND password_hash IS NULL`, a.ID, address, hashed)
	if err != nil {
		return "", emailTaken(err)
	}
	if tag.RowsAffected() == 0 {
		return "", ErrNeedLogin
	}
	if _, err := s.pool.Exec(ctx, `DELETE FROM account_session WHERE account_id = $1`, a.ID); err != nil {
		return "", err
	}
	return s.OpenSession(ctx, a.ID, ViaPassword, a.OpenedBy)
}

// SetCredentials changes the e-mail and password of who is logged in and types the current password. A new
// e-mail has to be confirmed again, and the links sent to the one before stop working. The other sessions end.
func (s *Service) SetCredentials(ctx context.Context, a Account, token, email, password, current string) error {
	address, err := usableEmail(email)
	if err != nil {
		return err
	}
	if !a.LoggedIn() {
		return ErrNeedLogin
	}
	if err := s.password(ctx, a, current); err != nil {
		return err
	}
	hashed, err := identity.HashPassword(a.ID, password)
	if err != nil {
		return err
	}
	err = pgx.BeginFunc(ctx, s.pool, func(tx pgx.Tx) error {
		changed := !strings.EqualFold(address, a.Email)
		if _, err := tx.Exec(ctx, `UPDATE customer_account SET email = $2, password_hash = $3,
			email_verified_at = CASE WHEN $4 THEN NULL ELSE email_verified_at END WHERE id = $1`, a.ID, address, hashed, changed); err != nil {
			return emailTaken(err)
		}
		// A link to set a password, asked before this change, must not undo it.
		if _, err := tx.Exec(ctx, `DELETE FROM account_email_token WHERE account_id = $1 AND ($2 OR purpose = 'RESET')`, a.ID, changed); err != nil {
			return err
		}
		_, err := tx.Exec(ctx, `DELETE FROM account_session WHERE account_id = $1 AND token_hash <> $2`, a.ID, hash(token))
		return err
	})
	return err
}

// SetAvatar keeps the picture, already made by photos.Avatar.
func (s *Service) SetAvatar(ctx context.Context, id string, jpeg []byte) error {
	_, err := s.pool.Exec(ctx, `UPDATE customer_account SET avatar = $2 WHERE id = $1`, id, jpeg)
	return err
}

// Avatar returns the picture, or nil.
func (s *Service) Avatar(ctx context.Context, id string) ([]byte, error) {
	var b []byte
	err := s.pool.QueryRow(ctx, `SELECT avatar FROM customer_account WHERE id = $1`, id).Scan(&b)
	return b, err
}

// Delete removes the account. It asks for the e-mail confirmed and the password again. The shops keep their
// orders under their own retention rules; the links stay, without the account. The @ is never given again.
func (s *Service) Delete(ctx context.Context, a Account, password string) error {
	if !a.LoggedIn() {
		return ErrNeedLogin
	}
	if !a.EmailVerified {
		return ErrUnconfirmed
	}
	if err := s.password(ctx, a, password); err != nil {
		return err
	}
	_, err := s.pool.Exec(ctx, `DELETE FROM customer_account WHERE id = $1`, a.ID)
	return err
}

// Shops lists the shops the session may see, with how much was ordered in each. A
// shop that left the air is listed only while there are orders to show.
func (s *Service) Shops(ctx context.Context, a Account) ([]Shop, error) {
	bonds, err := s.Bonds(ctx, a.ID)
	if err != nil {
		return nil, err
	}
	out := []Shop{}
	for _, b := range bonds {
		if !a.Sees(b.TenantID) {
			continue
		}
		shop := Shop{Slug: b.Slug, Name: b.Name, Available: b.Available}
		err := db.WithTenant(ctx, s.pool, b.TenantID, func(tx pgx.Tx) error {
			// The orders are the shop's: they are counted inside its own tenant.
			return tx.QueryRow(ctx, `SELECT count(*), max(created_at) FROM customer_order WHERE link_id = $1`, b.LinkID).
				Scan(&shop.Orders, &shop.LastOrderAt)
		})
		if err != nil {
			return nil, err
		}
		if shop.Available || shop.Orders > 0 {
			out = append(out, shop)
		}
	}
	return out, nil
}

// ShopLink finds, among the shops of the account, the one with this address.
// The tenant comes from the account, never from the request.
func (s *Service) ShopLink(ctx context.Context, id, slug string) (tenantID, linkID string, err error) {
	err = s.pool.QueryRow(ctx, `
		SELECT t.id::text, x.link_id::text FROM account_shop x JOIN tenant t ON t.id = x.tenant_id
		WHERE x.account_id = $1 AND t.slug = $2 AND t.status = 'ATIVA' AND `+shoplife.Visible, id, slug).Scan(&tenantID, &linkID)
	if errors.Is(err, pgx.ErrNoRows) {
		return "", "", ErrNoShop
	}
	return tenantID, linkID, err
}

const accountSelect = `SELECT a.id::text, a.phone, a.name, coalesce((SELECT h.handle FROM account_handle h WHERE h.account_id = a.id), ''),
	coalesce(a.email::text, ''), a.password_hash IS NOT NULL, a.avatar IS NOT NULL, s.via, a.created_at,
	a.email_verified_at IS NOT NULL, s.via = 'PASSWORD' AND a.email_verified_at IS NOT NULL, coalesce(s.opened_by::text, '') `

// row adapts a pgx row so Authenticate can fill an Account in one place.
type accountRow struct{ pgx.Row }

func (r accountRow) scan(a *Account) error {
	if err := r.Row.Scan(&a.ID, &a.Phone, &a.Name, &a.Handle, &a.Email, &a.HasPassword, &a.HasPhoto, &a.Via, &a.Since, &a.EmailVerified, &a.AllShops, &a.OpenedBy); err != nil {
		return err
	}
	a.PhoneHint = hint(a.Phone)
	return nil
}

// hint shows the end of a number: "+55 •• ••••• 4321".
func hint(e164 string) string {
	if len(e164) < 5 {
		return ""
	}
	return "•••• " + e164[len(e164)-4:]
}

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
