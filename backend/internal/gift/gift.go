package gift

import (
	"context"
	"crypto/rand"
	"crypto/sha256"
	"encoding/base64"
	"encoding/json"
	"errors"
	"os"
	"slices"
	"strings"
	"time"
	"unicode/utf8"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"criedoseujeito/api/internal/catalog"
	"criedoseujeito/api/internal/feature"
	"criedoseujeito/api/internal/pricing"
	"criedoseujeito/api/internal/verify"
)

// The purposes a person consents to, one by one (decision 0058).
const (
	Receive    = "GIFT"        // receive presents from who is invited
	UseTastes  = "GIFT_TASTES" // use tastes to order what is offered in a present
	HealthSelf = "HEALTH_SELF" // keep declared allergies and use them in one's own choices
	HealthGift = "HEALTH_GIFT" // also use them in presents
	// HealthKitchen: show the production of an order the least it needs of what was declared (decision 0069).
	HealthKitchen = "HEALTH_KITCHEN"
)

// NoticeVersion names the text shown when consent is asked. It is a draft: there was no legal review (gate G1),
// which is one of the reasons the functions are off.
const NoticeVersion = "rascunho-1"

// An invitation and a permission have no time limit: they last until cancelled, by the owner's decision (0058). An
// invitation is used once, and only so many may be open.
const (
	maxInvites = 5
	// Self is the choice "for me, taking care of my allergies".
	Self = "me"
)

var (
	// ErrUnavailable covers every reason a choice for someone cannot be served, so the answer says nothing.
	ErrUnavailable = errors.New("gift: unavailable")
	// ErrNotFound covers an invitation or a permission that does not exist, ended or is someone else's.
	ErrNotFound = errors.New("gift: not found")
	ErrInvalid  = errors.New("gift: not acceptable")
	ErrConsent  = errors.New("gift: consent missing")
	ErrNotice   = errors.New("gift: the notice changed")
	ErrTooMany  = errors.New("gift: too many open invitations")
	// ErrStale: the present can no longer be accepted as it was chosen.
	ErrStale = errors.New("gift: the present can no longer be accepted")
	// ErrCheck: the shop has to say it looked at composition and preparation.
	ErrCheck = errors.New("gift: the shop has to check composition and preparation")
)

// Features are what is on. Health on its own serves only one's own choices.
type Features struct {
	Gifts  bool `json:"gifts"`
	Health bool `json:"health"`
	// Protect: the kitchen may be told, with the person's own consent. It means nothing without Health.
	Protect bool `json:"protect,omitempty"`
}

func (f Features) Any() bool { return f.Gifts || f.Health }

// Querier is a transaction or the pool.
type Querier interface {
	Query(context.Context, string, ...any) (pgx.Rows, error)
	QueryRow(context.Context, string, ...any) pgx.Row
}

type Service struct {
	pool  *pgxpool.Pool
	vault *verify.Vault
	env   Features
}

// New reads MC_FEATURE_GIFTS and MC_FEATURE_HEALTH, both off unless set to "on".
func New(pool *pgxpool.Pool, vault *verify.Vault) *Service {
	return &Service{pool: pool, vault: vault, env: Features{
		Gifts:   os.Getenv("MC_FEATURE_GIFTS") == "on",
		Health:  os.Getenv("MC_FEATURE_HEALTH") == "on",
		Protect: feature.Env(feature.Protect),
	}}
}

// Features says what is on now: the environment, less what was switched off without a restart. When the switch
// cannot be read, everything is off.
func (s *Service) Features(ctx context.Context, q Querier) (Features, error) {
	f := s.env
	if !f.Any() {
		return f, nil
	}
	if q == nil {
		q = s.pool
	}
	rows, err := q.Query(ctx, `SELECT feature FROM platform_switch WHERE off`)
	if err != nil {
		return Features{}, err
	}
	off, err := pgx.CollectRows(rows, pgx.RowTo[string])
	if err != nil {
		return Features{}, err
	}
	f.Gifts = f.Gifts && !slices.Contains(off, "gifts")
	f.Health = f.Health && !slices.Contains(off, "health")
	f.Protect = f.Protect && f.Health && !slices.Contains(off, feature.Protect)
	return f, nil
}

