// Package protect is the kitchen's side of a declared food restriction (decision 0069). When the person allowed it,
// the order carries to the production, and to nobody else, the least it needs; it is not confirmed nor handed over
// until who produces reviewed ingredients, process and cross contact, and any change of what that review stood on
// makes it be done again. Nothing here says a product is safe.
//
// Contracts for who builds on it (the kitchen protection and the regulatory radar to come): Attach records a
// protection with the order; Gate is the only question the order's life asks; List is the only reader of what is
// restricted; Review is the only way to clear; Taxonomy names what can be declared.
package protect

import (
	"context"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"slices"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"criedoseujeito/api/internal/catalog"
	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/feature"
	"criedoseujeito/api/internal/gift"
	"criedoseujeito/api/internal/pricing"
	"criedoseujeito/api/internal/verify"
)

// TaxonomyVersion names the list of what can be declared. It is the menu's own list: no specialist reviewed it.
const TaxonomyVersion = "2027-01"

// Presence is what a shop says of an option for one item of the taxonomy. The absence of a declaration is never
// read as "free of".
var Presence = []string{"CONTAINS", "MAY_CONTAIN", "NOT_DECLARED", "NOT_REVIEWED"}

// Item is one entry of the taxonomy.
type Item struct {
	Code    string `json:"code"`
	Source  string `json:"source"`
	Version string `json:"version"`
}

// Taxonomy lists what can be declared now.
func Taxonomy() []Item {
	out := []Item{}
	for _, a := range catalog.Allergens {
		out = append(out, Item{a, "lista do cardápio, sem revisão de especialista", TaxonomyVersion})
	}
	return out
}

// Where a protected order stands.
const (
	Pending   = "PENDING"   // nobody reviewed what holds today
	Cleared   = "CLEARED"   // the production says it can keep the procedure
	Refused   = "REFUSED"   // it cannot
	Clarify   = "CLARIFY"   // it needs to talk with the customer first
	Blocked   = "BLOCKED"   // the order as chosen does not fit what holds today
	Withdrawn = "WITHDRAWN" // the authorisation ended before the shop confirmed
)

var (
	// ErrHeld: the order waits for the production. It never says why.
	ErrHeld     = errors.New("protect: the order waits for the kitchen's review")
	ErrNotFound = errors.New("protect: not found")
	ErrReview   = errors.New("protect: the review cannot be recorded like this")
)

const seal = "order-protection:"

// Service needs what reads and seals the declaration.
type Service struct {
	vault *verify.Vault
	gifts *gift.Service
}

// New builds it.
func New(vault *verify.Vault, gifts *gift.Service) *Service { return &Service{vault, gifts} }

// allowed says whether the person still allows the kitchen to be told, for this kind of order.
func allowed(ctx context.Context, tx pgx.Tx, accountID string, grantID *string) (bool, error) {
	need := []string{gift.HealthSelf, gift.HealthKitchen}
	if grantID != nil {
		need = append(need, gift.HealthGift, gift.Receive)
	}
	var have int
	if err := tx.QueryRow(ctx, `SELECT count(DISTINCT purpose) FROM account_consent WHERE account_id = $1 AND revoked_at IS NULL AND purpose = ANY($2)`,
		accountID, need).Scan(&have); err != nil || have != len(need) {
		return false, err
	}
	if grantID == nil {
		return true, nil
	}
	var live bool
	err := tx.QueryRow(ctx, `SELECT EXISTS (SELECT 1 FROM gift_grant WHERE id = $1 AND owner_id = $2 AND revoked_at IS NULL)`, *grantID, accountID).Scan(&live)
	return live, err
}

// Attach records, in the order's own transaction, what the kitchen has to know of the person a choice was made for.
// Without the function, the authorisation or anything declared, nothing is recorded.
func (s *Service) Attach(ctx context.Context, tx pgx.Tx, orderID string, c *gift.Choice) error {
	if c == nil || !feature.On(ctx, tx, feature.Protect) {
		return nil
	}
	var grant *string
	if c.GrantID != "" {
		grant = &c.GrantID
	}
	ok, err := allowed(ctx, tx, c.Owner(), grant)
	if err != nil || !ok {
		return err
	}
	declared, err := s.gifts.Restriction(ctx, tx, c.Owner())
	if err != nil || declared.Empty() {
		return err
	}
	raw, err := json.Marshal(declared.Restriction)
	if err != nil {
		return err
	}
	_, err = tx.Exec(ctx, `INSERT INTO order_protection (tenant_id, order_id, account_id, grant_id, sealed)
		VALUES (nullif(current_setting('app.tenant_id', true), '')::uuid, $1, $2, $3, $4) ON CONFLICT DO NOTHING`,
		orderID, c.Owner(), grant, s.vault.Seal(string(raw), seal+orderID))
	return err
}

