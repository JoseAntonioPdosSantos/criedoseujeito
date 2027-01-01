// Package rfq is a request for a quote between shops (decision 0071). Who asks is not identified to anyone until
// accepting one offer, and then only to that shop. Only shops that chose to take part and are listed in the search
// see requests of their city and of what they make. Nothing here is an order, a reservation or a payment.
//
// Contracts: Request.Check screens what is written; Opportunities and Propose are the shop's side, in its
// transaction; Create, Publish, Mine, Accept and Close are the person's.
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
	"criedoseujeito/api/internal/textguard"
)

// Limits. They bound the noise a person or a shop can make.
const (
	MaxOpen   = 3
	MaxPerDay = 5
	MaxOffers = 8
	MaxDrafts = 10
	TTL       = 7 * 24 * time.Hour
)

var (
	ErrNotFound = errors.New("rfq: not found")
	ErrState    = errors.New("rfq: not in that step")
	ErrQuota    = errors.New("rfq: limit reached")
	ErrConsent  = errors.New("rfq: the contact was not authorised")
	ErrNotIn    = errors.New("rfq: the shop does not take part")
)

// FieldError is a refusal of one field, said to whoever wrote it.
type FieldError struct{ Field, Message string }

func (e *FieldError) Error() string { return e.Field + ": " + e.Message }

// Request is what is asked for.
type Request struct {
	ID          string     `json:"id"`
	Category    string     `json:"category"`
	Description string     `json:"description"`
	City        string     `json:"city"`
	UF          string     `json:"uf"`
	Day         string     `json:"day"`
	Quantity    int        `json:"quantity"`
	BudgetCents *int64     `json:"budgetCents"`
	Delivery    bool       `json:"delivery"`
	Status      string     `json:"status"`
	ExpiresAt   *time.Time `json:"expiresAt"`
}

const columns = `id::text, category, description, city, uf, day::text, quantity, budget_cents, delivery,
	CASE WHEN status = 'OPEN' AND expires_at <= now() THEN 'EXPIRED' ELSE status END, expires_at`

// text screens free text that a stranger will read.
func screen(field string, value *string, max int) error {
	v, ok := textguard.Plain(*value, max)
	switch {
	case v == "" || !ok:
		return &FieldError{field, "Preencha, sem marcação e sem passar do tamanho."}
	case textguard.Contact(v):
		return &FieldError{field, "Não inclua endereço, telefone, e-mail ou rede social."}
	case textguard.Health(v):
		return &FieldError{field, "Não escreva sobre saúde, alergia ou restrição alimentar: trate isso em particular com a loja escolhida."}
	}
	*value = v
	return nil
}

// Check trims and refuses.
func (r *Request) Check(now time.Time) error {
	if err := screen("category", &r.Category, 60); err != nil {
		return err
	}
	if err := screen("description", &r.Description, 500); err != nil {
		return err
	}
	if err := screen("city", &r.City, 80); err != nil {
		return err
	}
	r.UF = strings.ToUpper(strings.TrimSpace(r.UF))
	day, err := time.Parse("2006-01-02", r.Day)
	switch {
	case len(r.UF) != 2 || r.UF[0] < 'A' || r.UF[0] > 'Z' || r.UF[1] < 'A' || r.UF[1] > 'Z':
		return &FieldError{"uf", "O estado tem duas letras."}
	case err != nil || !day.After(now) || day.After(now.AddDate(1, 0, 0)):
		return &FieldError{"day", "Escolha uma data a partir de amanhã, em até um ano."}
	case r.Quantity < 1 || r.Quantity > 10000:
		return &FieldError{"quantity", "Informe a quantidade."}
	case r.BudgetCents != nil && (*r.BudgetCents <= 0 || *r.BudgetCents > 100_000_000):
		return &FieldError{"budgetCents", "Valor inválido."}
	}
	return nil
}