// Switch turns a function off, or back to what the environment says.
func Switch(ctx context.Context, pool *pgxpool.Pool, feature string, off bool) error {
	_, err := pool.Exec(ctx, `
		INSERT INTO platform_switch (feature, off) VALUES ($1, $2)
		ON CONFLICT (feature) DO UPDATE SET off = excluded.off, changed_at = now()`, feature, off)
	return err
}

// lock holds the account for the length of the transaction: who reads it to serve a choice and who changes a
// consent, an allergy or a permission never run at the same time over the same person.
func lock(ctx context.Context, tx pgx.Tx, accountID, mode string) error {
	var one int
	err := tx.QueryRow(ctx, `SELECT 1 FROM customer_account WHERE id = $1 FOR `+mode, accountID).Scan(&one)
	if errors.Is(err, pgx.ErrNoRows) {
		return ErrNotFound
	}
	return err
}

func consents(ctx context.Context, q Querier, accountID string) (map[string]bool, error) {
	rows, err := q.Query(ctx, `SELECT purpose FROM account_consent WHERE account_id = $1 AND revoked_at IS NULL`, accountID)
	if err != nil {
		return nil, err
	}
	list, err := pgx.CollectRows(rows, pgx.RowTo[string])
	if err != nil {
		return nil, err
	}
	out := map[string]bool{}
	for _, p := range list {
		out[p] = true
	}
	return out, nil
}

// needs are the consents a purpose stands on.
var needs = map[string][]string{Receive: nil, UseTastes: {Receive}, HealthSelf: nil, HealthGift: {Receive, HealthSelf}, HealthKitchen: {HealthSelf}}

// Allowed says whether a purpose belongs to a function that is on.
func (f Features) Allowed(purpose string) bool {
	switch purpose {
	case Receive, UseTastes:
		return f.Gifts
	case HealthSelf:
		return f.Health
	case HealthGift:
		return f.Gifts && f.Health
	case HealthKitchen:
		return f.Health && f.Protect
	}
	return false
}

// Grant records consent to one purpose, with the version of the notice that was shown.
func (s *Service) Grant(ctx context.Context, accountID, purpose, notice string) error {
	if notice != NoticeVersion {
		return ErrNotice
	}
	return pgx.BeginFunc(ctx, s.pool, func(tx pgx.Tx) error {
		if err := lock(ctx, tx, accountID, "UPDATE"); err != nil {
			return err
		}
		have, err := consents(ctx, tx, accountID)
		if err != nil {
			return err
		}
		for _, p := range needs[purpose] {
			if !have[p] {
				return ErrConsent
			}
		}
		if have[purpose] {
			return nil
		}
		_, err = tx.Exec(ctx, `INSERT INTO account_consent (account_id, purpose, notice_version) VALUES ($1, $2, $3)`, accountID, purpose, notice)
		return err
	})
}

// Revoke withdraws a consent at once, with everything that stood on it: the data it allowed to keep is deleted and
// the permissions and invitations it allowed end.
func (s *Service) Revoke(ctx context.Context, accountID, purpose string) error {
	drop := []string{purpose}
	for p, on := range needs {
		if slices.Contains(on, purpose) {
			drop = append(drop, p)
		}
	}
	return pgx.BeginFunc(ctx, s.pool, func(tx pgx.Tx) error {
		if err := lock(ctx, tx, accountID, "UPDATE"); err != nil {
			return err
		}
		if _, err := tx.Exec(ctx, `UPDATE account_consent SET revoked_at = now() WHERE account_id = $1 AND purpose = ANY($2) AND revoked_at IS NULL`,
			accountID, drop); err != nil {
			return err
		}
		var after []string
		if slices.Contains(drop, UseTastes) {
			after = append(after, `DELETE FROM account_taste WHERE account_id = $1`)
		}
		if purpose == HealthSelf {
			after = append(after, `DELETE FROM account_restriction WHERE account_id = $1`)
		}
		if purpose == Receive {
			after = append(after, `DELETE FROM gift_invite WHERE owner_id = $1`,
				`UPDATE gift_grant SET revoked_at = now() WHERE owner_id = $1 AND revoked_at IS NULL`)
		}
		for _, q := range after {
			if _, err := tx.Exec(ctx, q, accountID); err != nil {
				return err
			}
		}
		return nil
	})
}

