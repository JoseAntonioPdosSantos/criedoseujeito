// Package personal is what a person keeps for themselves above the shops (decision 0068): preferences, favorite and
// wished products, dates to remember and buying again. Each use stands on its own consent, nothing of health is
// here, nothing is ever bought by itself, and it all leaves with the account.
package personal

import (
	"context"
	"errors"
	"slices"
	"strings"
	"time"
	"unicode"
	"unicode/utf8"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"criedoseujeito/api/internal/discover"
	"criedoseujeito/api/internal/shoplife"
)

// The purposes a person consents to, one by one.
const (
	Keep      = "PERSONAL"  // keep preferences, favorites and dates
	Reminders = "REMINDERS" // write to the confirmed e-mail before a date
)

// NoticeVersion names the text shown when consent is asked: a draft, without legal review.
const NoticeVersion = "rascunho-1"

const (
	maxFavorites = 100
	maxOccasions = 30
)

var (
	ErrNotFound = errors.New("personal: not found")
	ErrConsent  = errors.New("personal: consent missing")
	ErrNotice   = errors.New("personal: the notice changed")
	ErrTooMany  = errors.New("personal: too many")
	ErrStale    = errors.New("personal: changed elsewhere")
)

// FieldError is something to fix; the message is shown.
type FieldError struct{ Field, Message string }

func (e *FieldError) Error() string { return e.Field + ": " + e.Message }

// Preferences are what the person says they like, in their own words.
type Preferences struct {
	Flavors      []string `json:"flavors"`
	Styles       []string `json:"styles"`
	Colors       []string `json:"colors"`
	ProductTypes []string `json:"productTypes"`
	BudgetCents  *int64   `json:"budgetCents"`
}

// Favorite is a shop, or a product of one, kept to come back to.
type Favorite struct {
	ID      string `json:"id"`
	List    string `json:"list"` // FAVORITE or WISH
	Shop    string `json:"shop"`
	Product string `json:"product"`
	// What is shown is read from the shop now; Gone says it is not there any more.
	Name        string `json:"name"`
	ProductName string `json:"productName"`
	Slug        string `json:"slug"`
	Gone        bool   `json:"gone"`
}

// Occasion is a date the person wants to remember.
type Occasion struct {
	ID          string `json:"id"`
	Label       string `json:"label"`
	Month       int    `json:"month"`
	Day         int    `json:"day"`
	Year        *int   `json:"year"`
	BudgetCents *int64 `json:"budgetCents"`
	LeadDays    int    `json:"leadDays"`
	Remind      bool   `json:"remind"`
	Paused      bool   `json:"paused"`
	Version     int    `json:"version"`
	// Next is the coming date, empty when a one-time date passed.
	Next string `json:"next"`
}

// State is everything the person sees about this.
type State struct {
	Consents    []string    `json:"consents"`
	Preferences Preferences `json:"preferences"`
	Favorites   []Favorite  `json:"favorites"`
	Occasions   []Occasion  `json:"occasions"`
	Notice      string      `json:"notice"`
}

const day = "2006-01-02"

// Next is the first date of an occasion on or after today; 29 February falls on the 28th of other years.
func Next(month, dayOf int, year *int, today time.Time) (time.Time, bool) {
	today = time.Date(today.Year(), today.Month(), today.Day(), 0, 0, 0, 0, time.UTC)
	at := func(y int) time.Time {
		d := time.Date(y, time.Month(month), dayOf, 0, 0, 0, 0, time.UTC)
		if d.Month() != time.Month(month) {
			d = time.Date(y, time.Month(month)+1, 0, 0, 0, 0, 0, time.UTC)
		}
		return d
	}
	if year != nil {
		d := at(*year)
		return d, !d.Before(today)
	}
	if d := at(today.Year()); !d.Before(today) {
		return d, true
	}
	return at(today.Year() + 1), true
}

// Consents lists the purposes the person allows now.
func Consents(ctx context.Context, pool *pgxpool.Pool, accountID string) ([]string, error) {
	rows, err := pool.Query(ctx, `SELECT purpose FROM account_consent WHERE account_id = $1 AND revoked_at IS NULL AND purpose = ANY($2) ORDER BY purpose`,
		accountID, []string{Keep, Reminders})
	if err != nil {
		return nil, err
	}
	return pgx.CollectRows(rows, pgx.RowTo[string])
}

// consented locks the account and requires a consent.
func consented(ctx context.Context, tx pgx.Tx, accountID, purpose string) error {
	var ok bool
	err := tx.QueryRow(ctx, `SELECT EXISTS (SELECT 1 FROM account_consent WHERE account_id = a.id AND purpose = $2 AND revoked_at IS NULL)
		FROM customer_account a WHERE a.id = $1 FOR UPDATE`, accountID, purpose).Scan(&ok)
	if errors.Is(err, pgx.ErrNoRows) {
		return ErrNotFound
	}
	if err == nil && !ok {
		err = ErrConsent
	}
	return err
}

