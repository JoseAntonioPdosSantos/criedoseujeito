// Package ordering turns a configured cake into an order and follows it until
// the shop answers. Everything it needs to be trusted is recomputed here.
package ordering

import (
	"bytes"
	"context"
	"crypto/rand"
	"crypto/sha256"
	"encoding/json"
	"errors"
	"fmt"
	"slices"
	"strconv"
	"strings"
	"time"
	"unicode/utf8"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/catalog"
	platform "criedoseujeito/api/internal/clock"
	"criedoseujeito/api/internal/connect/outbox"
	"criedoseujeito/api/internal/photos"
	"criedoseujeito/api/internal/pricing"
	"criedoseujeito/api/internal/safety"
	"criedoseujeito/api/internal/scheduling"
	"criedoseujeito/api/internal/shoplife"
)

// States of an order.
const (
	Sent      = "ENVIADO" // holding its place, waiting for the shop
	Confirmed = "CONFIRMADO"
	Refused   = "RECUSADO"
	Expired   = "EXPIRADO"
	Cancelled = "CANCELADO"
)

var (
	ErrCatalogChanged = errors.New("ordering: the catalogue changed")
	ErrPriceChanged   = errors.New("ordering: the price is not the accepted one")
	ErrUnavailable    = errors.New("ordering: day or time not available")
	// ErrFull is a day that has no room left; it is an ErrUnavailable.
	ErrFull      = fmt.Errorf("%w: the day is full", ErrUnavailable)
	ErrKeyReused = errors.New("ordering: key used for another order")
	ErrNotFound  = errors.New("ordering: no such order")
	ErrState     = errors.New("ordering: not possible in this state")
	ErrAgreement = errors.New("ordering: the value still has to be agreed")
)

// TooManyError says the customer already has as many orders waiting as the
// shop allows them.
type TooManyError struct{ Max int }

func (e *TooManyError) Error() string { return "ordering: too many orders waiting" }

// FieldError is something the customer has to fix; the message is shown.
type FieldError struct{ Field, Message string }

func (e *FieldError) Error() string { return e.Field + ": " + e.Message }

// Request is what the browser sends. The prices in it are only what the
// customer saw: the order uses the ones computed here.
type Request struct {
	Selection pricing.Selection `json:"selection"`
	// Extras are the other product lines of the order (see pricing.Cart).
	Extras         []pricing.ExtraSelection `json:"extras"`
	CatalogVersion int                      `json:"catalogVersion"`
	Day            string                   `json:"day"`
	Window         string                   `json:"window"`
	Name           string                   `json:"name"`
	Address        string                   `json:"address"`
	CakeMessage    string                   `json:"cakeMessage"`
	Notes          string                   `json:"notes"`
	TotalCents     int64                    `json:"totalCents"`
	CeilingCents   int64                    `json:"ceilingCents"`
	Accepted       bool                     `json:"accepted"`
	PhotoIDs       []string                 `json:"photoIds"`
	// Timezone is where the customer is, to write them the time they will read.
	Timezone string `json:"timezone,omitempty"`
	// Shape takes out of the menu what cannot be offered for whom the order is chosen, and Choosing names that
	// choice (decision 0058). Both come from the server, never from the body.
	Shape    func(catalog.Document) catalog.Document `json:"-"`
	Choosing string                                  `json:"-"`
}

// Item is one line of what was chosen, in the words of that day.
type Item struct {
	Label string `json:"label"`
	Value string `json:"value"`
}

// Snapshot is what was ordered, as shown to the customer. No personal data.
type Snapshot struct {
	CatalogVersion int               `json:"catalogVersion"`
	Selection      pricing.Selection `json:"selection"`
	Items          []Item            `json:"items"`
	Zone           string            `json:"zone"` // empty: pickup
	// Quote holds the allergens of the whole order, which the panel reads; orders
	// of the old festive cake also have its price here.
	Quote  pricing.Result       `json:"quote"`
	Extras []pricing.ExtraQuote `json:"extras,omitempty"`
	// Lines are the answers as the customer gave them, to order the same again.
	// Orders from before this was kept have none.
	Lines []pricing.ExtraSelection `json:"lines,omitempty"`
}

// Contact is the personal part of an order.
type Contact struct {
	Name        string `json:"name"`
	Phone       string `json:"phone"`
	Address     string `json:"address"`
	CakeMessage string `json:"cakeMessage"`
	Notes       string `json:"notes"`
}