// Later records "not now" to the invitation, so it is not asked again.
func (s *Service) Later(ctx context.Context, accountID string) error {
	_, err := s.pool.Exec(ctx, `UPDATE customer_account SET gift_later_at = now() WHERE id = $1`, accountID)
	return err
}

type Invite struct {
	ID    string `json:"id"`
	Label string `json:"label"`
}

// Permission is one end of a permission to choose presents: Name is the other person, as far as they can be told.
type Permission struct {
	ID    string `json:"id"`
	Name  string `json:"name"`
	Label string `json:"label"`
}

// State is what the person sees about themselves. Allergies are read apart (Restriction).
type State struct {
	Consents []string     `json:"consents"`
	Later    bool         `json:"later"`
	Likes    []string     `json:"likes"`
	Avoids   []string     `json:"avoids"`
	Invites  []Invite     `json:"invites"`
	Given    []Permission `json:"given"`    // who may choose presents for the person
	Received []Permission `json:"received"` // for whom the person may choose
	Blocked  []Permission `json:"blocked"`  // whose invitations acceptance the person refuses
}

// The other person by their @ or, without one, the first word of their name.
const calledSQL = `coalesce('@' || (SELECT h.handle FROM account_handle h WHERE h.account_id = a.id), nullif(split_part(a.name, ' ', 1), ''), 'Pessoa sem nome')`

func permissions(ctx context.Context, q Querier, sql, accountID string) ([]Permission, error) {
	rows, err := q.Query(ctx, sql, accountID)
	if err != nil {
		return nil, err
	}
	return pgx.CollectRows(rows, pgx.RowToStructByPos[Permission])
}

const receivedSQL = `SELECT g.id::text, ` + calledSQL + `, '' FROM gift_grant g JOIN customer_account a ON a.id = g.owner_id
	WHERE g.giver_id = $1 AND g.revoked_at IS NULL ORDER BY g.created_at`

func (s *Service) State(ctx context.Context, accountID string) (State, error) {
	out := State{Consents: []string{}, Likes: []string{}, Avoids: []string{}, Invites: []Invite{}, Blocked: []Permission{}}
	have, err := consents(ctx, s.pool, accountID)
	if err != nil {
		return out, err
	}
	for p := range have {
		out.Consents = append(out.Consents, p)
	}
	slices.Sort(out.Consents)
	if err := s.pool.QueryRow(ctx, `SELECT gift_later_at IS NOT NULL FROM customer_account WHERE id = $1`, accountID).Scan(&out.Later); err != nil {
		return out, err
	}
	if out.Likes, out.Avoids, err = tastes(ctx, s.pool, accountID); err != nil {
		return out, err
	}
	rows, err := s.pool.Query(ctx, `SELECT id::text, label FROM gift_invite
		WHERE owner_id = $1 AND used_at IS NULL AND revoked_at IS NULL ORDER BY created_at`, accountID)
	if err != nil {
		return out, err
	}
	if out.Invites, err = pgx.CollectRows(rows, pgx.RowToStructByPos[Invite]); err != nil {
		return out, err
	}
	if out.Given, err = permissions(ctx, s.pool, `SELECT g.id::text, `+calledSQL+`, g.label
		FROM gift_grant g JOIN customer_account a ON a.id = g.giver_id
		WHERE g.owner_id = $1 AND g.revoked_at IS NULL ORDER BY g.created_at`, accountID); err != nil {
		return out, err
	}
	if out.Received, err = permissions(ctx, s.pool, receivedSQL, accountID); err != nil {
		return out, err
	}
	out.Blocked, err = permissions(ctx, s.pool, `SELECT g.id::text, `+calledSQL+`, g.label
		FROM gift_block g JOIN customer_account a ON a.id = g.blocked_id WHERE g.owner_id = $1 ORDER BY g.created_at`, accountID)
	return out, err
}

// Received lists the people the account may choose a present for.
func (s *Service) Received(ctx context.Context, q Querier, accountID string) ([]Permission, error) {
	return permissions(ctx, q, receivedSQL, accountID)
}