// Consent allows or withdraws one purpose. Withdrawing deletes what it allowed to keep, and stops what it allowed
// to send. Reminders stand on keeping.
func Consent(ctx context.Context, pool *pgxpool.Pool, accountID, purpose, notice string, granted bool) error {
	if purpose != Keep && purpose != Reminders {
		return ErrNotFound
	}
	if granted && notice != NoticeVersion {
		return ErrNotice
	}
	return pgx.BeginFunc(ctx, pool, func(tx pgx.Tx) error {
		if _, err := tx.Exec(ctx, `SELECT 1 FROM customer_account WHERE id = $1 FOR UPDATE`, accountID); err != nil {
			return err
		}
		if granted {
			if purpose == Reminders {
				if err := consented(ctx, tx, accountID, Keep); err != nil {
					return err
				}
			}
			_, err := tx.Exec(ctx, `INSERT INTO account_consent (account_id, purpose, notice_version) VALUES ($1, $2, $3)
				ON CONFLICT (account_id, purpose) WHERE revoked_at IS NULL DO NOTHING`, accountID, purpose, notice)
			return err
		}
		drop := []string{purpose}
		if purpose == Keep {
			drop = append(drop, Reminders)
		}
		if _, err := tx.Exec(ctx, `UPDATE account_consent SET revoked_at = now() WHERE account_id = $1 AND purpose = ANY($2) AND revoked_at IS NULL`,
			accountID, drop); err != nil {
			return err
		}
		if _, err := tx.Exec(ctx, `UPDATE account_occasion SET remind = false WHERE account_id = $1`, accountID); err != nil {
			return err
		}
		if purpose != Keep {
			return nil
		}
		for _, q := range []string{`DELETE FROM account_preference WHERE account_id = $1`, `DELETE FROM account_favorite WHERE account_id = $1`,
			`DELETE FROM account_occasion WHERE account_id = $1`} {
			if _, err := tx.Exec(ctx, q, accountID); err != nil {
				return err
			}
		}
		return nil
	})
}

func words(field string, in []string) ([]string, error) {
	out := []string{}
	for _, v := range in {
		v = strings.Join(strings.Fields(strings.Map(func(r rune) rune {
			if unicode.IsControl(r) && !unicode.IsSpace(r) || r == '<' || r == '>' {
				return -1
			}
			return r
		}, v)), " ")
		if v == "" || slices.Contains(out, v) {
			continue
		}
		if utf8.RuneCountInString(v) > 30 {
			return nil, &FieldError{field, "Cada item tem até 30 letras."}
		}
		out = append(out, v)
	}
	if len(out) > 10 {
		return nil, &FieldError{field, "Escolha até 10 itens."}
	}
	return out, nil
}

func money(field string, v *int64) error {
	if v != nil && (*v < 1 || *v > 100_000_000) {
		return &FieldError{field, "Informe um valor positivo, ou deixe em branco."}
	}
	return nil
}

// SavePreferences keeps what the person likes.
func SavePreferences(ctx context.Context, pool *pgxpool.Pool, accountID string, p Preferences) error {
	var err error
	for _, f := range []struct {
		name string
		list *[]string
	}{{"flavors", &p.Flavors}, {"styles", &p.Styles}, {"colors", &p.Colors}, {"productTypes", &p.ProductTypes}} {
		if *f.list, err = words(f.name, *f.list); err != nil {
			return err
		}
	}
	if err := money("budgetCents", p.BudgetCents); err != nil {
		return err
	}
	return pgx.BeginFunc(ctx, pool, func(tx pgx.Tx) error {
		if err := consented(ctx, tx, accountID, Keep); err != nil {
			return err
		}
		_, err := tx.Exec(ctx, `INSERT INTO account_preference (account_id, flavors, styles, colors, product_types, budget_cents)
			VALUES ($1, $2, $3, $4, $5, $6) ON CONFLICT (account_id) DO UPDATE SET flavors = $2, styles = $3, colors = $4, product_types = $5,
			budget_cents = $6, updated_at = now()`, accountID, p.Flavors, p.Styles, p.Colors, p.ProductTypes, p.BudgetCents)
		return err
	})
}

