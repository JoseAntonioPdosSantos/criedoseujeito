package ordering

import (
	"bytes"
	"context"
	"crypto/sha256"
	"encoding/json"
	"errors"
	"regexp"
	"slices"
	"strconv"
	"strings"
	"time"
	"unicode/utf8"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/catalog"
	"criedoseujeito/api/internal/connect/outbox"
	"criedoseujeito/api/internal/pricing"
	"criedoseujeito/api/internal/scheduling"
	"criedoseujeito/api/internal/shoplife"
)

// Ready is the kind of an order reserved from what the shop already made.
const Ready = "PRONTA"

var (
	ErrSalesClosed = errors.New("ordering: today's ready-made sales are closed")
	ErrSoldOut     = errors.New("ordering: not enough left")
)

const (
	maxReadyItems = 100
)

var clock = regexp.MustCompile(`^([01]\d|2[0-3]):[0-5]\d$`)

// ReadyItem is something the shop sells ready-made.
type ReadyItem struct {
	ID         string   `json:"id"`
	Name       string   `json:"name"`
	PriceCents int64    `json:"priceCents"`
	Contains   []string `json:"contains"`
	MayContain []string `json:"mayContain"`
}

// ReadyStock is an item with its numbers of the day. Quantity counts the
// reserved ones too; Left is what can still be sold.
type ReadyStock struct {
	ReadyItem
	Quantity int `json:"quantity"`
	Reserved int `json:"reserved"`
	Left     int `json:"left"`
}

// ReadyDay is how today's sales are set.
type ReadyDay struct {
	Day         string `json:"day"`
	Open        bool   `json:"open"`
	Closes      string `json:"closes"` // "18:00"
	HoldMinutes int    `json:"holdMinutes"`
	zone        *time.Location
}

// Selling says whether a reservation can be made now. Instants are compared, not clock readings: an hour that
// happens twice does not reopen the sales.
func (d ReadyDay) Selling(now time.Time) bool {
	end := d.ClosesAt()
	return d.Open && end != nil && now.Before(*end)
}

func today(now time.Time, zone *time.Location) time.Time { return scheduling.Day(now, zone) }

func (d ReadyDay) location() *time.Location {
	if d.zone == nil {
		return scheduling.Zone
	}
	return d.zone
}

// ClosesAt is the instant today's sales close.
func (d ReadyDay) ClosesAt() *time.Time {
	_, end := scheduling.Span(d.Day, "até "+d.Closes, d.location())
	return end
}

// Today reads today's settings; a day nobody touched is closed, with the closing
// time and the wait of the last one set.
func Today(ctx context.Context, tx pgx.Tx, now time.Time) (ReadyDay, error) {
	zone, err := scheduling.ZoneOf(ctx, tx)
	if err != nil {
		return ReadyDay{}, err
	}
	day := today(now, zone).Format(scheduling.DateLayout)
	out := ReadyDay{Day: day, Closes: "18:00", HoldMinutes: 60, zone: zone}
	var last string
	var open bool
	err = tx.QueryRow(ctx, `SELECT day::text, open, closes, hold_minutes FROM ready_day WHERE day <= $1::date ORDER BY day DESC LIMIT 1`, day).
		Scan(&last, &open, &out.Closes, &out.HoldMinutes)
	if errors.Is(err, pgx.ErrNoRows) {
		return out, nil
	}
	out.Open = open && last == day
	return out, err
}

// SaveDay opens or closes today's sales.
func SaveDay(ctx context.Context, tx pgx.Tx, d ReadyDay, now time.Time) error {
	if !clock.MatchString(d.Closes) {
		return &FieldError{"closes", "informe até que horas você vende hoje"}
	}
	if d.HoldMinutes < 10 || d.HoldMinutes > 720 {
		return &FieldError{"holdMinutes", "a reserva espera de 10 minutos a 12 horas"}
	}
	zone, err := scheduling.ZoneOf(ctx, tx)
	if err != nil {
		return err
	}
	_, err = tx.Exec(ctx, `
		INSERT INTO ready_day (tenant_id, day, open, closes, hold_minutes) VALUES (nullif(current_setting('app.tenant_id', true), '')::uuid, $1::date, $2, $3, $4)
		ON CONFLICT (tenant_id, day) DO UPDATE SET open = excluded.open, closes = excluded.closes, hold_minutes = excluded.hold_minutes`,
		today(now, zone).Format(scheduling.DateLayout), d.Open, d.Closes, d.HoldMinutes)
	return err
}