// Protection is an order as the production sees it.
type Protection struct {
	OrderID string `json:"orderId"`
	State   string `json:"state"`
	// Allergens and Other are the least the production needs; empty when the authorisation ended before the
	// confirmation, or after the data was erased.
	Allergens []string `json:"allergens"`
	Other     bool     `json:"other"`
	// Ended: the authorisation was withdrawn after the shop had confirmed; the care stays until it is delivered.
	Ended bool `json:"ended"`
	// Reassess: there was a review, and something it stood on changed since.
	Reassess bool `json:"reassess"`
	// ReviewedAt and ReviewedOn are of the review that holds today: when, and over which versions.
	ReviewedAt *time.Time `json:"reviewedAt,omitempty"`
	ReviewedOn string     `json:"reviewedOn,omitempty"`

	basis    string
	versions string
}

// Status works out where a protected order stands today; nil when the order is not protected.
func (s *Service) Status(ctx context.Context, tx pgx.Tx, orderID string) (*Protection, error) {
	var account, status string
	var grant *string
	var sealed []byte
	var lines []byte
	err := tx.QueryRow(ctx, `SELECT p.account_id::text, p.grant_id::text, p.sealed, o.status, coalesce(o.snapshot->'lines', '[]')
		FROM order_protection p JOIN customer_order o ON o.tenant_id = p.tenant_id AND o.id = p.order_id WHERE p.order_id::text = $1`, orderID).
		Scan(&account, &grant, &sealed, &status, &lines)
	if errors.Is(err, pgx.ErrNoRows) {
		return nil, nil
	}
	if err != nil {
		return nil, err
	}
	out := &Protection{OrderID: orderID, State: Pending, Allergens: []string{}}
	live, err := allowed(ctx, tx, account, grant)
	if err != nil {
		return nil, err
	}
	if !live && status != "CONFIRMADO" || sealed == nil {
		out.State = Withdrawn
		return out, nil
	}
	out.Ended = !live
	raw, err := s.vault.Open(sealed, seal+orderID)
	if err != nil {
		return nil, err
	}
	var kept gift.Restriction
	if err := json.Unmarshal([]byte(raw), &kept); err != nil {
		return nil, err
	}
	out.Allergens, out.Other = kept.Allergens, kept.Other
	// What holds today: what was kept with the order and, while it is allowed, what the person declares now.
	now := kept
	if live {
		declared, err := s.gifts.Restriction(ctx, tx, account)
		if err != nil {
			return nil, err
		}
		for _, a := range declared.Allergens {
			if !slices.Contains(now.Allergens, a) {
				now.Allergens = append(now.Allergens, a)
			}
		}
		now.Other = now.Other || declared.Other
		out.Allergens, out.Other = now.Allergens, now.Other
	}
	var state string
	if err := tx.QueryRow(ctx, `SELECT concat_ws('|',
		  (SELECT max(granted_at)::text FROM account_consent WHERE account_id = $1 AND purpose = 'HEALTH_KITCHEN' AND revoked_at IS NULL),
		  (SELECT updated_at::text FROM account_restriction WHERE account_id = $1),
		  (SELECT max(version)::text || ' ' || max(published_at)::text FROM catalog WHERE published_at IS NOT NULL),
		  (SELECT max(updated_at)::text FROM cost_ingredient), (SELECT max(updated_at)::text FROM cost_sheet),
		  (SELECT max(activated_at)::text FROM regulatory_change WHERE status = 'ACTIVE'))`, account).Scan(&state); err != nil {
		return nil, err
	}
	sum := sha256.Sum256([]byte(TaxonomyVersion + "|" + raw + "|" + state + "|" + string(lines)))
	out.basis = hex.EncodeToString(sum[:])
	var guidance string
	if err := tx.QueryRow(ctx, `SELECT coalesce((SELECT 'orientação aplicada em ' || to_char(max(activated_at) AT TIME ZONE 'UTC', 'YYYY-MM-DD') || ' (UTC)'
		FROM regulatory_change WHERE status = 'ACTIVE' HAVING max(activated_at) IS NOT NULL), 'sem orientação aplicada')`).Scan(&guidance); err != nil {
		return nil, err
	}

	// The order as chosen has to fit the menu of today without the restricted things.
	var selections []pricing.ExtraSelection
	if err := json.Unmarshal(lines, &selections); err != nil {
		return nil, err
	}
	v, err := catalog.Published(ctx, tx)
	if err != nil && !errors.Is(err, catalog.ErrNotPublished) {
		return nil, err
	}
	doc := gift.Filter(v.Document, now)
	if quote, err := pricing.ComputeCart(&doc, pricing.Cart{Extras: selections}); len(selections) == 0 || err != nil || !quote.Complete {
		out.State = Blocked
		err := tx.QueryRow(ctx, `SELECT EXISTS (SELECT 1 FROM order_protection_review WHERE order_id::text = $1)`, orderID).Scan(&out.Reassess)
		return out, err
	}
	out.versions = fmt.Sprintf("lista de alergênicos %s · cardápio versão %d · %s", TaxonomyVersion, v.Version, guidance)
	var decision, basis, versions string
	var at time.Time
	err = tx.QueryRow(ctx, `SELECT decision, basis, versions, at FROM order_protection_review WHERE order_id::text = $1 ORDER BY id DESC LIMIT 1`, orderID).
		Scan(&decision, &basis, &versions, &at)
	switch {
	case errors.Is(err, pgx.ErrNoRows):
	case err != nil:
		return nil, err
	case basis == out.basis:
		out.State = map[string]string{"CAN": Cleared, "CANNOT": Refused, "CLARIFY": Clarify}[decision]
		out.ReviewedAt, out.ReviewedOn = &at, versions
	default:
		out.Reassess = true
	}
	return out, nil
}