// shown reads what a favorite points at, as the shop shows it now.
func shown(ctx context.Context, pool *pgxpool.Pool, f *Favorite) error {
	var products []discover.Product
	err := ShopNamed(ctx, pool, f.Shop, func(_ pgx.Tx, _ string, l discover.Loaded) error {
		f.Name, f.Slug, products = l.Shop.Name, l.Shop.Slug, l.Products
		return nil
	})
	if errors.Is(err, ErrNotFound) {
		f.Gone = true
		return nil
	}
	if err != nil || f.Product == "" {
		return err
	}
	i := slices.IndexFunc(products, func(p discover.Product) bool { return p.ID == f.Product })
	if f.Gone = i < 0; !f.Gone {
		f.ProductName = products[i].Name
	}
	return nil
}

// ShopNamed opens a shop the public may read, by its public id (decision 0067) or, for one that is not in the search,
// by the address of a shop on the air.
func ShopNamed(ctx context.Context, pool *pgxpool.Pool, name string, fn func(pgx.Tx, string, discover.Loaded) error) error {
	if strings.HasPrefix(name, "lj_") {
		err := discover.Open(ctx, pool, name, fn)
		if errors.Is(err, discover.ErrNotListed) {
			return ErrNotFound
		}
		return err
	}
	var tenantID string
	err := pool.QueryRow(ctx, `SELECT t.id::text FROM tenant t WHERE t.slug = $1 AND t.status = 'ATIVA' AND `+shoplife.Visible, name).Scan(&tenantID)
	if errors.Is(err, pgx.ErrNoRows) {
		return ErrNotFound
	}
	if err != nil {
		return err
	}
	return pgx.BeginFunc(ctx, pool, func(tx pgx.Tx) error {
		if _, err := tx.Exec(ctx, `SELECT set_config('app.tenant_id', $1, true)`, tenantID); err != nil {
			return err
		}
		l, _, err := discover.Load(ctx, tx)
		if err != nil {
			return err
		}
		return fn(tx, tenantID, l)
	})
}

// AddFavorite keeps a shop or a product the public can see.
func AddFavorite(ctx context.Context, pool *pgxpool.Pool, accountID string, f Favorite) (Favorite, error) {
	if f.List != "FAVORITE" && f.List != "WISH" {
		return f, &FieldError{"list", "Escolha favoritos ou desejos."}
	}
	f.Shop = strings.TrimSpace(f.Shop)
	if f.Shop == "" || len(f.Shop) > 60 || len(f.Product) > 80 {
		return f, ErrNotFound
	}
	f.Name, f.ProductName, f.Slug, f.Gone = "", "", "", false
	if err := shown(ctx, pool, &f); err != nil {
		return f, err
	}
	if f.Gone {
		return f, ErrNotFound
	}
	err := pgx.BeginFunc(ctx, pool, func(tx pgx.Tx) error {
		if err := consented(ctx, tx, accountID, Keep); err != nil {
			return err
		}
		var n int
		if err := tx.QueryRow(ctx, `SELECT count(*) FROM account_favorite WHERE account_id = $1`, accountID).Scan(&n); err != nil {
			return err
		}
		if n >= maxFavorites {
			return ErrTooMany
		}
		return tx.QueryRow(ctx, `INSERT INTO account_favorite (account_id, list, shop, product_id) VALUES ($1, $2, $3, $4)
			ON CONFLICT (account_id, list, shop, product_id) DO UPDATE SET shop = excluded.shop RETURNING id::text`,
			accountID, f.List, f.Shop, f.Product).Scan(&f.ID)
	})
	return f, err
}

// RemoveFavorite forgets one. Forgetting never needs a consent.
func RemoveFavorite(ctx context.Context, pool *pgxpool.Pool, accountID, id string) error {
	tag, err := pool.Exec(ctx, `DELETE FROM account_favorite WHERE id::text = $1 AND account_id = $2`, id, accountID)
	if err == nil && tag.RowsAffected() == 0 {
		err = ErrNotFound
	}
	return err
}

func (o *Occasion) check() error {
	o.Label = strings.Join(strings.Fields(o.Label), " ")
	if o.Label == "" || utf8.RuneCountInString(o.Label) > 60 {
		return &FieldError{"label", "Dê um nome de até 60 letras."}
	}
	if o.Month < 1 || o.Month > 12 || o.Day < 1 || o.Day > time.Date(2028, time.Month(o.Month)+1, 0, 0, 0, 0, 0, time.UTC).Day() {
		return &FieldError{"day", "Confira o dia e o mês."}
	}
	if o.Year != nil && (*o.Year < 2000 || *o.Year > 2100) {
		return &FieldError{"year", "Confira o ano."}
	}
	if o.LeadDays == 0 {
		o.LeadDays = 14
	}
	if o.LeadDays < 1 || o.LeadDays > 90 {
		return &FieldError{"leadDays", "Avise de 1 a 90 dias antes."}
	}
	return money("budgetCents", o.BudgetCents)
}

