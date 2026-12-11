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
	"slices"
	"strconv"
	"strings"
	"time"
	"unicode/utf8"

	"github.com/jackc/pgx/v5"

	"meucake/api/internal/catalog"
	"meucake/api/internal/photos"
	"meucake/api/internal/pricing"
	"meucake/api/internal/scheduling"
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
	ErrKeyReused      = errors.New("ordering: key used for another order")
	ErrNotFound       = errors.New("ordering: no such order")
	ErrState          = errors.New("ordering: not possible in this state")
	ErrAgreement      = errors.New("ordering: the value still has to be agreed")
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
	// Quote is the festive cake's price, empty when the order has none; its
	// allergens are those of the whole order, which is what the panel reads.
	Quote  pricing.Result       `json:"quote"`
	Extras []pricing.ExtraQuote `json:"extras,omitempty"`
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
	ID            string         `json:"id"`
	Protocol      string         `json:"protocol"`
	Status        string         `json:"status"`
	Day           string         `json:"day"`
	Window        string         `json:"window"`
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
	Erased        bool           `json:"erased"` // the personal data was erased
}

// Availability lists the days that take the cake being built. While there is
// no weight, tiers and shape yet, the quickest the shop sells stands in.
func Availability(ctx context.Context, tx pgx.Tx, doc *catalog.Document, c pricing.Cart, now time.Time) (days, windows []string, err error) {
	s := c.Selection
	agenda, err := scheduling.Get(ctx, tx)
	if err != nil {
		return nil, nil, err
	}
	need, lead := 1, -1
	switch {
	case len(c.Extras) > 0 || !c.HasCake():
		// The cart as it stands; a festive cake still being built counts only
		// once its size is known.
		if c.HasCake() && !(s.WeightG > 0 && s.TierCount > 0 && s.Shape != "") {
			c.Selection = pricing.Selection{}
		}
		quote, err := pricing.ComputeCart(doc, c)
		if err != nil {
			return nil, nil, err
		}
		need, lead = max(quote.Points, 1), quote.LeadDays
		if lead == 0 {
			lead = -1
		}
	case s.WeightG > 0 && s.TierCount > 0 && s.Shape != "":
		quote, err := pricing.Compute(doc, s)
		if err != nil {
			return nil, nil, err
		}
		need, lead = quote.Points, quote.LeadDays
	default:
		if len(doc.Sizing.Bands) > 0 {
			lead = doc.Sizing.Bands[0].LeadDays
		}
	}
	first, last := agenda.Range(lead, now)
	used, err := usage(ctx, tx, first, last, now)
	if err != nil {
		return nil, nil, err
	}
	return agenda.Open(used, need, lead, now), agenda.Windows, nil
}

// usage sums the points held or confirmed per day. An expired hold stops
// counting by itself, with no job to run.
func usage(ctx context.Context, tx pgx.Tx, first, last, now time.Time) (map[string]int, error) {
	rows, err := tx.Query(ctx, `
		SELECT day::text, sum(points)::int FROM customer_order
		WHERE day BETWEEN $1::date AND $2::date AND (status = $3 OR (status = $4 AND hold_expires_at > $5))
		GROUP BY day`, first.Format(scheduling.DateLayout), last.Format(scheduling.DateLayout), Confirmed, Sent, now)
	if err != nil {
		return nil, err
	}
	used := map[string]int{}
	var day string
	var points int
	_, err = pgx.ForEachRow(rows, []any{&day, &points}, func() error {
		used[day] = points
		return nil
	})
	return used, err
}