// hold keeps still, until the transaction ends, the order and the person whose restriction it carries: a
// withdrawal or a new declaration cannot land between what is checked and what is done on that check.
func hold(ctx context.Context, tx pgx.Tx, orderID string) error {
	var account string
	err := tx.QueryRow(ctx, `SELECT account_id::text FROM order_protection WHERE order_id::text = $1`, orderID).Scan(&account)
	if errors.Is(err, pgx.ErrNoRows) {
		return nil
	}
	if err != nil {
		return err
	}
	if _, err := tx.Exec(ctx, `SELECT 1 FROM customer_order WHERE id::text = $1 FOR UPDATE`, orderID); err != nil {
		return err
	}
	_, err = tx.Exec(ctx, `SELECT 1 FROM customer_account WHERE id::text = $1 FOR UPDATE`, account)
	return err
}

// Gate lets an order be confirmed or handed over: an unprotected one always, a protected one only when cleared.
// It holds with the function switched off too: what was recorded is still owed.
func (s *Service) Gate(ctx context.Context, tx pgx.Tx, orderID string) error {
	if err := hold(ctx, tx, orderID); err != nil {
		return err
	}
	p, err := s.Status(ctx, tx, orderID)
	if err != nil || p == nil || p.State == Cleared {
		return err
	}
	return ErrHeld
}

// Protected says which orders of the shop carry a protection, with nothing about it.
func Protected(ctx context.Context, tx pgx.Tx) (map[string]bool, error) {
	rows, err := tx.Query(ctx, `SELECT order_id::text FROM order_protection`)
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

// Is says whether one order is protected.
func Is(ctx context.Context, tx pgx.Tx, orderID string) (ok bool, err error) {
	err = tx.QueryRow(ctx, `SELECT EXISTS (SELECT 1 FROM order_protection WHERE order_id::text = $1)`, orderID).Scan(&ok)
	return ok, err
}

// Check is what the person of the production answers.
type Check struct {
	Decision                           string // CAN, CANNOT or CLARIFY
	Ingredients, Process, CrossContact bool
}

// Review records the answer of who produces, on what holds at this moment. CAN asks for the three checks.
func (s *Service) Review(ctx context.Context, tx pgx.Tx, orderID, userID string, c Check) error {
	if !slices.Contains([]string{"CAN", "CANNOT", "CLARIFY"}, c.Decision) {
		return ErrReview
	}
	// One review of an order at a time, over what cannot change while it is recorded.
	if err := hold(ctx, tx, orderID); err != nil {
		return err
	}
	p, err := s.Status(ctx, tx, orderID)
	if err != nil {
		return err
	}
	if p == nil {
		return ErrNotFound
	}
	if p.State == Withdrawn || c.Decision == "CAN" && (p.State == Blocked || !c.Ingredients || !c.Process || !c.CrossContact) {
		return ErrReview
	}
	_, err = tx.Exec(ctx, `INSERT INTO order_protection_review (tenant_id, order_id, user_id, decision, ingredients, process, cross_contact, basis, versions)
		VALUES (nullif(current_setting('app.tenant_id', true), '')::uuid, $1, $2, $3, $4, $5, $6, $7, $8)`,
		orderID, userID, c.Decision, c.Ingredients, c.Process, c.CrossContact, p.basis, p.versions)
	return err
}

// KeepDays is how long after the day of the order the restriction stays with it. The legal term is not settled.
const KeepDays = 30

// Sweep erases what is no longer owed: old orders, erased personal data and accounts that are gone.
func Sweep(ctx context.Context, pool *pgxpool.Pool, now time.Time) (erased int64, err error) {
	rows, err := pool.Query(ctx, `SELECT id::text FROM tenant`)
	if err != nil {
		return 0, err
	}
	shops, err := pgx.CollectRows(rows, pgx.RowTo[string])
	if err != nil {
		return 0, err
	}
	for _, shop := range shops {
		if err := db.WithTenant(ctx, pool, shop, func(tx pgx.Tx) error {
			tag, err := tx.Exec(ctx, `UPDATE order_protection p SET sealed = NULL FROM customer_order o
				WHERE o.tenant_id = p.tenant_id AND o.id = p.order_id AND p.sealed IS NOT NULL AND (o.day < $1::date - $2::int
				  OR EXISTS (SELECT 1 FROM order_pii x WHERE x.order_id = p.order_id AND x.erased_at IS NOT NULL)
				  OR NOT EXISTS (SELECT 1 FROM customer_account a WHERE a.id = p.account_id))`, now, KeepDays)
			erased += tag.RowsAffected()
			return err
		}); err != nil {
			return erased, err
		}
	}
	return erased, nil
}