type Order struct {
	ID       string `json:"id"`
	Kind     string `json:"kind"` // "ENCOMENDA" or "PRONTA" (ready-made)
	Protocol string `json:"protocol"`
	Status   string `json:"status"`
	Day      string `json:"day"`
	Window   string `json:"window"`
	// StartsAt and EndsAt are the pickup as instants; a ready-made reservation only ends.
	StartsAt *time.Time `json:"startsAt"`
	EndsAt   *time.Time `json:"endsAt"`
	// Zone is the one messages to this customer are written in.
	Zone          string         `json:"-"`
	TotalCents    int64          `json:"totalCents"`
	FloorCents    int64          `json:"floorCents"`
	CeilingCents  int64          `json:"ceilingCents"`
	Partial       bool           `json:"partial"`
	HoldExpiresAt time.Time      `json:"holdExpiresAt"`
	CreatedAt     time.Time      `json:"createdAt"`
	Note          string         `json:"note"`
	Snapshot      Snapshot       `json:"snapshot"`
	Contact       Contact        `json:"contact"`
	Photos        []photos.Photo `json:"photos"`
	// Ready is what a ready-made reservation holds, by item, to reserve it again.
	Ready  []ReadyLine `json:"-"`
	Erased bool        `json:"erased"` // the personal data was erased
	// Gift is set only in the shop's panel: a present, to be checked before it is accepted.
	Gift bool `json:"gift,omitempty"`
	// GiftReview: something a confirmed present was judged on changed; it is held until the shop looks again.
	GiftReview bool `json:"giftReview,omitempty"`
	// Kitchen is set only in the shop's panel, for an order the production has to review: PENDING or CLEARED.
	Kitchen string `json:"kitchen,omitempty"`
}

// Availability lists the days that take the order being built. With nothing in
// it yet, the agenda's own notice period stands.
func Availability(ctx context.Context, tx pgx.Tx, doc *catalog.Document, c pricing.Cart, now time.Time) (days, windows []string, err error) {
	agenda, err := scheduling.Get(ctx, tx)
	if err != nil {
		return nil, nil, err
	}
	quote, err := pricing.ComputeCart(doc, c)
	if err != nil {
		return nil, nil, err
	}
	lead := quote.LeadDays
	if lead == 0 {
		lead = -1
	}
	first, last := agenda.Range(lead, now)
	used, err := Usage(ctx, tx, agenda, first, last, now)
	if err != nil {
		return nil, nil, err
	}
	return agenda.Open(used, agenda.Need(loadOf(c, quote)), lead, now), agenda.Windows, nil
}

// DayView is one day of the agenda as the shop sees it: "open", "full" or
// "closed", and how each production stands when the agenda limits them.
type DayView struct {
	Day    string     `json:"day"`
	Status string     `json:"status"`
	Lines  []LineView `json:"lines"`
}

// LineView is how much of a production is taken on a day. Full also covers the
// week having reached its limit.
type LineView struct {
	Name string `json:"name"`
	Used int    `json:"used"`
	Of   int    `json:"of"`
	Full bool   `json:"full"`
}

// Preview shows the next days, tomorrow first.
func Preview(ctx context.Context, tx pgx.Tx, agenda scheduling.Settings, days int, now time.Time) ([]DayView, error) {
	first, _ := agenda.Range(1, now)
	used, err := Usage(ctx, tx, agenda, first, first.AddDate(0, 0, days-1), now)
	if err != nil {
		return nil, err
	}
	out := make([]DayView, 0, days)
	for i := range days {
		day := first.AddDate(0, 0, i)
		v := DayView{Day: day.Format(scheduling.DateLayout), Status: "closed", Lines: []LineView{}}
		if agenda.Attends(day) {
			v.Status = "open"
			if agenda.Limited {
				room := false
				for n, l := range agenda.Lines {
					if of := l.Capacity[day.Weekday()]; of > 0 {
						full := agenda.Room(n, day, used) <= 0
						v.Lines = append(v.Lines, LineView{Name: l.Name, Used: used[v.Day][n], Of: of, Full: full})
						room = room || !full
					}
				}
				switch {
				case len(v.Lines) == 0:
					v.Status = "closed"
				case !room:
					v.Status = "full"
				}
			}
		}
		out = append(out, v)
	}
	return out, nil
}