// Create keeps a draft, seen by nobody else.
func Create(ctx context.Context, pool *pgxpool.Pool, accountID string, r Request, now time.Time) (string, error) {
	if err := r.Check(now); err != nil {
		return "", err
	}
	var id string
	err := pool.QueryRow(ctx, `INSERT INTO rfq_request (account_id, category, description, city, city_key, uf, day, quantity, budget_cents, delivery)
		SELECT $1, $2, $3, $4, $5, $6, $7, $8, $9, $10
		WHERE (SELECT count(*) FROM rfq_request WHERE account_id = $1 AND status = 'DRAFT') < $11 RETURNING id::text`,
		accountID, r.Category, r.Description, r.City, discover.CityKey(r.City), r.UF, r.Day, r.Quantity, r.BudgetCents, r.Delivery, MaxDrafts).Scan(&id)
	if errors.Is(err, pgx.ErrNoRows) {
		err = ErrQuota
	}
	return id, err
}

// Publish lets the shops see a draft, within the quotas.
func Publish(ctx context.Context, pool *pgxpool.Pool, accountID, id string, now time.Time) error {
	return pgx.BeginFunc(ctx, pool, func(tx pgx.Tx) error {
		// One publication of an account at a time.
		if _, err := tx.Exec(ctx, `SELECT pg_advisory_xact_lock(hashtextextended('rfq:' || $1, 0))`, accountID); err != nil {
			return err
		}
		var open, today int
		if err := tx.QueryRow(ctx, `SELECT count(*) FILTER (WHERE status = 'OPEN' AND expires_at > $2),
			count(*) FILTER (WHERE published_at > $2::timestamptz - interval '1 day') FROM rfq_request WHERE account_id = $1`, accountID, now).Scan(&open, &today); err != nil {
			return err
		}
		if open >= MaxOpen || today >= MaxPerDay {
			return ErrQuota
		}
		tag, err := tx.Exec(ctx, `UPDATE rfq_request SET status = 'OPEN', published_at = $3, expires_at = least($4, day::timestamptz)
			WHERE id::text = $1 AND account_id = $2 AND status = 'DRAFT' AND day > $3::date`, id, accountID, now, now.Add(TTL))
		if err == nil && tag.RowsAffected() == 0 {
			err = ErrState
		}
		return err
	})
}

// Close ends a request of the person, and removes it while it was only a draft.
func Close(ctx context.Context, pool *pgxpool.Pool, accountID, id string) error {
	tag, err := pool.Exec(ctx, `DELETE FROM rfq_request WHERE id::text = $1 AND account_id = $2 AND status = 'DRAFT'`, id, accountID)
	if err != nil || tag.RowsAffected() > 0 {
		return err
	}
	tag, err = pool.Exec(ctx, `UPDATE rfq_request SET status = 'CLOSED' WHERE id::text = $1 AND account_id = $2 AND status IN ('OPEN', 'HELD')`, id, accountID)
	if err == nil && tag.RowsAffected() == 0 {
		err = ErrNotFound
	}
	return err
}

// Offer is a proposal as whoever asked reads it.
type Offer struct {
	ID            string `json:"id"`
	Shop          string `json:"shop"`
	Slug          string `json:"slug"`
	PriceCents    int64  `json:"priceCents"`
	DeliveryCents *int64 `json:"deliveryCents"`
	Description   string `json:"description"`
	Status        string `json:"status"`
}

// Mine is a request with its offers.
type Mine struct {
	Request
	Offers []Offer `json:"offers"`
}

// shopsOf lists the shops that offered on a request.
func shopsOf(ctx context.Context, pool *pgxpool.Pool, requestID string) ([]string, error) {
	rows, err := pool.Query(ctx, `SELECT tenant_id::text FROM rfq_offer_ref WHERE request_id::text = $1`, requestID)
	if err != nil {
		return nil, err
	}
	return pgx.CollectRows(rows, pgx.RowTo[string])
}

