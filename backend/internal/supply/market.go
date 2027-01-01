package supply

// Offers and private quotes. A supplier never learns which shop asked until that shop accepts its quote, and never
// anything else of the shop.

import (
	"context"
	"errors"
	"slices"
	"strings"
	"time"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/costing"
	"criedoseujeito/api/internal/discover"
	"criedoseujeito/api/internal/textguard"
)

// Limits on what is kept open.
const (
	MaxOpenRequests = 20
	MaxOffers       = 100
	RequestTTL      = 7 * 24 * time.Hour
)

const thisShop = `nullif(current_setting('app.tenant_id', true), '')::uuid`

// Terms are the commercial terms of a pack, as offered or quoted.
type Terms struct {
	PackMilli    int64  `json:"embalagem_milesimos"`
	PriceCents   int64  `json:"preco_embalagem_centavos"`
	MinPacks     int    `json:"minimo_de_embalagens"`
	FreightCents *int64 `json:"frete_centavos"` // nil: not said
	LeadDays     int    `json:"prazo_dias"`
	ValidUntil   string `json:"valido_ate"`
}

// Total is what a need costs delivered under the terms.
type Total struct {
	Packs      int    `json:"embalagens"`
	GoodsCents int64  `json:"mercadoria_centavos"`
	TotalCents *int64 `json:"total_entregue_centavos"` // nil: the freight is not said
}

// Cost says how many packs a need takes, respecting the minimum, and what they cost delivered.
func (t Terms) Cost(needMilli int64) Total {
	packs := int(max((needMilli+t.PackMilli-1)/t.PackMilli, int64(t.MinPacks)))
	out := Total{Packs: packs, GoodsCents: int64(packs) * t.PriceCents}
	if t.FreightCents != nil {
		v := out.GoodsCents + *t.FreightCents
		out.TotalCents = &v
	}
	return out
}

func (t *Terms) check(today time.Time) error {
	until, err := time.Parse("2006-01-02", t.ValidUntil)
	switch {
	case t.PackMilli < 1 || t.PackMilli > 1_000_000_000:
		return &FieldError{"pack", "Informe quanto vem na embalagem."}
	case t.PriceCents < 1 || t.PriceCents > 100_000_000:
		return &FieldError{"price", "Informe o preço da embalagem."}
	case t.MinPacks < 1 || t.MinPacks > 100_000:
		return &FieldError{"min", "O mínimo é de pelo menos uma embalagem."}
	case t.FreightCents != nil && (*t.FreightCents < 0 || *t.FreightCents > 100_000_000):
		return &FieldError{"freight", "Frete inválido."}
	case t.LeadDays < 0 || t.LeadDays > 365:
		return &FieldError{"lead", "O prazo vai de 0 a 365 dias."}
	case err != nil || until.Before(today.Truncate(24*time.Hour)) || until.After(today.AddDate(1, 0, 0)):
		return &FieldError{"valid", "A validade vai de hoje até um ano."}
	}
	return nil
}

func name(field string, value *string, max int) error {
	v, ok := textguard.Plain(*value, max)
	if v == "" || !ok || textguard.Contact(v) || textguard.Health(v) {
		return &FieldError{field, "Escreva sem contato, sem saúde e dentro do tamanho."}
	}
	*value = v
	return nil
}

func validKind(k costing.Kind) bool {
	return k == costing.Mass || k == costing.Volume || k == costing.Unit
}

// Offer is what a supplier publishes.
type Offer struct {
	ID       string       `json:"oferta"`
	Supplier string       `json:"fornecedor"`
	City     string       `json:"cidade"`
	UF       string       `json:"uf"`
	Item     string       `json:"insumo"`
	Kind     costing.Kind `json:"medida"`
	Terms
}

const offerColumns = `o.id::text, s.name, s.city, s.uf, o.item, o.kind, o.pack_milli, o.price_cents, o.min_packs, o.freight_cents, o.lead_days, o.valid_until::text`

func scanOffers(rows pgx.Rows, err error) ([]Offer, error) {
	if err != nil {
		return nil, err
	}
	out := []Offer{}
	var o Offer
	_, err = pgx.ForEachRow(rows, []any{&o.ID, &o.Supplier, &o.City, &o.UF, &o.Item, &o.Kind, &o.PackMilli, &o.PriceCents, &o.MinPacks, &o.FreightCents, &o.LeadDays, &o.ValidUntil},
		func() error { out = append(out, o); return nil })
	return out, err
}