// loadOf is how much of each product an order makes. An order always takes at
// least one place.
func loadOf(c pricing.Cart, q pricing.CartResult) scheduling.Load {
	load := scheduling.Load{}
	for i, e := range c.Extras {
		if i < len(q.Extras) {
			load[e.ProductID] += max(q.Extras[i].Points, 1)
		}
	}
	return load
}

// Usage sums what is held or confirmed, per day and production, over the whole
// weeks of the range. An expired hold stops counting by itself, with no job to
// run. An order made before the loads counts on the first production.
func Usage(ctx context.Context, tx pgx.Tx, agenda scheduling.Settings, first, last, now time.Time) (scheduling.Used, error) {
	rows, err := tx.Query(ctx, `
		SELECT day::text, points, load FROM customer_order
		WHERE kind = 'ENCOMENDA' AND day BETWEEN $1::date AND $2::date
		  AND (status = $3 OR (status = $4 AND hold_expires_at > $5))`,
		scheduling.Week(first).Format(scheduling.DateLayout), scheduling.Week(last).AddDate(0, 0, 6).Format(scheduling.DateLayout),
		Confirmed, Sent, now)
	if err != nil {
		return nil, err
	}
	used := scheduling.Used{}
	var day string
	var points int
	var raw []byte
	_, err = pgx.ForEachRow(rows, []any{&day, &points, &raw}, func() error {
		var load scheduling.Load
		if err := json.Unmarshal(raw, &load); err != nil {
			return err
		}
		if used[day] == nil {
			used[day] = map[int]int{}
		}
		if len(load) == 0 {
			used[day][0] += max(points, 1)
		}
		for line, n := range agenda.Need(load) {
			used[day][line] += n
		}
		return nil
	})
	return used, err
}

// Submit creates the order of a link. Sending the same key again returns the
// order already made, with created false. It runs in the shop's transaction.
func Submit(ctx context.Context, tx pgx.Tx, linkID, phone, key string, req Request, now time.Time) (o Order, created bool, err error) {
	return submit(ctx, tx, linkID, phone, key, req, now, false)
}

// Simulate runs an order through the same rules against the menu the shop is
// editing, so its preview shows what a customer would get. The caller must roll
// the transaction back: nothing of it is to be kept.
func Simulate(ctx context.Context, tx pgx.Tx, linkID, phone, key string, req Request, now time.Time) (Order, error) {
	req.PhotoIDs = nil // the preview keeps no pictures
	o, _, err := submit(ctx, tx, linkID, phone, key, req, now, true)
	return o, err
}