// SaveItem creates an item (empty id) or changes it. An archived item leaves
// the list; past orders keep their own copy of it.
func SaveItem(ctx context.Context, tx pgx.Tx, item ReadyItem, reviewed, archived bool) (string, error) {
	item.Name = strings.TrimSpace(item.Name)
	if n := utf8.RuneCountInString(item.Name); n < 1 || n > 80 || strings.ContainsRune(item.Name, 0) {
		return "", &FieldError{"name", "dê um nome de até 80 letras"}
	}
	if item.PriceCents < 0 || item.PriceCents > 100_000_000 {
		return "", &FieldError{"priceCents", "confira o preço"}
	}
	for _, list := range [][]string{item.Contains, item.MayContain} {
		for _, a := range list {
			if !slices.Contains(catalog.Allergens, a) {
				return "", &FieldError{"contains", "alergênico desconhecido"}
			}
		}
	}
	if !reviewed && !archived {
		return "", &FieldError{"reviewed", "confira os alergênicos: o cliente confia nesta informação"}
	}
	if item.ID == "" {
		var count int
		if err := tx.QueryRow(ctx, `SELECT count(*) FROM ready_item WHERE NOT archived`).Scan(&count); err != nil {
			return "", err
		}
		if count >= maxReadyItems {
			return "", &FieldError{"name", "no máximo " + strconv.Itoa(maxReadyItems) + " itens"}
		}
		err := tx.QueryRow(ctx, `
			INSERT INTO ready_item (tenant_id, name, price_cents, contains, may_contain)
			VALUES (nullif(current_setting('app.tenant_id', true), '')::uuid, $1, $2, $3, $4) RETURNING id`,
			item.Name, item.PriceCents, nonNil(item.Contains), nonNil(item.MayContain)).Scan(&item.ID)
		return item.ID, err
	}
	tag, err := tx.Exec(ctx, `
		UPDATE ready_item SET name = $2, price_cents = $3, contains = $4, may_contain = $5, archived = $6 WHERE id::text = $1`,
		item.ID, item.Name, item.PriceCents, nonNil(item.Contains), nonNil(item.MayContain), archived)
	if err == nil && tag.RowsAffected() == 0 {
		return "", ErrNotFound
	}
	return item.ID, err
}

func nonNil(s []string) []string {
	if s == nil {
		return []string{}
	}
	return s
}

// reserved counts what today's waiting and confirmed reservations hold.
func reserved(ctx context.Context, tx pgx.Tx, day string, now time.Time) (map[string]int, error) {
	rows, err := tx.Query(ctx, `
		SELECT l.key, sum(l.value::int)::int FROM customer_order o, jsonb_each_text(o.load) l
		WHERE o.kind = $1 AND o.day = $2::date AND (o.status = $3 OR (o.status = $4 AND o.hold_expires_at > $5))
		GROUP BY l.key`, Ready, day, Confirmed, Sent, now)
	if err != nil {
		return nil, err
	}
	out := map[string]int{}
	var id string
	var n int
	_, err = pgx.ForEachRow(rows, []any{&id, &n}, func() error {
		out[id] = n
		return nil
	})
	return out, err
}

// Stock lists the items with today's numbers, by name.
func Stock(ctx context.Context, tx pgx.Tx, now time.Time) ([]ReadyStock, error) {
	zone, err := scheduling.ZoneOf(ctx, tx)
	if err != nil {
		return nil, err
	}
	day := today(now, zone).Format(scheduling.DateLayout)
	taken, err := reserved(ctx, tx, day, now)
	if err != nil {
		return nil, err
	}
	rows, err := tx.Query(ctx, `
		SELECT i.id::text, i.name, i.price_cents, i.contains, i.may_contain, coalesce(s.quantity, 0)
		FROM ready_item i LEFT JOIN ready_stock s ON s.item_id = i.id AND s.day = $1::date
		WHERE NOT i.archived ORDER BY lower(i.name), i.id`, day)
	if err != nil {
		return nil, err
	}
	out := []ReadyStock{}
	var s ReadyStock
	_, err = pgx.ForEachRow(rows, []any{&s.ID, &s.Name, &s.PriceCents, &s.Contains, &s.MayContain, &s.Quantity}, func() error {
		s.Reserved = taken[s.ID]
		s.Left = max(s.Quantity-s.Reserved, 0)
		out = append(out, s)
		return nil
	})
	return out, err
}

// lockDay serialises what moves today's stock, so two reservations of the last
// one are served one after the other.
func lockDay(ctx context.Context, tx pgx.Tx, day string) error {
	_, err := tx.Exec(ctx, `SELECT pg_advisory_xact_lock(hashtextextended(nullif(current_setting('app.tenant_id', true), '')::uuid::text || 'ready' || $1, 0))`, day)
	return err
}