func tastes(ctx context.Context, q Querier, accountID string) (likes, avoids []string, err error) {
	err = q.QueryRow(ctx, `SELECT likes, avoids FROM account_taste WHERE account_id = $1`, accountID).Scan(&likes, &avoids)
	if errors.Is(err, pgx.ErrNoRows) {
		return []string{}, []string{}, nil
	}
	return likes, avoids, err
}

func pick(typed, from []string) ([]string, error) {
	out := []string{}
	for _, v := range typed {
		if !slices.Contains(from, v) {
			return nil, ErrInvalid
		}
		if !slices.Contains(out, v) {
			out = append(out, v)
		}
	}
	return out, nil
}

// SetTastes keeps what the person likes and would rather avoid, from a fixed list.
func (s *Service) SetTastes(ctx context.Context, accountID string, likes, avoids []string) error {
	likes, err := pick(likes, Tastes)
	if err != nil {
		return err
	}
	if avoids, err = pick(avoids, Tastes); err != nil {
		return err
	}
	if slices.ContainsFunc(likes, func(v string) bool { return slices.Contains(avoids, v) }) {
		return ErrInvalid
	}
	return pgx.BeginFunc(ctx, s.pool, func(tx pgx.Tx) error {
		if err := s.consented(ctx, tx, accountID, UseTastes); err != nil {
			return err
		}
		_, err := tx.Exec(ctx, `INSERT INTO account_taste (account_id, likes, avoids) VALUES ($1, $2, $3)
			ON CONFLICT (account_id) DO UPDATE SET likes = excluded.likes, avoids = excluded.avoids`, accountID, likes, avoids)
		return err
	})
}

// consented locks the account and requires a consent.
func (s *Service) consented(ctx context.Context, tx pgx.Tx, accountID, purpose string) error {
	if err := lock(ctx, tx, accountID, "UPDATE"); err != nil {
		return err
	}
	have, err := consents(ctx, tx, accountID)
	if err == nil && !have[purpose] {
		err = ErrConsent
	}
	return err
}

// Declared is what the person said about allergies. Told false means nothing was ever said, which is not the same
// as saying there are none; neither makes anything safe.
type Declared struct {
	Restriction
	Told      bool       `json:"told"`
	UpdatedAt *time.Time `json:"updatedAt"`
}

const sealOwner = "gift-restriction:"

// Restriction reads the allergies of the person, for the person or for the engine.
func (s *Service) Restriction(ctx context.Context, q Querier, accountID string) (Declared, error) {
	out := Declared{Restriction: Restriction{Allergens: []string{}}}
	if q == nil {
		q = s.pool
	}
	var sealed []byte
	err := q.QueryRow(ctx, `SELECT sealed, updated_at FROM account_restriction WHERE account_id = $1`, accountID).Scan(&sealed, &out.UpdatedAt)
	if errors.Is(err, pgx.ErrNoRows) {
		return out, nil
	}
	if err != nil {
		return out, err
	}
	raw, err := s.vault.Open(sealed, sealOwner+accountID)
	if err != nil {
		return out, err
	}
	out.Told = true
	return out, json.Unmarshal([]byte(raw), &out.Restriction)
}

// SetRestriction keeps what the person declares. An empty one says "none".
func (s *Service) SetRestriction(ctx context.Context, accountID string, r Restriction) error {
	var err error
	if r.Allergens, err = pick(r.Allergens, catalog.Allergens); err != nil {
		return err
	}
	raw, err := json.Marshal(r)
	if err != nil {
		return err
	}
	return pgx.BeginFunc(ctx, s.pool, func(tx pgx.Tx) error {
		if err := s.consented(ctx, tx, accountID, HealthSelf); err != nil {
			return err
		}
		_, err := tx.Exec(ctx, `INSERT INTO account_restriction (account_id, sealed) VALUES ($1, $2)
			ON CONFLICT (account_id) DO UPDATE SET sealed = excluded.sealed, updated_at = now()`, accountID, s.vault.Seal(string(raw), sealOwner+accountID))
		return err
	})
}

func hash(token string) []byte {
	sum := sha256.Sum256([]byte(token))
	return sum[:]
}