// List is what the person asked and received.
func List(ctx context.Context, pool *pgxpool.Pool, accountID string) ([]Mine, error) {
	rows, err := pool.Query(ctx, `SELECT `+columns+` FROM rfq_request WHERE account_id = $1 ORDER BY created_at DESC LIMIT 30`, accountID)
	if err != nil {
		return nil, err
	}
	requests, err := pgx.CollectRows(rows, pgx.RowToStructByPos[Request])
	if err != nil {
		return nil, err
	}
	out := []Mine{}
	for _, r := range requests {
		m := Mine{r, []Offer{}}
		shops, err := shopsOf(ctx, pool, r.ID)
		if err != nil {
			return nil, err
		}
		for _, shop := range shops {
			if err := db.ReadTenant(ctx, pool, shop, func(tx pgx.Tx) error {
				var o Offer
				err := tx.QueryRow(ctx, `SELECT o.id::text, t.display_name, t.slug, o.price_cents, o.delivery_cents, o.description, o.status
					FROM rfq_offer o JOIN tenant t ON t.id = o.tenant_id WHERE o.request_id::text = $1 AND o.status <> 'WITHDRAWN'`, r.ID).
					Scan(&o.ID, &o.Shop, &o.Slug, &o.PriceCents, &o.DeliveryCents, &o.Description, &o.Status)
				if errors.Is(err, pgx.ErrNoRows) {
					return nil
				}
				if err == nil {
					m.Offers = append(m.Offers, o)
				}
				return err
			}); err != nil {
				return nil, err
			}
		}
		slices.SortFunc(m.Offers, func(a, b Offer) int { return int(a.PriceCents - b.PriceCents) })
		out = append(out, m)
	}
	return out, nil
}

// Accept chooses one offer and, with the person's say, gives that shop alone the name and phone of the account.
func Accept(ctx context.Context, pool *pgxpool.Pool, accountID, requestID, offerID string, shareContact bool) error {
	if !shareContact {
		return ErrConsent
	}
	shops, err := shopsOf(ctx, pool, requestID)
	if err != nil {
		return err
	}
	chosen := ""
	for _, shop := range shops {
		if err := db.ReadTenant(ctx, pool, shop, func(tx pgx.Tx) error {
			var here bool
			err := tx.QueryRow(ctx, `SELECT EXISTS (SELECT 1 FROM rfq_offer WHERE id::text = $1 AND request_id::text = $2)`, offerID, requestID).Scan(&here)
			if here {
				chosen = shop
			}
			return err
		}); err != nil {
			return err
		}
	}
	if chosen == "" {
		return ErrNotFound
	}
	// The request is taken first, once; the offer follows in its shop.
	tag, err := pool.Exec(ctx, `UPDATE rfq_request SET status = 'ACCEPTED' WHERE id::text = $1 AND account_id = $2 AND status = 'OPEN' AND expires_at > now()`, requestID, accountID)
	if err != nil {
		return err
	}
	if tag.RowsAffected() == 0 {
		return ErrState
	}
	err = db.WithTenant(ctx, pool, chosen, func(tx pgx.Tx) error {
		tag, err := tx.Exec(ctx, `UPDATE rfq_offer o SET status = 'ACCEPTED', contact_name = a.name, contact_phone = a.phone
			FROM customer_account a WHERE a.id = $2 AND o.id::text = $1 AND o.status = 'SENT'`, offerID, accountID)
		if err == nil && tag.RowsAffected() == 0 {
			err = ErrState
		}
		return err
	})
	if err != nil {
		_, undo := pool.Exec(ctx, `UPDATE rfq_request SET status = 'OPEN' WHERE id::text = $1`, requestID)
		return errors.Join(err, undo)
	}
	for _, shop := range shops {
		if shop == chosen {
			continue
		}
		if err := db.WithTenant(ctx, pool, shop, func(tx pgx.Tx) error {
			_, err := tx.Exec(ctx, `UPDATE rfq_offer SET status = 'NOT_CHOSEN' WHERE request_id::text = $1 AND status = 'SENT'`, requestID)
			return err
		}); err != nil {
			return err
		}
	}
	return nil
}
