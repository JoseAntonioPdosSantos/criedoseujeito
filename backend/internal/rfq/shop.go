package rfq

import (
	"context"
	"errors"
	"slices"
	"strings"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/discover"
)

const thisShop = `nullif(current_setting('app.tenant_id', true), '')::uuid`

// TakesPart says whether the transaction's shop chose to receive requests.
func TakesPart(ctx context.Context, tx pgx.Tx) (in bool, err error) {
	err = tx.QueryRow(ctx, `SELECT EXISTS (SELECT 1 FROM rfq_shop WHERE opted_in)`).Scan(&in)
	return in, err
}

// SetPart records the choice.
func SetPart(ctx context.Context, tx pgx.Tx, in bool) error {
	_, err := tx.Exec(ctx, `INSERT INTO rfq_shop (tenant_id, opted_in) VALUES (`+thisShop+`, $1)
		ON CONFLICT (tenant_id) DO UPDATE SET opted_in = $1, updated_at = now()`, in)
	return err
}

// Own is the shop's offer on a request, and the contact once accepted.
type Own struct {
	PriceCents    int64  `json:"priceCents"`
	DeliveryCents *int64 `json:"deliveryCents"`
	Description   string `json:"description"`
	Status        string `json:"status"`
	ContactName   string `json:"contactName,omitempty"`
	ContactPhone  string `json:"contactPhone,omitempty"`
}

// Opportunity is a request the shop may answer, or answered. It says nothing of who asked.
type Opportunity struct {
	Request
	Offer *Own `json:"offer"`
}

// fits says whether the transaction's shop, as listed in the search, may see requests, and of which city and kinds.
func fits(ctx context.Context, tx pgx.Tx) (city, uf string, kinds []string, err error) {
	in, err := TakesPart(ctx, tx)
	if err != nil {
		return "", "", nil, err
	}
	if !in {
		return "", "", nil, ErrNotIn
	}
	l, status, err := discover.Load(ctx, tx)
	if err != nil {
		return "", "", nil, err
	}
	if status.State != discover.Eligible {
		return "", "", nil, ErrNotIn
	}
	// A kind is a category or the name of a product on offer.
	for _, c := range l.Shop.Categories {
		kinds = append(kinds, discover.Fold(c))
	}
	for _, p := range l.Products {
		kinds = append(kinds, discover.Fold(p.Name))
	}
	return discover.CityKey(l.Shop.City), l.Shop.State, kinds, nil
}

// makes says whether what was asked is one of the kinds, or a whole word of one: "bolo" finds "bolo de festa".
func makes(kinds []string, asked string) bool {
	a := " " + discover.Fold(asked) + " "
	return slices.ContainsFunc(kinds, func(k string) bool { return strings.Contains(" "+k+" ", a) })
}

// Opportunities are the open requests that fit the shop and those it answered.
func Opportunities(ctx context.Context, tx pgx.Tx, now time.Time) ([]Opportunity, error) {
	city, uf, kinds, err := fits(ctx, tx)
	if err != nil {
		return nil, err
	}
	rows, err := tx.Query(ctx, `SELECT `+columns+` FROM rfq_request r WHERE (status = 'OPEN' AND expires_at > $3 AND city_key = $1 AND uf = $2)
		OR EXISTS (SELECT 1 FROM rfq_offer o WHERE o.request_id = r.id) ORDER BY day LIMIT 100`, city, uf, now)
	if err != nil {
		return nil, err
	}
	all, err := pgx.CollectRows(rows, pgx.RowToStructByPos[Request])
	if err != nil {
		return nil, err
	}
	out := []Opportunity{}
	for _, r := range all {
		o := Opportunity{Request: r}
		var own Own
		err := tx.QueryRow(ctx, `SELECT price_cents, delivery_cents, description, status, contact_name, contact_phone FROM rfq_offer WHERE request_id::text = $1`, r.ID).
			Scan(&own.PriceCents, &own.DeliveryCents, &own.Description, &own.Status, &own.ContactName, &own.ContactPhone)
		switch {
		case err == nil:
			o.Offer = &own
		case !errors.Is(err, pgx.ErrNoRows):
			return nil, err
		case !makes(kinds, r.Category):
			continue
		}
		out = append(out, o)
	}
	return out, nil
}

// Proposal is what the shop writes.
type Proposal struct {
	RequestID     string
	PriceCents    int64
	DeliveryCents *int64
	Description   string
}