func label(s string) (string, error) {
	s = strings.TrimSpace(s)
	if !utf8.ValidString(s) || utf8.RuneCountInString(s) > 40 || strings.ContainsRune(s, 0) {
		return "", ErrInvalid
	}
	return s, nil
}

// NewInvite makes a private invitation. The token is returned once and never kept.
func (s *Service) NewInvite(ctx context.Context, accountID, name string) (Invite, string, error) {
	var out Invite
	name, err := label(name)
	if err != nil {
		return out, "", err
	}
	b := make([]byte, 32)
	rand.Read(b)
	token := base64.RawURLEncoding.EncodeToString(b)
	err = pgx.BeginFunc(ctx, s.pool, func(tx pgx.Tx) error {
		if err := s.consented(ctx, tx, accountID, Receive); err != nil {
			return err
		}
		var open int
		if err := tx.QueryRow(ctx, `SELECT count(*) FROM gift_invite
			WHERE owner_id = $1 AND used_at IS NULL AND revoked_at IS NULL`, accountID).Scan(&open); err != nil {
			return err
		}
		if open >= maxInvites {
			return ErrTooMany
		}
		return tx.QueryRow(ctx, `INSERT INTO gift_invite (token_hash, owner_id, label) VALUES ($1, $2, $3)
			RETURNING id::text, label`, hash(token), accountID, name).Scan(&out.ID, &out.Label)
	})
	return out, token, err
}

// EndInvite cancels an invitation of the person.
func (s *Service) EndInvite(ctx context.Context, accountID, id string) error {
	return one(s.pool.Exec(ctx, `UPDATE gift_invite SET revoked_at = now() WHERE id::text = $1 AND owner_id = $2 AND revoked_at IS NULL`, id, accountID))
}

// EndPermission ends a permission, from either end of it.
func (s *Service) EndPermission(ctx context.Context, accountID, id string) error {
	return pgx.BeginFunc(ctx, s.pool, func(tx pgx.Tx) error {
		var owner string
		err := tx.QueryRow(ctx, `SELECT owner_id::text FROM gift_grant WHERE id::text = $1 AND $2::uuid IN (owner_id, giver_id) AND revoked_at IS NULL`,
			id, accountID).Scan(&owner)
		if errors.Is(err, pgx.ErrNoRows) {
			return ErrNotFound
		}
		if err != nil {
			return err
		}
		// The owner's lock is what an order being sent holds.
		if err := lock(ctx, tx, owner, "UPDATE"); err != nil {
			return err
		}
		_, err = tx.Exec(ctx, `UPDATE gift_grant SET revoked_at = now() WHERE id::text = $1`, id)
		return err
	})
}

func one(tag interface{ RowsAffected() int64 }, err error) error {
	if err == nil && tag.RowsAffected() == 0 {
		return ErrNotFound
	}
	return err
}

// Redeem turns an invitation into a permission for who accepts it. Once.
func (s *Service) Redeem(ctx context.Context, giverID, token string) error {
	return pgx.BeginFunc(ctx, s.pool, func(tx pgx.Tx) error {
		var id, owner, name string
		err := tx.QueryRow(ctx, `SELECT id::text, owner_id::text, label FROM gift_invite
			WHERE token_hash = $1 AND used_at IS NULL AND revoked_at IS NULL FOR UPDATE`, hash(token)).Scan(&id, &owner, &name)
		if errors.Is(err, pgx.ErrNoRows) || (err == nil && owner == giverID) {
			return ErrNotFound
		}
		if err != nil {
			return err
		}
		if err := lock(ctx, tx, owner, "UPDATE"); err != nil {
			return err
		}
		have, err := consents(ctx, tx, owner)
		if err != nil {
			return err
		}
		if !have[Receive] {
			return ErrNotFound
		}
		// A blocked person is answered as if the invitation did not exist, and it stays open for who it was meant for.
		var blocked bool
		if err := tx.QueryRow(ctx, `SELECT EXISTS (SELECT 1 FROM gift_block WHERE owner_id = $1 AND blocked_id = $2)`, owner, giverID).Scan(&blocked); err != nil {
			return err
		}
		if blocked {
			return ErrNotFound
		}
		if _, err := tx.Exec(ctx, `UPDATE gift_grant SET revoked_at = now() WHERE owner_id = $1 AND giver_id = $2 AND revoked_at IS NULL`, owner, giverID); err != nil {
			return err
		}
		if _, err := tx.Exec(ctx, `INSERT INTO gift_grant (owner_id, giver_id, label) VALUES ($1, $2, $3)`, owner, giverID, name); err != nil {
			return err
		}
		_, err = tx.Exec(ctx, `UPDATE gift_invite SET used_at = now() WHERE id::text = $1`, id)
		return err
	})
}