// Move adds to (or takes from, as on a sale over the counter) what the day has
// of an item. It never goes below what is reserved.
func Move(ctx context.Context, tx pgx.Tx, itemID string, delta int, now time.Time) error {
	zone, err := scheduling.ZoneOf(ctx, tx)
	if err != nil {
		return err
	}
	day := today(now, zone).Format(scheduling.DateLayout)
	if err := lockDay(ctx, tx, day); err != nil {
		return err
	}
	stock, err := Stock(ctx, tx, now)
	if err != nil {
		return err
	}
	i := slices.IndexFunc(stock, func(s ReadyStock) bool { return s.ID == itemID })
	if i < 0 {
		return ErrNotFound
	}
	next := min(max(stock[i].Quantity+delta, stock[i].Reserved, 0), 10000)
	_, err = tx.Exec(ctx, `
		INSERT INTO ready_stock (tenant_id, day, item_id, quantity) VALUES (nullif(current_setting('app.tenant_id', true), '')::uuid, $1::date, $2, $3)
		ON CONFLICT (tenant_id, day, item_id) DO UPDATE SET quantity = excluded.quantity`, day, itemID, next)
	return err
}

// Repeat fills today with the quantities of the last day that had any, only for
// the items still without one.
func Repeat(ctx context.Context, tx pgx.Tx, now time.Time) error {
	zone, err := scheduling.ZoneOf(ctx, tx)
	if err != nil {
		return err
	}
	_, err = tx.Exec(ctx, `
		INSERT INTO ready_stock (tenant_id, day, item_id, quantity)
		SELECT nullif(current_setting('app.tenant_id', true), '')::uuid, $1::date, s.item_id, s.quantity FROM ready_stock s
		JOIN ready_item i ON i.id = s.item_id AND NOT i.archived
		WHERE s.day = (SELECT max(day) FROM ready_stock WHERE day < $1::date AND quantity > 0)
		ON CONFLICT (tenant_id, day, item_id) DO UPDATE SET quantity = excluded.quantity
		WHERE ready_stock.quantity = 0`, today(now, zone).Format(scheduling.DateLayout))
	return err
}

// ReadyRequest is a customer's reservation. The total is only what they saw.
type ReadyRequest struct {
	Items []struct {
		ID       string `json:"id"`
		Quantity int    `json:"quantity"`
	} `json:"items"`
	Name       string `json:"name"`
	Notes      string `json:"notes"`
	TotalCents int64  `json:"totalCents"`
	Accepted   bool   `json:"accepted"`
	Timezone   string `json:"timezone,omitempty"`
}

