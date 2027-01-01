// Package events is the plan of a party (decision 0072): what the person wants to gather on one day. A plan reserves
// and orders nothing: each item says only what its own link proves (an order of the person or a quote request), and
// what is not known stays said as unknown. There is no cart nor payment between shops.
package events

import (
	"context"
	"encoding/json"
	"errors"
	"slices"
	"strings"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"criedoseujeito/api/internal/discover"
	"criedoseujeito/api/internal/textguard"
)

const (
	MaxPlans = 10
	MaxItems = 12
)

var (
	ErrNotFound = errors.New("events: not found")
	ErrStale    = errors.New("events: changed elsewhere")
	ErrTooMany  = errors.New("events: too many")
)

// FieldError is a refusal of one field, said to whoever wrote it.
type FieldError struct{ Field, Message string }

func (e *FieldError) Error() string { return e.Field + ": " + e.Message }

// Item is one thing wanted. At most one link says where it stands.
type Item struct {
	Category string `json:"category"`
	// Shop (its address) and Protocol are an order of the person.
	Shop     string `json:"shop,omitempty"`
	Protocol string `json:"protocol,omitempty"`
	// QuoteID is a request for a quote of the person.
	QuoteID string `json:"quoteId,omitempty"`
}

// Plan is what is kept.
type Plan struct {
	ID          string `json:"id"`
	Name        string `json:"name"`
	City        string `json:"city"`
	UF          string `json:"uf"`
	Day         string `json:"day"`
	BudgetCents *int64 `json:"budgetCents"`
	Items       []Item `json:"items"`
	Version     int    `json:"version"`
}

// Check trims and refuses.
func (p *Plan) Check() error {
	for _, f := range []struct {
		name  string
		value *string
		max   int
	}{{"name", &p.Name, 80}, {"city", &p.City, 80}} {
		v, ok := textguard.Plain(*f.value, f.max)
		if v == "" || !ok || textguard.Health(v) {
			return &FieldError{f.name, "Preencha, sem marcação e sem informação de saúde."}
		}
		*f.value = v
	}
	p.UF = strings.ToUpper(strings.TrimSpace(p.UF))
	if _, err := time.Parse("2006-01-02", p.Day); err != nil {
		return &FieldError{"day", "Escolha a data."}
	}
	switch {
	case p.UF != "" && (len(p.UF) != 2 || strings.Trim(p.UF, "ABCDEFGHIJKLMNOPQRSTUVWXYZ") != ""):
		return &FieldError{"uf", "O estado tem duas letras."}
	case p.BudgetCents != nil && (*p.BudgetCents <= 0 || *p.BudgetCents > 1_000_000_000):
		return &FieldError{"budgetCents", "Valor inválido."}
	case len(p.Items) == 0 || len(p.Items) > MaxItems:
		return &FieldError{"items", "Informe de 1 a 12 itens."}
	}
	for i := range p.Items {
		v, ok := textguard.Plain(p.Items[i].Category, 60)
		if v == "" || !ok || textguard.Health(v) || textguard.Contact(v) {
			return &FieldError{"items", "Diga o tipo de cada item."}
		}
		p.Items[i].Category = v
		if len(p.Items[i].Shop) > 60 || len(p.Items[i].Protocol) > 30 || len(p.Items[i].QuoteID) > 40 {
			return &FieldError{"items", "Ligação inválida."}
		}
	}
	return nil
}

// Save writes a new plan, or the next version of one.
func Save(ctx context.Context, pool *pgxpool.Pool, accountID string, p Plan) (string, error) {
	if err := p.Check(); err != nil {
		return "", err
	}
	items, err := json.Marshal(p.Items)
	if err != nil {
		return "", err
	}
	if p.ID == "" {
		err = pool.QueryRow(ctx, `INSERT INTO event_plan (account_id, name, city, uf, day, budget_cents, items)
			SELECT $1, $2, $3, $4, $5, $6, $7 WHERE (SELECT count(*) FROM event_plan WHERE account_id = $1) < $8 RETURNING id::text`,
			accountID, p.Name, p.City, p.UF, p.Day, p.BudgetCents, items, MaxPlans).Scan(&p.ID)
		if errors.Is(err, pgx.ErrNoRows) {
			err = ErrTooMany
		}
		return p.ID, err
	}
	tag, err := pool.Exec(ctx, `UPDATE event_plan SET name = $3, city = $4, uf = $5, day = $6, budget_cents = $7, items = $8, version = version + 1
		WHERE id::text = $1 AND account_id = $2 AND version = $9`, p.ID, accountID, p.Name, p.City, p.UF, p.Day, p.BudgetCents, items, p.Version)
	if err == nil && tag.RowsAffected() == 0 {
		err = ErrStale
	}
	return p.ID, err
}