// Submit creates the order of a link. Sending the same key again returns the
// order already made, with created false. It runs in the shop's transaction.
func Submit(ctx context.Context, tx pgx.Tx, linkID, phone, key string, req Request, now time.Time) (o Order, created bool, err error) {
	if len(key) < 16 || len(key) > 64 {
		return o, false, &FieldError{"key", "envio inválido, recarregue a página"}
	}
	raw, err := json.Marshal(req)
	if err != nil {
		return o, false, err
	}
	sum := sha256.Sum256(raw)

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

	contact, err := contactOf(req, phone)
	if err != nil {
		return o, false, err
	}
	version, err := catalog.Published(ctx, tx)
	if err != nil {
		return o, false, err
	}
	if version.Version != req.CatalogVersion {
		return o, false, ErrCatalogChanged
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
	day, err := time.ParseInLocation(scheduling.DateLayout, req.Day, scheduling.Zone)
	if err != nil || !slices.Contains(agenda.Windows, req.Window) {
		return o, false, ErrUnavailable
	}
	// The lock of the shop's day: two orders for the last place are served one
	// after the other, and the second sees the first.
	if _, err := tx.Exec(ctx, `SELECT pg_advisory_xact_lock(hashtextextended(current_tenant_id()::text || $1, 0))`, req.Day); err != nil {
		return o, false, err
	}
	used, err := usage(ctx, tx, day, day, now)
	if err != nil {
		return o, false, err
	}
	if !agenda.Fits(day, used[req.Day], quote.Points, quote.LeadDays, now) {
		return o, false, ErrUnavailable
	}
	// The hold never outlives the day before the cake.
	hold := now.Add(time.Duration(agenda.HoldHours) * time.Hour)
	if hold.After(day) {
		hold = day
	}

	snapshot := describe(&version.Document, cart, quote)
	snapshot.CatalogVersion = version.Version
	encoded, err := json.Marshal(snapshot)
	if err != nil {
		return o, false, err
	}
	err = tx.QueryRow(ctx, `
		INSERT INTO customer_order (tenant_id, link_id, protocol, status, day, time_window, points, total_cents,
		  floor_cents, ceiling_cents, partial, snapshot, hold_expires_at, idempotency_key, request_hash, created_at)
		VALUES (current_tenant_id(), $1, $2, $3, $4::date, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
		RETURNING id`,
		linkID, protocol(), Sent, req.Day, req.Window, quote.Points, quote.TotalCents,
		quote.FloorCents, quote.CeilingCents, quote.Partial, encoded, hold, key, sum[:], now).Scan(&id)
	if err != nil {
		return o, false, err
	}
	if _, err := tx.Exec(ctx, `
		INSERT INTO order_pii (tenant_id, order_id, contact_name, phone, address, cake_message, notes)
		VALUES (current_tenant_id(), $1, $2, $3, $4, $5, $6)`,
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
	if c.HasCake() {
		out = describeCake(d, c.Selection)
		out.Quote = *q.Cake
	}
	out.Quote.Allergens, out.Quote.AllergenNotice = q.Allergens, q.Notice
	for _, e := range q.Extras {
		for _, det := range e.Details {
			out.Items = append(out.Items, Item{Label: e.Title + ": " + det.Label, Value: det.Value})
		}
	}
	out.Extras = q.Extras
	if c.Selection.Delivery && !c.HasCake() {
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

func describeCake(d *catalog.Document, s pricing.Selection) Snapshot {
	name := func(group string, ids ...string) string {
		var names []string
		for _, id := range ids {
			for _, o := range d.Options[group] {
				if o.ID == id {
					names = append(names, o.Name)
				}
			}
		}
		return strings.Join(names, " e ")
	}
	out := Snapshot{Selection: s, Items: []Item{}}
	add := func(label, value string) {
		if value != "" {
			out.Items = append(out.Items, Item{label, value})
		}
	}
	if s.WeightG > 0 && s.TierCount > 0 {
		tiers := strconv.Itoa(s.TierCount) + " andares"
		if s.TierCount == 1 {
			tiers = "1 andar"
		}
		kg := strings.Replace(strconv.FormatFloat(float64(s.WeightG)/1000, 'f', -1, 64), ".", ",", 1)
		add("Tamanho", kg+" kg, "+tiers+", "+map[string]string{"round": "redondo", "square": "quadrado"}[s.Shape])
	}
	for i, tier := range s.Tiers {
		label := "Sabor"
		if len(s.Tiers) > 1 {
			label = "Andar " + strconv.Itoa(i+1)
		}
		add(label, name(catalog.Sponge, tier.SpongeID)+" com "+name(catalog.Filling, tier.FillingIDs...))
	}
	add("Cobertura", name(catalog.Frosting, s.FrostingID))
	add("Cor", name(catalog.Color, s.ColorID))
	add("Acabamento", name(catalog.Finish, s.FinishID))
	var decorations []string
	for _, item := range s.Decorations {
		for _, o := range d.Options[catalog.Decoration] {
			if o.ID != item.ID {
				continue
			}
			if o.Charge == catalog.PerUnit {
				decorations = append(decorations, o.Name+" × "+strconv.Itoa(item.Quantity))
			} else {
				decorations = append(decorations, o.Name)
			}
		}
	}
	add("Decoração", strings.Join(decorations, ", "))
	if s.Delivery {
		out.Zone = "região a combinar"
		for _, z := range d.Zones {
			if z.ID == s.ZoneID {
				out.Zone = z.Name
			}
		}
	}
	return out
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
	       o.partial, o.hold_expires_at, o.created_at, o.decision_note, o.snapshot,
	       p.contact_name, p.phone, p.address, p.cake_message, p.notes, p.erased_at IS NOT NULL
	FROM customer_order o JOIN order_pii p ON p.order_id = o.id `

func list(ctx context.Context, tx pgx.Tx, now time.Time, where string, args ...any) ([]Order, error) {
	// Holds that ran out are marked when someone looks.
	if _, err := tx.Exec(ctx, `UPDATE customer_order SET status = $1 WHERE status = $2 AND hold_expires_at <= $3`,
		Expired, Sent, now); err != nil {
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
		var snapshot []byte
		if err := rows.Scan(&o.ID, &o.Protocol, &o.Status, &o.Day, &o.Window, &o.TotalCents, &o.FloorCents, &o.CeilingCents,
			&o.Partial, &o.HoldExpiresAt, &o.CreatedAt, &o.Note, &snapshot,
			&o.Contact.Name, &o.Contact.Phone, &o.Contact.Address, &o.Contact.CakeMessage, &o.Contact.Notes, &o.Erased); err != nil {
			return nil, err
		}
		if err := json.Unmarshal(snapshot, &o.Snapshot); err != nil {
			return nil, err
		}
		o.Photos = []photos.Photo{}
		orders = append(orders, o)
	}
	if err := rows.Err(); err != nil {
		return nil, err
	}
	ids := make([]string, len(orders))
	for i, o := range orders {
		ids[i] = o.ID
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
	return list(ctx, tx, now, `
		WHERE o.day >= $1::date - 30
		ORDER BY (o.status = 'ENVIADO') DESC, o.day, o.created_at LIMIT 200`, now.In(scheduling.Zone).Format(scheduling.DateLayout))
}

// OfLink lists what one customer ordered.
func OfLink(ctx context.Context, tx pgx.Tx, linkID string, now time.Time) ([]Order, error) {
	return list(ctx, tx, now, `WHERE o.link_id = $1 ORDER BY o.created_at DESC LIMIT 20`, linkID)
}

// Decision is the shop's answer to an order.
type Decision struct {
	Action string `json:"action"` // confirm, refuse or cancel
	Note   string `json:"note"`   // reason, sent to the customer
	// Agreed says the shop settled with the customer the value of the items
	// that had none.
	Agreed bool `json:"agreed"`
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
		if partial && !d.Agreed {
			return Order{}, ErrAgreement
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
	return Get(ctx, tx, id, now)
}

// Message is what the customer reads on WhatsApp about an order.
func Message(shop string, o Order) string {
	day, _ := time.Parse(scheduling.DateLayout, o.Day)
	when := day.Format("02/01") + ", " + strings.Replace(o.Window, "-", " às ", 1)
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