// Reserve takes from today's stock and makes an order waiting for the shop, for
// the customer to pick up. Sending the same key again returns the same order.
func Reserve(ctx context.Context, tx pgx.Tx, linkID, phone, key string, req ReadyRequest, now time.Time) (o Order, created bool, err error) {
	if len(key) < 16 || len(key) > 64 {
		return o, false, &FieldError{"key", "envio inválido, recarregue a página"}
	}
	raw, err := json.Marshal(req)
	if err != nil {
		return o, false, err
	}
	sum := sha256.Sum256(raw)
	if _, err := tx.Exec(ctx, `SELECT 1 FROM customer_link WHERE id = $1 FOR UPDATE`, linkID); err != nil {
		return o, false, err
	}
	var id string
	var previous []byte
	err = tx.QueryRow(ctx, `SELECT id, request_hash FROM customer_order WHERE link_id = $1 AND idempotency_key = $2`, linkID, key).
		Scan(&id, &previous)
	switch {
	case err == nil && !bytes.Equal(previous, sum[:]):
		return o, false, ErrKeyReused
	case err == nil:
		o, err = Get(ctx, tx, id, now)
		return o, false, err
	case !errors.Is(err, pgx.ErrNoRows):
		return o, false, err
	}
	if err := shoplife.Taking(ctx, tx); err != nil {
		return o, false, err
	}
	contact, err := contactOf(Request{Name: req.Name, Notes: req.Notes, Accepted: req.Accepted}, phone)
	if err != nil {
		return o, false, err
	}
	zone, err := scheduling.ZoneOf(ctx, tx)
	if err != nil {
		return o, false, err
	}
	day := today(now, zone)
	if err := lockDay(ctx, tx, day.Format(scheduling.DateLayout)); err != nil {
		return o, false, err
	}
	sales, err := Today(ctx, tx, now)
	if err != nil {
		return o, false, err
	}
	if !sales.Selling(now) {
		return o, false, ErrSalesClosed
	}
	stock, err := Stock(ctx, tx, now)
	if err != nil {
		return o, false, err
	}
	if len(req.Items) == 0 || len(req.Items) > maxReadyItems {
		return o, false, &FieldError{"items", "escolha o que levar"}
	}
	var total int64
	load := scheduling.Load{}
	snapshot := Snapshot{Items: []Item{}}
	quote := pricing.ExtraQuote{Kind: Ready, Title: "Pronta entrega", Details: []pricing.Detail{}, Lines: []pricing.Line{}, Missing: []string{},
		Complete: true, Allergens: pricing.Allergens{Contains: []string{}, MayContain: []string{}}}
	contains, may := map[string]bool{}, map[string]bool{}
	for _, want := range req.Items {
		i := slices.IndexFunc(stock, func(s ReadyStock) bool { return s.ID == want.ID })
		if i < 0 || want.Quantity < 1 || load[want.ID] > 0 {
			return o, false, &FieldError{"items", "item indisponível, atualize a página"}
		}
		s := stock[i]
		if want.Quantity > s.Left {
			return o, false, ErrSoldOut
		}
		load[want.ID] = want.Quantity
		amount := s.PriceCents * int64(want.Quantity)
		total += amount
		snapshot.Items = append(snapshot.Items, Item{Label: s.Name, Value: strconv.Itoa(want.Quantity)})
		quote.Lines = append(quote.Lines, pricing.Line{Code: "READY", Label: s.Name, Type: "per_unit",
			UnitCents: s.PriceCents, Quantity: want.Quantity, AmountCents: &amount})
		for _, a := range s.Contains {
			contains[a] = true
		}
		for _, a := range s.MayContain {
			may[a] = true
		}
	}
	if total != req.TotalCents {
		return o, false, ErrPriceChanged
	}
	var waiting, most int
	if err := tx.QueryRow(ctx, `
		SELECT l.max_waiting, (SELECT count(*) FROM customer_order WHERE link_id = l.id AND status = $2 AND hold_expires_at > $3)
		FROM customer_link l WHERE l.id = $1`, linkID, Sent, now).Scan(&most, &waiting); err != nil {
		return o, false, err
	}
	if most > 0 && waiting >= most {
		return o, false, &TooManyError{Max: most}
	}
	// In the order the panel lists allergens.
	for _, a := range catalog.Allergens {
		if contains[a] {
			quote.Allergens.Contains = append(quote.Allergens.Contains, a)
		} else if may[a] {
			quote.Allergens.MayContain = append(quote.Allergens.MayContain, a)
		}
	}
	quote.Total = total
	snapshot.Quote = pricing.Result{}
	snapshot.Quote.Allergens = quote.Allergens
	snapshot.Quote.AllergenNotice = pricing.CrossContact
	snapshot.Extras = []pricing.ExtraQuote{quote}
	encoded, err := json.Marshal(snapshot)
	if err != nil {
		return o, false, err
	}
	taken, err := json.Marshal(load)
	if err != nil {
		return o, false, err
	}
	// The wait never runs past the day.
	hold := now.Add(time.Duration(sales.HoldMinutes) * time.Minute)
	if end := scheduling.StartOf(day.AddDate(0, 0, 1), zone); hold.After(end) {
		hold = end
	}
	customer, err := customerZone(ctx, tx, linkID, req.Timezone)
	if err != nil {
		return o, false, err
	}
	err = tx.QueryRow(ctx, `
		INSERT INTO customer_order (tenant_id, link_id, protocol, status, day, time_window, points, load, total_cents,
		  floor_cents, ceiling_cents, partial, snapshot, hold_expires_at, idempotency_key, request_hash, created_at, kind, pickup_end, customer_timezone)
		VALUES (nullif(current_setting('app.tenant_id', true), '')::uuid, $1, $2, $3, $4::date, $5, 0, $6, $7, $7, $7, false, $8, $9, $10, $11, $12, $13, $14, $15)
		RETURNING id`,
		linkID, protocol(), Sent, sales.Day, "até "+sales.Closes, taken, total, encoded, hold, key, sum[:], now, Ready, sales.ClosesAt(), customer).Scan(&id)
	if err != nil {
		return o, false, err
	}
	if err := outbox.Order(ctx, tx, outbox.Created, id); err != nil {
		return o, false, err
	}
	if err := trackDaily(ctx, tx, id, 1, 0); err != nil {
		return o, false, err
	}
	if _, err := tx.Exec(ctx, `
		INSERT INTO order_pii (tenant_id, order_id, contact_name, phone, address, cake_message, notes)
		VALUES (nullif(current_setting('app.tenant_id', true), '')::uuid, $1, $2, $3, '', '', $4)`, id, contact.Name, contact.Phone, contact.Notes); err != nil {
		return o, false, err
	}
	if _, err := tx.Exec(ctx, `UPDATE customer_link SET expires_at = greatest(expires_at, $2) WHERE id = $1`,
		linkID, day.AddDate(0, 0, 7)); err != nil {
		return o, false, err
	}
	o, err = Get(ctx, tx, id, now)
	return o, true, err
}