// SaveOccasion makes or changes a date. A change says which version it read.
func SaveOccasion(ctx context.Context, pool *pgxpool.Pool, accountID string, o Occasion) (Occasion, error) {
	if err := o.check(); err != nil {
		return o, err
	}
	err := pgx.BeginFunc(ctx, pool, func(tx pgx.Tx) error {
		if err := consented(ctx, tx, accountID, Keep); err != nil {
			return err
		}
		if o.Remind {
			if err := consented(ctx, tx, accountID, Reminders); err != nil {
				return err
			}
		}
		if o.ID == "" {
			var n int
			if err := tx.QueryRow(ctx, `SELECT count(*) FROM account_occasion WHERE account_id = $1`, accountID).Scan(&n); err != nil {
				return err
			}
			if n >= maxOccasions {
				return ErrTooMany
			}
			o.Version = 1
			return tx.QueryRow(ctx, `INSERT INTO account_occasion (account_id, label, month, day, year, budget_cents, lead_days, remind, paused)
				VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING id::text`,
				accountID, o.Label, o.Month, o.Day, o.Year, o.BudgetCents, o.LeadDays, o.Remind, o.Paused).Scan(&o.ID)
		}
		err := tx.QueryRow(ctx, `UPDATE account_occasion SET label = $4, month = $5, day = $6, year = $7, budget_cents = $8, lead_days = $9,
			remind = $10, paused = $11, version = version + 1 WHERE id::text = $1 AND account_id = $2 AND version = $3 RETURNING version`,
			o.ID, accountID, o.Version, o.Label, o.Month, o.Day, o.Year, o.BudgetCents, o.LeadDays, o.Remind, o.Paused).Scan(&o.Version)
		if errors.Is(err, pgx.ErrNoRows) {
			return ErrStale
		}
		return err
	})
	return o, err
}

// RemoveOccasion forgets a date and its reminders.
func RemoveOccasion(ctx context.Context, pool *pgxpool.Pool, accountID, id string) error {
	tag, err := pool.Exec(ctx, `DELETE FROM account_occasion WHERE id::text = $1 AND account_id = $2`, id, accountID)
	if err == nil && tag.RowsAffected() == 0 {
		err = ErrNotFound
	}
	return err
}

// Read gathers what is kept about the person. It works whatever is switched on: it is also the copy of their data.
func Read(ctx context.Context, pool *pgxpool.Pool, accountID string, now time.Time) (s State, err error) {
	s = State{Preferences: Preferences{Flavors: []string{}, Styles: []string{}, Colors: []string{}, ProductTypes: []string{}},
		Favorites: []Favorite{}, Occasions: []Occasion{}, Notice: NoticeVersion}
	if s.Consents, err = Consents(ctx, pool, accountID); err != nil {
		return s, err
	}
	p := &s.Preferences
	err = pool.QueryRow(ctx, `SELECT flavors, styles, colors, product_types, budget_cents FROM account_preference WHERE account_id = $1`, accountID).
		Scan(&p.Flavors, &p.Styles, &p.Colors, &p.ProductTypes, &p.BudgetCents)
	if err != nil && !errors.Is(err, pgx.ErrNoRows) {
		return s, err
	}
	rows, err := pool.Query(ctx, `SELECT id::text, list, shop, product_id FROM account_favorite WHERE account_id = $1 ORDER BY created_at`, accountID)
	if err != nil {
		return s, err
	}
	var f Favorite
	if _, err = pgx.ForEachRow(rows, []any{&f.ID, &f.List, &f.Shop, &f.Product}, func() error { s.Favorites = append(s.Favorites, f); return nil }); err != nil {
		return s, err
	}
	for i := range s.Favorites {
		if err := shown(ctx, pool, &s.Favorites[i]); err != nil {
			return s, err
		}
	}
	rows, err = pool.Query(ctx, `SELECT id::text, label, month, day, year, budget_cents, lead_days, remind, paused, version FROM account_occasion
		WHERE account_id = $1 ORDER BY month, day, label`, accountID)
	if err != nil {
		return s, err
	}
	var o Occasion
	_, err = pgx.ForEachRow(rows, []any{&o.ID, &o.Label, &o.Month, &o.Day, &o.Year, &o.BudgetCents, &o.LeadDays, &o.Remind, &o.Paused, &o.Version},
		func() error {
			item := o
			if next, ok := Next(o.Month, o.Day, o.Year, now); ok {
				item.Next = next.Format(day)
			}
			s.Occasions = append(s.Occasions, item)
			return nil
		})
	return s, err
}