// Remove forgets one.
func Remove(ctx context.Context, pool *pgxpool.Pool, accountID, id string) error {
	tag, err := pool.Exec(ctx, `DELETE FROM event_plan WHERE id::text = $1 AND account_id = $2`, id, accountID)
	if err == nil && tag.RowsAffected() == 0 {
		err = ErrNotFound
	}
	return err
}

// List reads the plans of the person.
func List(ctx context.Context, pool *pgxpool.Pool, accountID string) ([]Plan, error) {
	rows, err := pool.Query(ctx, `SELECT id::text, name, city, uf, day::text, budget_cents, items, version FROM event_plan
		WHERE account_id = $1 ORDER BY day, name`, accountID)
	if err != nil {
		return nil, err
	}
	return pgx.CollectRows(rows, pgx.RowToStructByPos[Plan])
}

// Suggestion is a shop that has something of the kind, as the search shows it now.
type Suggestion struct {
	Shop      string `json:"shop"`
	Name      string `json:"name"`
	Product   string `json:"product"`
	FromCents *int64 `json:"fromCents"` // published base price; absent when it follows the choices
}

// Suggest looks for each kind in the city on the day. It reserves nothing and says nothing of a room in the agenda
// beyond that moment.
func Suggest(ctx context.Context, pool *pgxpool.Pool, city, uf, day string, kinds []string, now time.Time) (map[string][]Suggestion, error) {
	out := map[string][]Suggestion{}
	for _, kind := range kinds {
		if _, done := out[kind]; done {
			continue
		}
		page, err := discover.Search(ctx, pool, discover.Query{City: city, State: uf, Date: day, Text: kind, Limit: 5}, now)
		if err != nil {
			return nil, err
		}
		list := []Suggestion{}
		for _, r := range page.Results {
			if len(r.Products) == 0 {
				continue
			}
			p := slices.MinFunc(r.Products, func(a, b discover.Product) int {
				switch {
				case a.FromCents == nil && b.FromCents == nil:
					return 0
				case a.FromCents == nil:
					return 1
				case b.FromCents == nil:
					return -1
				}
				return int(*a.FromCents - *b.FromCents)
			})
			list = append(list, Suggestion{r.Shop.Slug, r.Shop.Name, p.Name, p.FromCents})
		}
		out[kind] = list
	}
	return out, nil
}

// Where an item stands, from its link only.
const (
	None      = "SEM_FORNECEDOR"
	Waiting   = "AGUARDANDO"
	Confirmed = "CONFIRMADO"
	Dropped   = "NAO_CONFIRMADO"
)

// Standing is one item with what is known of it.
type Standing struct {
	Item
	State string `json:"state"`
	// ValueCents is the value of the order or of the offer; nil when unknown. DeliveryCents is apart.
	ValueCents    *int64 `json:"valueCents"`
	DeliveryCents *int64 `json:"deliveryCents"`
	// Partial: part of the value is still to be calculated by the shop.
	Partial bool `json:"partial"`
}

// Totals adds only what is known and says how much is not.
type Totals struct {
	ConfirmedCents int64 `json:"confirmedCents"`
	PendingCents   int64 `json:"pendingCents"`
	DeliveryCents  int64 `json:"deliveryCents"` // of the offers that said it, apart
	Unknown        int   `json:"unknown"`       // items without a value
}

// Add sums the standings.
func Add(list []Standing) (t Totals) {
	for _, s := range list {
		if s.State == None || s.State == Dropped || s.ValueCents == nil {
			t.Unknown++
			continue
		}
		if s.State == Confirmed {
			t.ConfirmedCents += *s.ValueCents
		} else {
			t.PendingCents += *s.ValueCents
		}
		if s.DeliveryCents != nil {
			t.DeliveryCents += *s.DeliveryCents
		}
		if s.Partial {
			t.Unknown++
		}
	}
	return t
}