func submit(ctx context.Context, tx pgx.Tx, linkID, phone, key string, req Request, now time.Time, preview bool) (o Order, created bool, err error) {
	if len(key) < 16 || len(key) > 64 {
		return o, false, &FieldError{"key", "envio inválido, recarregue a página"}
	}
	raw, err := json.Marshal(req)
	if err != nil {
		return o, false, err
	}
	// The same body for another person is another order.
	sum := sha256.Sum256(append(raw, req.Choosing...))

	// One submission of a link at a time: a double tap waits here and then
	// finds the first order.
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
	if !preview { // the panel's preview goes on showing what a customer would get
		if err := shoplife.Taking(ctx, tx); err != nil {
			return o, false, err
		}
	}

	contact, err := contactOf(req, phone)
	if err != nil {
		return o, false, err
	}
	version, err := catalog.Shown(ctx, tx, preview)
	if err != nil {
		return o, false, err
	}
	if version.Version != req.CatalogVersion {
		return o, false, ErrCatalogChanged
	}
	if req.Shape != nil {
		version.Document = req.Shape(version.Document)
	}
	cart := pricing.Cart{Selection: req.Selection, Extras: req.Extras}
	quote, err := pricing.ComputeCart(&version.Document, cart)
	if err != nil {
		return o, false, err
	}
	if !quote.Complete {
		return o, false, &FieldError{"selection", "falta escolher: " + strings.Join(quote.Missing, ", ")}
	}
	if quote.TotalCents != req.TotalCents || quote.CeilingCents != req.CeilingCents {
		return o, false, ErrPriceChanged
	}
	if req.Selection.Delivery && contact.Address == "" {
		return o, false, &FieldError{"address", "informe o endereço de entrega"}
	}

	// The shop decides, for each customer, how many orders may wait (0: any).
	var waiting, most int
	if err := tx.QueryRow(ctx, `
		SELECT l.max_waiting, (SELECT count(*) FROM customer_order WHERE link_id = l.id AND status = $2 AND hold_expires_at > $3)
		FROM customer_link l WHERE l.id = $1`, linkID, Sent, now).Scan(&most, &waiting); err != nil {
		return o, false, err
	}
	if most > 0 && waiting >= most {
		return o, false, &TooManyError{Max: most}
	}

	agenda, err := scheduling.Get(ctx, tx)
	if err != nil {
		return o, false, err
	}
	day, err := time.Parse(scheduling.DateLayout, req.Day)
	if err != nil || !slices.Contains(agenda.Windows, req.Window) {
		return o, false, ErrUnavailable
	}
	// The lock of the shop's week: two orders for the last place are served one
	// after the other, and the second sees the first.
	if _, err := tx.Exec(ctx, `SELECT pg_advisory_xact_lock(hashtextextended(nullif(current_setting('app.tenant_id', true), '')::uuid::text || $1, 0))`,
		scheduling.Week(day).Format(scheduling.DateLayout)); err != nil {
		return o, false, err
	}
	used, err := Usage(ctx, tx, agenda, day, day, now)
	if err != nil {
		return o, false, err
	}
	load := loadOf(cart, quote)
	if !agenda.Fits(day, used, agenda.Need(load), quote.LeadDays, now) {
		// Refused for capacity alone: with no limit the same day would have taken it.
		open := agenda
		open.Limited = false
		if open.Fits(day, used, nil, quote.LeadDays, now) {
			return o, false, ErrFull
		}
		return o, false, ErrUnavailable
	}
	points := max(quote.Points, 1)
	taken, err := json.Marshal(load)
	if err != nil {
		return o, false, err
	}
	// The hold never outlives the day before the cake.
	hold := now.Add(time.Duration(agenda.HoldHours) * time.Hour)
	if eve := scheduling.StartOf(day, agenda.Location()); hold.After(eve) {
		hold = eve
	}

	snapshot := describe(&version.Document, cart, quote)
	snapshot.CatalogVersion = version.Version
	encoded, err := json.Marshal(snapshot)
	if err != nil {
		return o, false, err
	}
	zone, err := customerZone(ctx, tx, linkID, req.Timezone)
	if err != nil {
		return o, false, err
	}
	start, end := scheduling.Span(req.Day, req.Window, agenda.Location())
	err = tx.QueryRow(ctx, `
		INSERT INTO customer_order (tenant_id, link_id, protocol, status, day, time_window, points, load, total_cents,
		  floor_cents, ceiling_cents, partial, snapshot, hold_expires_at, idempotency_key, request_hash, created_at,
		  pickup_start, pickup_end, customer_timezone)
		VALUES (nullif(current_setting('app.tenant_id', true), '')::uuid, $1, $2, $3, $4::date, $5, $6, $16, $7, $8, $9, $10, $11, $12, $13, $14, $15, $17, $18, $19)
		RETURNING id`,
		linkID, protocol(), Sent, req.Day, req.Window, points, quote.TotalCents,
		quote.FloorCents, quote.CeilingCents, quote.Partial, encoded, hold, key, sum[:], now, taken, start, end, zone).Scan(&id)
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
		VALUES (nullif(current_setting('app.tenant_id', true), '')::uuid, $1, $2, $3, $4, $5, $6)`,
		id, contact.Name, contact.Phone, contact.Address, contact.CakeMessage, contact.Notes); err != nil {
		return o, false, err
	}
	if err := photos.Attach(ctx, tx, linkID, id, req.PhotoIDs); err != nil {
		if errors.Is(err, photos.ErrTooMany) {
			return o, false, &FieldError{"photoIds", "no máximo 3 fotos por pedido"}
		}
		if errors.Is(err, photos.ErrNotFound) {
			return o, false, &FieldError{"photoIds", "uma das fotos não está mais disponível; envie de novo"}
		}
		return o, false, err
	}
	// The customer follows the order by the same link until after the day.
	if _, err := tx.Exec(ctx, `UPDATE customer_link SET expires_at = greatest(expires_at, $2) WHERE id = $1`,
		linkID, day.AddDate(0, 0, 7)); err != nil {
		return o, false, err
	}
	if !preview {
		if err := emit(ctx, tx, id, safety.OrderCreated, "customer", nil); err != nil {
			return o, false, err
		}
	}
	o, err = Get(ctx, tx, id, now)
	return o, true, err
}

func contactOf(req Request, phone string) (Contact, error) {
	c := Contact{Name: req.Name, Phone: phone, Address: req.Address, CakeMessage: req.CakeMessage, Notes: req.Notes}
	for _, f := range []struct {
		field string
		value *string
		max   int
	}{
		{"name", &c.Name, 80}, {"address", &c.Address, 300}, {"cakeMessage", &c.CakeMessage, 60}, {"notes", &c.Notes, 500},
	} {
		*f.value = strings.TrimSpace(*f.value)
		if utf8.RuneCountInString(*f.value) > f.max || !utf8.ValidString(*f.value) || strings.ContainsRune(*f.value, 0) {
			return c, &FieldError{f.field, "texto longo demais (máximo " + strconv.Itoa(f.max) + " letras)"}
		}
	}
	if c.Name == "" {
		return c, &FieldError{"name", "informe seu nome"}
	}
	if !req.Selection.Delivery {
		c.Address = ""
	}
	if !req.Accepted {
		return c, &FieldError{"accepted", "confirme que leu o valor e os alergênicos"}
	}
	return c, nil
}

// describe writes the choices in words, including the free ones, which have no
// price line. The selection was already accepted by the price engine.
func describe(d *catalog.Document, c pricing.Cart, q pricing.CartResult) Snapshot {
	out := Snapshot{Items: []Item{}, Selection: c.Selection}
	// The panel reads the allergens of the whole order here.
	out.Quote.Allergens, out.Quote.AllergenNotice = q.Allergens, q.Notice
	for _, e := range q.Extras {
		for _, det := range e.Details {
			out.Items = append(out.Items, Item{Label: e.Title + ": " + det.Label, Value: det.Value})
		}
	}
	out.Extras = q.Extras
	out.Lines = c.Extras
	if c.Selection.Delivery {
		out.Zone = zoneName(d, c.Selection.ZoneID)
	}
	return out
}

func zoneName(d *catalog.Document, id string) string {
	for _, z := range d.Zones {
		if z.ID == id {
			return z.Name
		}
	}
	return "região a combinar"
}

// protocol is a short random code, without letters that are mistaken for one
// another. It identifies an order to people; it grants nothing.
func protocol() string {
	const alphabet = "23456789ABCDEFGHJKMNPQRSTUVWXYZ"
	b := make([]byte, 6)
	rand.Read(b)
	for i := range b {
		b[i] = alphabet[int(b[i])%len(alphabet)]
	}
	return string(b)
}

const selectOrder = `
	SELECT o.id, o.protocol, o.status, o.day::text, o.time_window, o.total_cents, o.floor_cents, o.ceiling_cents,
	       o.partial, o.hold_expires_at, o.created_at, o.decision_note, o.snapshot, o.kind, o.load,
	       p.contact_name, p.phone, p.address, p.cake_message, p.notes, p.erased_at IS NOT NULL,
	       o.pickup_start, o.pickup_end, coalesce(nullif(o.customer_timezone, ''), t.timezone)
	FROM customer_order o JOIN order_pii p ON p.order_id = o.id JOIN tenant t ON t.id = o.tenant_id `

func list(ctx context.Context, tx pgx.Tx, now time.Time, where string, args ...any) ([]Order, error) {
	// Holds that ran out are marked when someone looks.
	ran, err := tx.Query(ctx, `UPDATE customer_order SET status = $1 WHERE status = $2 AND hold_expires_at <= $3 RETURNING id::text`,
		Expired, Sent, now)
	if err != nil {
		return nil, err
	}
	expired, err := pgx.CollectRows(ran, pgx.RowTo[string])
	if err != nil {
		return nil, err
	}
	if err := outbox.Order(ctx, tx, outbox.Expired, expired...); err != nil {
		return nil, err
	}
	rows, err := tx.Query(ctx, selectOrder+where, args...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	orders := []Order{}
	for rows.Next() {
		var o Order
		var snapshot, load []byte
		if err := rows.Scan(&o.ID, &o.Protocol, &o.Status, &o.Day, &o.Window, &o.TotalCents, &o.FloorCents, &o.CeilingCents,
			&o.Partial, &o.HoldExpiresAt, &o.CreatedAt, &o.Note, &snapshot, &o.Kind, &load,
			&o.Contact.Name, &o.Contact.Phone, &o.Contact.Address, &o.Contact.CakeMessage, &o.Contact.Notes, &o.Erased,
			&o.StartsAt, &o.EndsAt, &o.Zone); err != nil {
			return nil, err
		}
		if err := json.Unmarshal(snapshot, &o.Snapshot); err != nil {
			return nil, err
		}
		o.Photos = []photos.Photo{}
		if o.Kind == Ready {
			// What the reservation took, by item id (see Reserve).
			var taken map[string]int
			_ = json.Unmarshal(load, &taken)
			for id, n := range taken {
				o.Ready = append(o.Ready, ReadyLine{ID: id, Quantity: n})
			}
			slices.SortFunc(o.Ready, func(a, b ReadyLine) int { return strings.Compare(a.ID, b.ID) })
		}
		orders = append(orders, o)
	}
	if err := rows.Err(); err != nil {
		return nil, err
	}
	ids := make([]string, len(orders))
	for i, o := range orders {
		ids[i] = o.ID
	}
	if err := nameReadyLines(ctx, tx, orders); err != nil {
		return nil, err
	}
	found, err := photos.OfOrders(ctx, tx, ids)
	if err != nil {
		return nil, err
	}
	for i := range orders {
		if p := found[orders[i].ID]; p != nil {
			orders[i].Photos = p
		}
	}
	return orders, nil
}

// Get reads one order of the transaction's shop.
func Get(ctx context.Context, tx pgx.Tx, id string, now time.Time) (Order, error) {
	found, err := list(ctx, tx, now, `WHERE o.id::text = $1`, id)
	if err != nil {
		return Order{}, err
	}
	if len(found) == 0 {
		return Order{}, ErrNotFound
	}
	return found[0], nil
}

// Recent lists the shop's orders: those waiting first, then by day.
func Recent(ctx context.Context, tx pgx.Tx, now time.Time) ([]Order, error) {
	zone, err := scheduling.ZoneOf(ctx, tx)
	if err != nil {
		return nil, err
	}
	return list(ctx, tx, now, `
		WHERE o.day >= $1::date - 30
		ORDER BY (o.status = 'ENVIADO') DESC, o.day, o.created_at LIMIT 200`, now.In(zone).Format(scheduling.DateLayout))
}

// OfLink lists what one customer ordered.
func OfLink(ctx context.Context, tx pgx.Tx, linkID string, now time.Time) ([]Order, error) {
	return list(ctx, tx, now, `WHERE o.link_id = $1 ORDER BY o.created_at DESC LIMIT 20`, linkID)
}

// HistoryOfLink is one page of what a customer ordered in the shop, the newest
// first: those made before the order (before, beforeID), of one status when given.
func HistoryOfLink(ctx context.Context, tx pgx.Tx, linkID, status string, before time.Time, beforeID string, limit int, now time.Time) ([]Order, error) {
	return list(ctx, tx, now, `WHERE o.link_id = $1 AND ($2 = '' OR o.status = $2) AND (o.created_at, o.id::text) < ($3, $4)
		ORDER BY o.created_at DESC, o.id::text DESC LIMIT $5`, linkID, status, before, beforeID, limit)
}

// OfProtocol reads one order of one customer, with when the shop answered it.
func OfProtocol(ctx context.Context, tx pgx.Tx, linkID, protocol string, now time.Time) (Order, *time.Time, error) {
	found, err := list(ctx, tx, now, `WHERE o.link_id = $1 AND o.protocol = $2`, linkID, protocol)
	if err != nil {
		return Order{}, nil, err
	}
	if len(found) == 0 {
		return Order{}, nil, ErrNotFound
	}
	var decided *time.Time
	err = tx.QueryRow(ctx, `SELECT decided_at FROM customer_order WHERE id = $1`, found[0].ID).Scan(&decided)
	return found[0], decided, err
}

// Decision is the shop's answer to an order.
type Decision struct {
	Action string `json:"action"` // confirm, refuse or cancel
	Note   string `json:"note"`   // reason, sent to the customer
	// Agreed says the shop settled with the customer the value of the items
	// that had none.
	Agreed bool `json:"agreed"`
	// AgreedCents is the value settled for the products of an order that had items without a price, and
	// AgreedDeliveryCents that of the delivery (empty: the delivery already quoted).
	AgreedCents         *int64 `json:"agreedCents"`
	AgreedDeliveryCents *int64 `json:"agreedDeliveryCents"`
}

// agree keeps the value settled with the customer. The order itself keeps what was quoted.
func agree(ctx context.Context, tx pgx.Tx, id, userID string, d Decision) error {
	const most = 100_000_000_000
	if *d.AgreedCents < 0 || *d.AgreedCents > most {
		return &FieldError{"agreedCents", "informe o valor combinado dos produtos"}
	}
	if d.AgreedDeliveryCents != nil && (*d.AgreedDeliveryCents < 0 || *d.AgreedDeliveryCents > most) {
		return &FieldError{"agreedDeliveryCents", "informe o valor combinado da entrega"}
	}
	_, err := tx.Exec(ctx, `
		INSERT INTO order_agreement (tenant_id, order_id, products_cents, delivery_cents, recorded_by)
		SELECT o.tenant_id, o.id, $2, coalesce($3::bigint, greatest(o.total_cents - coalesce((
		    SELECT sum((e->>'totalCents')::bigint) FROM jsonb_array_elements(o.snapshot->'extras') e), 0), 0)::bigint), nullif($4, '')::uuid
		FROM customer_order o WHERE o.id::text = $1`, id, *d.AgreedCents, d.AgreedDeliveryCents, userID)
	return err
}

// Decide applies the shop's answer.
func Decide(ctx context.Context, tx pgx.Tx, id, userID string, d Decision, now time.Time) (Order, error) {
	d.Note = strings.TrimSpace(d.Note)
	if utf8.RuneCountInString(d.Note) > 300 || strings.ContainsRune(d.Note, 0) {
		return Order{}, &FieldError{"note", "texto longo demais (máximo 300 letras)"}
	}
	var status string
	var partial bool
	var hold time.Time
	err := tx.QueryRow(ctx, `SELECT status, partial, hold_expires_at FROM customer_order WHERE id::text = $1 FOR UPDATE`, id).
		Scan(&status, &partial, &hold)
	if errors.Is(err, pgx.ErrNoRows) {
		return Order{}, ErrNotFound
	}
	if err != nil {
		return Order{}, err
	}
	waiting := status == Sent && hold.After(now)
	var next string
	switch {
	case d.Action == "confirm" && waiting:
		if partial {
			if !d.Agreed || d.AgreedCents == nil {
				return Order{}, ErrAgreement
			}
			if err := agree(ctx, tx, id, userID, d); err != nil {
				return Order{}, err
			}
		}
		next = Confirmed
	case d.Action == "refuse" && waiting:
		next = Refused
	case d.Action == "cancel" && status == Confirmed:
		next = Cancelled
	default:
		return Order{}, ErrState
	}
	if _, err := tx.Exec(ctx, `
		UPDATE customer_order SET status = $2, decided_at = $3, decided_by = $4, decision_note = $5 WHERE id::text = $1`,
		id, next, now, userID, d.Note); err != nil {
		return Order{}, err
	}
	if err := outbox.Order(ctx, tx, map[string]string{Confirmed: outbox.Confirmed, Refused: outbox.Refused, Cancelled: outbox.Cancelled}[next], id); err != nil {
		return Order{}, err
	}
	switch next {
	case Confirmed:
		err = trackDaily(ctx, tx, id, 0, 1)
	case Cancelled:
		err = trackDaily(ctx, tx, id, 0, -1)
	}
	if err != nil {
		return Order{}, err
	}
	if err := emit(ctx, tx, id, safety.OrderDecided, "panel", map[string]any{"status": next}); err != nil {
		return Order{}, err
	}
	return Get(ctx, tx, id, now)
}

// emit records an event of an order for the platform's trust and safety.
func emit(ctx context.Context, tx pgx.Tx, id, kind, origin string, payload map[string]any) error {
	var tenantID string
	if err := tx.QueryRow(ctx, `SELECT nullif(current_setting('app.tenant_id', true), '')`).Scan(&tenantID); err != nil {
		return err
	}
	status, _ := payload["status"].(string)
	return safety.Emit(ctx, tx, tenantID, id+":"+status, kind, origin, payload)
}

// Message is what the customer reads on WhatsApp about an order.
func Message(shop string, o Order) string {
	when := pickupText(o)
	head := "*" + shop + "* · pedido " + o.Protocol + " (" + when + ")\n"
	var text string
	switch o.Status {
	case Sent:
		value := pricing.BRL(o.TotalCents)
		if o.Partial {
			value += " + itens a calcular"
		}
		text = "Recebemos seu pedido: " + value + ". Ele ainda *não está confirmado*; vamos responder por aqui.\nSe não foi você, avise.\n"
	case Confirmed:
		text = "Pedido *confirmado*! 🎂"
	case Refused:
		text = "Não vamos conseguir atender este pedido."
	case Cancelled:
		text = "O pedido foi cancelado."
	}
	if o.Note != "" {
		text += "\n" + o.Note
	}
	return head + text
}

// ReadyLine is one item of a ready-made reservation.
type ReadyLine struct {
	ID       string `json:"id"`
	Name     string `json:"name"`
	Quantity int    `json:"quantity"`
}

// nameReadyLines gives each item of the reservations its name, also for items
// the shop has since taken off the list.
func nameReadyLines(ctx context.Context, tx pgx.Tx, orders []Order) error {
	var ids []string
	for _, o := range orders {
		for _, l := range o.Ready {
			ids = append(ids, l.ID)
		}
	}
	if len(ids) == 0 {
		return nil
	}
	rows, err := tx.Query(ctx, `SELECT id::text, name FROM ready_item WHERE id::text = ANY($1)`, ids)
	if err != nil {
		return err
	}
	names := map[string]string{}
	var id, name string
	if _, err := pgx.ForEachRow(rows, []any{&id, &name}, func() error { names[id] = name; return nil }); err != nil {
		return err
	}
	for i := range orders {
		for j := range orders[i].Ready {
			orders[i].Ready[j].Name = names[orders[i].Ready[j].ID]
		}
	}
	return nil
}

// pickupText is the pickup as the customer reads it, in their own zone. An order without instants (an older
// simulation, a window of another shape) is written in the shop's calendar.
func pickupText(o Order) string {
	zone, err := time.LoadLocation(o.Zone)
	switch {
	case err == nil && o.StartsAt != nil && o.EndsAt != nil:
		start, end := o.StartsAt.In(zone), o.EndsAt.In(zone)
		return start.Format("02/01") + ", " + start.Format("15:04") + " às " + end.Format("15:04")
	case err == nil && o.EndsAt != nil:
		end := o.EndsAt.In(zone)
		return end.Format("02/01") + ", até " + end.Format("15:04")
	}
	day, _ := time.Parse(scheduling.DateLayout, o.Day)
	return day.Format("02/01") + ", " + strings.Replace(o.Window, "-", " às ", 1)
}

// customerZone is where the customer is: what they chose in their account, if the link is of one, else what the
// device reported. Empty: the shop's.
func customerZone(ctx context.Context, tx pgx.Tx, linkID, reported string) (string, error) {
	var chosen string
	err := tx.QueryRow(ctx, `
		SELECT a.timezone FROM customer_link l JOIN customer_account a ON a.id = l.account_id
		WHERE l.id = $1 AND l.phone_verified`, linkID).Scan(&chosen)
	if err != nil && !errors.Is(err, pgx.ErrNoRows) {
		return "", err
	}
	if chosen != "" {
		return chosen, nil
	}
	if platform.ValidZone(reported) {
		return reported, nil
	}
	return "", nil
}

// RecordRefusal keeps that a send was refused because its day was full (decision 0065): the day and a digest of the
// send's key, once per send, and nothing about who asked.
func RecordRefusal(ctx context.Context, tx pgx.Tx, linkID, key, day string) error {
	ref := sha256.Sum256([]byte(linkID + "\x00" + key))
	_, err := tx.Exec(ctx, `INSERT INTO capacity_refusal (tenant_id, ref, day)
		VALUES (nullif(current_setting('app.tenant_id', true), '')::uuid, $1, $2::date) ON CONFLICT DO NOTHING`, ref[:], day)
	return err
}