// Choice is for whom something is being chosen. What it knows of the person stays in the server.
type Choice struct {
	// GrantID is the permission of a present; empty when the person chooses for themselves.
	GrantID     string
	owner       string
	restriction Restriction
	likes       []string
	avoids      []string
}

// Owner is the account the choice is made for. It stays in the server.
func (c *Choice) Owner() string { return c.owner }

// Shape is what of the shop's menu can be offered in this choice. Catalogue, builder, price, dates and order all
// go through it.
func (c *Choice) Shape(d catalog.Document) catalog.Document {
	return Prefer(Filter(d, c.restriction), c.likes, c.avoids)
}

// Key tells choices apart, for the idempotency of an order.
func (c *Choice) Key() string {
	if c.GrantID == "" {
		return Self
	}
	return c.GrantID
}

// Resolve reads, in the transaction that will use it, what the account may choose for: value is "me" or the id of
// a permission. Everything that does not allow it gives the same ErrUnavailable. password says the session was
// opened with a password: a link can be forwarded, and allergies are not served to it.
func (s *Service) Resolve(ctx context.Context, tx pgx.Tx, accountID, value string, password bool) (*Choice, error) {
	f, err := s.Features(ctx, tx)
	if err != nil {
		return nil, err
	}
	c := &Choice{}
	owner := accountID
	defer func() { c.owner = owner }()
	if value == Self {
		if !f.Health || !password {
			return nil, ErrUnavailable
		}
	} else {
		if !f.Gifts {
			return nil, ErrUnavailable
		}
		err := tx.QueryRow(ctx, `SELECT id::text, owner_id::text FROM gift_grant
			WHERE id::text = $1 AND giver_id = $2 AND revoked_at IS NULL`, value, accountID).Scan(&c.GrantID, &owner)
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrUnavailable
		}
		if err != nil {
			return nil, err
		}
	}
	// Whoever changes what follows waits for this transaction, and the other way round.
	if err := lock(ctx, tx, owner, "SHARE"); err != nil {
		return nil, ErrUnavailable
	}
	have, err := consents(ctx, tx, owner)
	if err != nil {
		return nil, err
	}
	if value != Self {
		// Read again under the lock: it may have just been ended.
		var live bool
		if err := tx.QueryRow(ctx, `SELECT revoked_at IS NULL FROM gift_grant WHERE id::text = $1`, c.GrantID).Scan(&live); err != nil || !live || !have[Receive] {
			return nil, ErrUnavailable
		}
		if have[UseTastes] {
			if c.likes, c.avoids, err = tastes(ctx, tx, owner); err != nil {
				return nil, err
			}
		}
	}
	use := HealthGift
	if value == Self {
		use = HealthSelf
	}
	if have[use] {
		declared, err := s.Restriction(ctx, tx, owner)
		if err != nil {
			return nil, err
		}
		// Switched off with something declared: not served, rather than served as if nothing had been said.
		if !declared.Empty() && !f.Health {
			return nil, ErrUnavailable
		}
		c.restriction = declared.Restriction
	}
	if value == Self && c.restriction.Empty() {
		return nil, ErrUnavailable
	}
	return c, nil
}

// Mark records that an order is a present, in the shop's transaction.
func Mark(ctx context.Context, tx pgx.Tx, orderID string, c *Choice) error {
	if c == nil || c.GrantID == "" {
		return nil
	}
	_, err := tx.Exec(ctx, `INSERT INTO order_gift (tenant_id, order_id, grant_id)
		VALUES (nullif(current_setting('app.tenant_id', true), '')::uuid, $1, $2) ON CONFLICT DO NOTHING`, orderID, c.GrantID)
	return err
}