// Check trims and refuses.
func (p *Proposal) Check() error {
	if p.PriceCents < 1 || p.PriceCents > 100_000_000 || p.DeliveryCents != nil && (*p.DeliveryCents < 0 || *p.DeliveryCents > 100_000_000) {
		return &FieldError{"priceCents", "Informe o valor."}
	}
	return screen("description", &p.Description, 500)
}

// Propose sends the shop's offer, one per request.
func Propose(ctx context.Context, tx pgx.Tx, userID string, p Proposal, now time.Time) error {
	if err := p.Check(); err != nil {
		return err
	}
	open, err := Opportunities(ctx, tx, now)
	if err != nil {
		return err
	}
	i := slices.IndexFunc(open, func(o Opportunity) bool { return o.ID == p.RequestID })
	if i < 0 {
		return ErrNotFound
	}
	if open[i].Status != "OPEN" || open[i].Offer != nil {
		return ErrState
	}
	// One offer at a time counts the places of a request.
	if _, err := tx.Exec(ctx, `SELECT pg_advisory_xact_lock(hashtextextended('rfq-offer:' || $1, 0))`, p.RequestID); err != nil {
		return err
	}
	var offers int
	if err := tx.QueryRow(ctx, `SELECT count(*) FROM rfq_offer_ref WHERE request_id::text = $1`, p.RequestID).Scan(&offers); err != nil {
		return err
	}
	if offers >= MaxOffers {
		return ErrQuota
	}
	if _, err := tx.Exec(ctx, `INSERT INTO rfq_offer (tenant_id, request_id, price_cents, delivery_cents, description, created_by)
		VALUES (`+thisShop+`, $1, $2, $3, $4, $5)`, p.RequestID, p.PriceCents, p.DeliveryCents, p.Description, userID); err != nil {
		return err
	}
	_, err = tx.Exec(ctx, `INSERT INTO rfq_offer_ref (request_id, tenant_id) VALUES ($1, `+thisShop+`) ON CONFLICT DO NOTHING`, p.RequestID)
	return err
}

// Answer is what a shop does with its offer: withdraw it while it waits, confirm or decline once chosen.
func Answer(ctx context.Context, tx pgx.Tx, requestID, action string) error {
	moves := map[string]struct{ from, to string }{"withdraw": {"SENT", "WITHDRAWN"}, "confirm": {"ACCEPTED", "CONFIRMED"}, "decline": {"ACCEPTED", "DECLINED"}}
	m, ok := moves[action]
	if !ok {
		return ErrNotFound
	}
	tag, err := tx.Exec(ctx, `UPDATE rfq_offer SET status = $3,
		contact_name = CASE WHEN $3 = 'DECLINED' THEN '' ELSE contact_name END,
		contact_phone = CASE WHEN $3 = 'DECLINED' THEN '' ELSE contact_phone END
		WHERE request_id::text = $1 AND status = $2`, requestID, m.from, m.to)
	if err == nil && tag.RowsAffected() == 0 {
		err = ErrState
	}
	return err
}

// Hold takes a request out of sight, for the platform's moderation.
func Hold(ctx context.Context, pool *pgxpool.Pool, id string) error {
	tag, err := pool.Exec(ctx, `UPDATE rfq_request SET status = 'HELD' WHERE id::text = $1 AND status IN ('DRAFT', 'OPEN')`, id)
	if err == nil && tag.RowsAffected() == 0 {
		err = ErrNotFound
	}
	return err
}

// KeepDays is how long after the day asked a contact stays with an offer.
const KeepDays = 30

// Sweep erases old contacts.
func Sweep(ctx context.Context, pool *pgxpool.Pool, now time.Time) error {
	rows, err := pool.Query(ctx, `SELECT DISTINCT tenant_id::text FROM rfq_offer_ref`)
	if err != nil {
		return err
	}
	shops, err := pgx.CollectRows(rows, pgx.RowTo[string])
	if err != nil {
		return err
	}
	for _, shop := range shops {
		if err := db.WithTenant(ctx, pool, shop, func(tx pgx.Tx) error {
			_, err := tx.Exec(ctx, `UPDATE rfq_offer o SET contact_name = '', contact_phone = '' FROM rfq_request r
				WHERE r.id = o.request_id AND o.contact_phone <> '' AND r.day < $1::date - $2::int`, now, KeepDays)
			return err
		}); err != nil {
			return err
		}
	}
	return nil
}