// Offers are the ones still valid of approved suppliers, by item, measure and state.
func Offers(ctx context.Context, tx pgx.Tx, item string, kind costing.Kind, uf string, ids []string, now time.Time) ([]Offer, error) {
	esc := strings.NewReplacer(`\`, `\\`, `%`, `\%`, `_`, `\_`).Replace(discover.Fold(item))
	return scanOffers(tx.Query(ctx, `SELECT `+offerColumns+` FROM supply_offer o JOIN supplier_account s ON s.id = o.supplier_id
		WHERE o.active AND s.status = 'APPROVED' AND o.valid_until >= $1::date AND ($2 = '' OR o.item_key LIKE '%' || $2 || '%' ESCAPE '\')
		  AND ($3 = '' OR o.kind = $3) AND ($4 = '' OR s.uf = $4) AND ($5::text[] IS NULL OR o.id::text = ANY($5))
		ORDER BY o.item_key, o.price_cents::numeric / o.pack_milli, o.id LIMIT 100`,
		now.Format("2006-01-02"), esc, string(kind), strings.ToUpper(uf), ids))
}

// SupplierOffers are a supplier's own, active.
func SupplierOffers(ctx context.Context, tx pgx.Tx, supplierID string) ([]Offer, error) {
	return scanOffers(tx.Query(ctx, `SELECT `+offerColumns+` FROM supply_offer o JOIN supplier_account s ON s.id = o.supplier_id
		WHERE o.supplier_id = $1 AND o.active ORDER BY o.item_key, o.created_at`, supplierID))
}

// AddOffer publishes one.
func AddOffer(ctx context.Context, tx pgx.Tx, supplierID, item string, kind costing.Kind, t Terms, now time.Time) error {
	if err := name("item", &item, 80); err != nil {
		return err
	}
	if !validKind(kind) {
		return &FieldError{"kind", "Escolha peso, volume ou unidade."}
	}
	if err := t.check(now); err != nil {
		return err
	}
	tag, err := tx.Exec(ctx, `INSERT INTO supply_offer (supplier_id, item, item_key, kind, pack_milli, price_cents, min_packs, freight_cents, lead_days, valid_until)
		SELECT $1, $2, $3, $4, $5, $6, $7, $8, $9, $10 WHERE (SELECT count(*) FROM supply_offer WHERE supplier_id = $1 AND active) < $11`,
		supplierID, item, discover.Fold(item), kind, t.PackMilli, t.PriceCents, t.MinPacks, t.FreightCents, t.LeadDays, t.ValidUntil, MaxOffers)
	if err == nil && tag.RowsAffected() == 0 {
		err = ErrQuota
	}
	return err
}

// WithdrawOffer takes one out.
func WithdrawOffer(ctx context.Context, tx pgx.Tx, supplierID, id string) error {
	return one(tx.Exec(ctx, `UPDATE supply_offer SET active = false WHERE id::text = $1 AND supplier_id = $2 AND active`, id, supplierID))
}

// Request is a shop's need put to the suppliers of its state.
type Request struct {
	ID       string       `json:"pedido"`
	Item     string       `json:"insumo"`
	Kind     costing.Kind `json:"medida"`
	QtyMilli int64        `json:"quantidade_milesimos"`
	City     string       `json:"cidade"`
	UF       string       `json:"uf"`
	NeededBy string       `json:"para_quando"`
	Status   string       `json:"situacao"`
	Quotes   []Quote      `json:"cotacoes"`
}

// Quote is a supplier's private answer to a request.
type Quote struct {
	ID         string `json:"cotacao"`
	Supplier   string `json:"fornecedor"`
	Conditions string `json:"condicoes"`
	Version    int    `json:"versao"`
	Status     string `json:"situacao"`
	Terms
	Total Total `json:"total"`
	// Of the shop that accepted; empty to anyone before.
	ContactName, ContactPhone string `json:"-"`
}

// Check trims and refuses.
func (r *Request) Check(now time.Time) error {
	if err := name("item", &r.Item, 80); err != nil {
		return err
	}
	if err := name("city", &r.City, 80); err != nil {
		return err
	}
	r.UF = strings.ToUpper(strings.TrimSpace(r.UF))
	day, err := time.Parse("2006-01-02", r.NeededBy)
	switch {
	case !validKind(r.Kind):
		return &FieldError{"kind", "Escolha peso, volume ou unidade."}
	case r.QtyMilli < 1 || r.QtyMilli > 1_000_000_000_000:
		return &FieldError{"qty", "Informe a quantidade."}
	case len(r.UF) != 2:
		return &FieldError{"uf", "O estado tem duas letras."}
	case err != nil || !day.After(now) || day.After(now.AddDate(1, 0, 0)):
		return &FieldError{"needed", "Escolha uma data a partir de amanhã, em até um ano."}
	}
	return nil
}

// Ask puts a request to the suppliers.
func Ask(ctx context.Context, tx pgx.Tx, userID string, r Request, now time.Time) (string, error) {
	if err := r.Check(now); err != nil {
		return "", err
	}
	if _, err := tx.Exec(ctx, `SELECT pg_advisory_xact_lock(hashtextextended('supply:' || current_setting('app.tenant_id', true), 0))`); err != nil {
		return "", err
	}
	var id string
	err := tx.QueryRow(ctx, `INSERT INTO supply_request (tenant_id, item, kind, qty_milli, city, uf, needed_by, expires_at, created_by)
		SELECT `+thisShop+`, $1, $2, $3, $4, $5, $6, $7, $8
		WHERE (SELECT count(*) FROM supply_request WHERE tenant_id = `+thisShop+` AND status = 'OPEN' AND expires_at > $9) < $10
		RETURNING id::text`, r.Item, r.Kind, r.QtyMilli, r.City, r.UF, r.NeededBy, now.Add(RequestTTL), userID, now, MaxOpenRequests).Scan(&id)
	if errors.Is(err, pgx.ErrNoRows) {
		err = ErrQuota
	}
	return id, err
}

const requestColumns = `r.id::text, r.item, r.kind, r.qty_milli, r.city, r.uf, r.needed_by::text,
	CASE WHEN r.status = 'OPEN' AND r.expires_at <= $1 THEN 'EXPIRED' ELSE r.status END`

const quoteColumns = `q.request_id::text, q.id::text, s.name, q.conditions, q.version,
	CASE WHEN q.status = 'SENT' AND q.valid_until < $1::date THEN 'EXPIRED' ELSE q.status END,
	q.pack_milli, q.price_cents, q.min_packs, q.freight_cents, q.lead_days, q.valid_until::text, q.contact_name, q.contact_phone`

func gather(ctx context.Context, tx pgx.Tx, now time.Time, requests, quotes string, args ...any) ([]Request, error) {
	rows, err := tx.Query(ctx, requests, append([]any{now}, args...)...)
	if err != nil {
		return nil, err
	}
	out := []Request{}
	var r Request
	if _, err := pgx.ForEachRow(rows, []any{&r.ID, &r.Item, &r.Kind, &r.QtyMilli, &r.City, &r.UF, &r.NeededBy, &r.Status}, func() error {
		r.Quotes = []Quote{}
		out = append(out, r)
		return nil
	}); err != nil {
		return nil, err
	}
	rows, err = tx.Query(ctx, quotes, append([]any{now.Format("2006-01-02")}, args...)...)
	if err != nil {
		return nil, err
	}
	var id string
	var q Quote
	_, err = pgx.ForEachRow(rows, []any{&id, &q.ID, &q.Supplier, &q.Conditions, &q.Version, &q.Status, &q.PackMilli, &q.PriceCents,
		&q.MinPacks, &q.FreightCents, &q.LeadDays, &q.ValidUntil, &q.ContactName, &q.ContactPhone}, func() error {
		i := slices.IndexFunc(out, func(r Request) bool { return r.ID == id })
		if i >= 0 {
			q.Total = q.Cost(out[i].QtyMilli)
			out[i].Quotes = append(out[i].Quotes, q)
		}
		return nil
	})
	return out, err
}

// Requests are the shop's own, with every quote.
func Requests(ctx context.Context, tx pgx.Tx, now time.Time) ([]Request, error) {
	return gather(ctx, tx, now,
		`SELECT `+requestColumns+` FROM supply_request r ORDER BY r.created_at DESC LIMIT 50`,
		`SELECT `+quoteColumns+` FROM supply_quote q JOIN supplier_account s ON s.id = q.supplier_id
			WHERE q.status <> 'WITHDRAWN' AND (s.status = 'APPROVED' OR q.status = 'ACCEPTED') AND q.request_id IN (SELECT id FROM supply_request ORDER BY created_at DESC LIMIT 50)
			ORDER BY q.price_cents, q.id`)
}

// SupplierRequests are the open ones of the supplier's state and the ones it quoted, each with only its own quote.
// In the transaction of AsSupplier.
func SupplierRequests(ctx context.Context, tx pgx.Tx, supplierID string, now time.Time) ([]Request, error) {
	return gather(ctx, tx, now,
		`SELECT `+requestColumns+` FROM supply_request r WHERE r.status = 'OPEN' AND r.expires_at > $1
			OR EXISTS (SELECT 1 FROM supply_quote q WHERE q.request_id = r.id AND q.supplier_id = $2) ORDER BY r.needed_by LIMIT 100`,
		`SELECT `+quoteColumns+` FROM supply_quote q JOIN supplier_account s ON s.id = q.supplier_id WHERE q.supplier_id = $2 AND $1::date IS NOT NULL`,
		supplierID)
}

// Send writes or rewrites the supplier's quote to an open request; rewriting makes a new version.
func Send(ctx context.Context, tx pgx.Tx, supplierID, requestID, conditions string, t Terms, now time.Time) error {
	if err := t.check(now); err != nil {
		return err
	}
	if v, ok := textguard.Plain(conditions, 300); !ok || textguard.Contact(v) {
		return &FieldError{"conditions", "Escreva as condições sem contato, em até 300 letras."}
	} else {
		conditions = v
	}
	return one(tx.Exec(ctx, `INSERT INTO supply_quote (tenant_id, request_id, supplier_id, pack_milli, price_cents, min_packs, freight_cents, lead_days, conditions, valid_until)
		SELECT r.tenant_id, r.id, $2, $3, $4, $5, $6, $7, $8, $9 FROM supply_request r WHERE r.id::text = $1 AND r.status = 'OPEN' AND r.expires_at > $10
		ON CONFLICT (request_id, supplier_id) DO UPDATE SET pack_milli = $3, price_cents = $4, min_packs = $5, freight_cents = $6, lead_days = $7,
		  conditions = $8, valid_until = $9, version = supply_quote.version + 1, status = 'SENT' WHERE supply_quote.status IN ('SENT', 'WITHDRAWN')`,
		requestID, supplierID, t.PackMilli, t.PriceCents, t.MinPacks, t.FreightCents, t.LeadDays, conditions, t.ValidUntil, now))
}

// Withdraw takes the supplier's quote back while not answered.
func Withdraw(ctx context.Context, tx pgx.Tx, supplierID, requestID string) error {
	return one(tx.Exec(ctx, `UPDATE supply_quote SET status = 'WITHDRAWN' WHERE request_id::text = $1 AND supplier_id = $2 AND status = 'SENT'`, requestID, supplierID))
}

// Accept chooses one version of one quote and hands that supplier the contact. It buys nothing.
func Accept(ctx context.Context, tx pgx.Tx, requestID, quoteID string, version int, contactName, contactPhone string, share bool, now time.Time) error {
	contactName, contactPhone = strings.TrimSpace(contactName), strings.TrimSpace(contactPhone)
	if !share || contactName == "" || contactPhone == "" || len(contactName) > 80 || len(contactPhone) > 30 {
		return ErrConsent
	}
	// Only one yes per request: the row is taken first.
	if err := one(tx.Exec(ctx, `UPDATE supply_request SET status = 'ACCEPTED' WHERE id::text = $1 AND status = 'OPEN' AND expires_at > $2`, requestID, now)); err != nil {
		return err
	}
	tag, err := tx.Exec(ctx, `UPDATE supply_quote SET status = 'ACCEPTED', contact_name = $4, contact_phone = $5
		WHERE id::text = $1 AND request_id::text = $2 AND version = $3 AND status = 'SENT' AND valid_until >= $6::date
		  AND EXISTS (SELECT 1 FROM supplier_account s WHERE s.id = supplier_id AND s.status = 'APPROVED')`,
		quoteID, requestID, version, contactName, contactPhone, now.Format("2006-01-02"))
	if err != nil {
		return err
	}
	if tag.RowsAffected() == 0 {
		return ErrChanged // the whole transaction is undone
	}
	_, err = tx.Exec(ctx, `UPDATE supply_quote SET status = 'NOT_CHOSEN' WHERE request_id::text = $1 AND status = 'SENT'`, requestID)
	return err
}

// Cancel ends a request of the shop; an accepted one is cancelled too, and the contact is erased.
func Cancel(ctx context.Context, tx pgx.Tx, requestID string) error {
	if err := one(tx.Exec(ctx, `UPDATE supply_request SET status = 'CANCELLED' WHERE id::text = $1 AND status <> 'CANCELLED'`, requestID)); err != nil {
		return err
	}
	_, err := tx.Exec(ctx, `UPDATE supply_quote SET contact_name = '', contact_phone = '',
		status = CASE WHEN status IN ('SENT', 'ACCEPTED') THEN 'NOT_CHOSEN' ELSE status END WHERE request_id::text = $1`, requestID)
	return err
}