// Presents says which of the orders of the shop are presents.
func Presents(ctx context.Context, tx pgx.Tx) (map[string]bool, error) {
	rows, err := tx.Query(ctx, `SELECT order_id::text FROM order_gift`)
	if err != nil {
		return nil, err
	}
	ids, err := pgx.CollectRows(rows, pgx.RowTo[string])
	out := map[string]bool{}
	for _, id := range ids {
		out[id] = true
	}
	return out, err
}

// Review says which confirmed presents of the shop have to be looked at again before they are made or handed
// over: something they were judged on changed after the check. It covers a permission that ended, what the person
// declares, the published menu and the shop's ingredients and recipes (a new supplier or recipe is recorded there).
// It never says which, so that it tells nothing about the person.
func Review(ctx context.Context, tx pgx.Tx) (map[string]bool, error) {
	rows, err := tx.Query(ctx, `
		SELECT o.order_id::text FROM order_gift o
		JOIN customer_order c ON c.tenant_id = o.tenant_id AND c.id = o.order_id
		JOIN order_pii p ON p.tenant_id = o.tenant_id AND p.order_id = o.order_id AND p.erased_at IS NULL
		LEFT JOIN gift_grant g ON g.id = o.grant_id
		LEFT JOIN order_delivery d ON d.tenant_id = o.tenant_id AND d.order_id = o.order_id
		WHERE c.status = 'CONFIRMADO' AND d.declared_at IS NULL AND o.checked_at IS NOT NULL AND (
		  g.id IS NULL OR g.revoked_at IS NOT NULL
		  OR EXISTS (SELECT 1 FROM account_consent x WHERE x.account_id = g.owner_id AND x.revoked_at > o.checked_at)
		  OR EXISTS (SELECT 1 FROM account_restriction x WHERE x.account_id = g.owner_id AND x.updated_at > o.checked_at)
		  OR EXISTS (SELECT 1 FROM catalog x WHERE x.published_at > o.checked_at)
		  OR EXISTS (SELECT 1 FROM cost_ingredient x WHERE x.updated_at > o.checked_at)
		  OR EXISTS (SELECT 1 FROM cost_sheet x WHERE x.updated_at > o.checked_at))`)
	if err != nil {
		return nil, err
	}
	ids, err := pgx.CollectRows(rows, pgx.RowTo[string])
	out := map[string]bool{}
	for _, id := range ids {
		out[id] = true
	}
	return out, err
}

// Accept is called before a shop confirms an order, in the same transaction. For a present it judges the choice
// again, against the menu and what the person declares today, and requires the shop to say it looked at
// composition and preparation. The answer never says why.
func (s *Service) Accept(ctx context.Context, tx pgx.Tx, orderID, userID string, lines []pricing.ExtraSelection, checked bool) error {
	var grant *string
	err := tx.QueryRow(ctx, `SELECT grant_id::text FROM order_gift WHERE order_id::text = $1`, orderID).Scan(&grant)
	if errors.Is(err, pgx.ErrNoRows) {
		return nil
	}
	if err != nil {
		return err
	}
	f, err := s.Features(ctx, tx)
	if err != nil {
		return err
	}
	if !f.Gifts || grant == nil {
		return ErrStale
	}
	var giver string
	if err := tx.QueryRow(ctx, `SELECT giver_id::text FROM gift_grant WHERE id::text = $1`, *grant).Scan(&giver); err != nil {
		return ErrStale
	}
	choice, err := s.Resolve(ctx, tx, giver, *grant, false)
	if errors.Is(err, ErrUnavailable) {
		return ErrStale
	}
	if err != nil {
		return err
	}
	if !choice.restriction.Empty() {
		v, err := catalog.Shown(ctx, tx, false)
		if err != nil {
			return err
		}
		doc := Filter(v.Document, choice.restriction)
		quote, err := pricing.ComputeCart(&doc, pricing.Cart{Extras: lines})
		if err != nil || !quote.Complete {
			return ErrStale
		}
	}
	if !checked {
		return ErrCheck
	}
	_, err = tx.Exec(ctx, `UPDATE order_gift SET checked_at = now(), checked_by = $2 WHERE order_id::text = $1`, orderID, userID)
	return err
}
