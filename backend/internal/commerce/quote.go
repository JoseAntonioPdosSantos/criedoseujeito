// Package commerce is buying through an assistant (decision 0067): looking, simulating and a short quote that the
// person reviews in the shop. It reuses the search, the menu, the price engine and the agenda; it takes no personal
// data, reserves nothing and charges nothing. The order is made in the shop, by the usual way.
package commerce

import (
	"context"
	"crypto/sha256"
	"encoding/base64"
	"encoding/json"
	"errors"
	"os"
	"slices"
	"strings"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/discover"
	"criedoseujeito/api/internal/ordering"
	"criedoseujeito/api/internal/pricing"
	"criedoseujeito/api/internal/product"
	"criedoseujeito/api/internal/verify"
)

// On says whether buying through assistants is turned on here; it needs the search.
func On() bool { return os.Getenv("MC_FEATURE_COMMERCE") == "on" && discover.On() }

const (
	// QuoteTTL is how long a quote can be opened.
	QuoteTTL = 30 * time.Minute
	// maxOpen bounds the quotes alive in one shop.
	maxOpen  = 200
	maxItems = 6
)

// Choice is the answers to one attribute of a product, ids only: free text is what a person types in the shop.
type Choice struct {
	Attribute string           `json:"atributo"`
	Tier      int              `json:"andar,omitempty"`
	Options   []product.Chosen `json:"opcoes"`
}

// Item is one configured product.
type Item struct {
	Product  string   `json:"produto"`
	Quantity int      `json:"quantidade,omitempty"`
	Tiers    int      `json:"andares,omitempty"`
	Choices  []Choice `json:"escolhas,omitempty"`
}

func (i Item) extra() pricing.ExtraSelection {
	sel := product.Selection{Quantity: max(i.Quantity, 1), Tiers: i.Tiers, Answers: []product.Answer{}}
	for _, c := range i.Choices {
		sel.Answers = append(sel.Answers, product.Answer{Attr: c.Attribute, Tier: c.Tier, Options: c.Options})
	}
	return pricing.ExtraSelection{Kind: "configured", ProductID: i.Product, Config: &sel}
}

// Request is what is asked of one shop.
type Request struct {
	Items []Item `json:"itens"`
	// Delivery asks for delivery; District names the area, empty to agree it with the shop.
	Delivery bool   `json:"entrega,omitempty"`
	District string `json:"regiao,omitempty"`
	Day      string `json:"data,omitempty"`
}

// Line is one product of a simulation.
type Line struct {
	Product    string   `json:"produto"`
	Name       string   `json:"nome"`
	Details    []string `json:"detalhes"`
	TotalCents int64    `json:"total_centavos"`
	Partial    bool     `json:"ha_valor_a_combinar"`
}

// Simulation is the price and the notice of a request, worked out now by the shop's rules.
type Simulation struct {
	CatalogVersion int               `json:"versao_do_cardapio"`
	Lines          []Line            `json:"itens"`
	DeliveryCents  int64             `json:"frete_centavos"`
	TotalCents     int64             `json:"total_estimado_centavos"`
	FloorCents     int64             `json:"minimo_centavos"`
	CeilingCents   int64             `json:"maximo_centavos"`
	Partial        bool              `json:"ha_valor_a_combinar"`
	Complete       bool              `json:"completo"`
	Missing        []string          `json:"falta_escolher"`
	LeadDays       int               `json:"antecedencia_dias"`
	Allergens      pricing.Allergens `json:"alergenicos"`
	Notice         string            `json:"aviso_de_alergenicos"`
	// DayAvailable is set when a date was asked.
	DayAvailable *bool    `json:"data_disponivel,omitempty"`
	Windows      []string `json:"horarios,omitempty"`
	cart         pricing.Cart
}

// Problem is something of the request to change; the message is shown.
type Problem struct{ Field, Message string }

func (p *Problem) Error() string { return p.Field + ": " + p.Message }

// ErrGone is a quote that is not there to be opened: unknown, expired or of a shop that left the search.
var ErrGone = errors.New("commerce: no such quote")

func cartOf(l discover.Loaded, r Request) (pricing.Cart, error) {
	c := pricing.Cart{}
	if len(r.Items) == 0 || len(r.Items) > maxItems {
		return c, &Problem{"itens", "Escolha de 1 a 6 produtos."}
	}
	for _, i := range r.Items {
		c.Extras = append(c.Extras, i.extra())
	}
	if !r.Delivery {
		if !l.Shop.Pickup {
			return c, &Problem{"entrega", "Esta loja não oferece retirada."}
		}
		return c, nil
	}
	if !l.Shop.Delivery {
		return c, &Problem{"entrega", "Esta loja não faz entrega."}
	}
	c.Selection.Delivery = true
	if r.District != "" {
		i := slices.IndexFunc(l.Shop.Zones, func(z discover.Zone) bool { return discover.Fold(z.Name) == discover.Fold(r.District) })
		if i < 0 {
			return c, &Problem{"regiao", "A loja não cadastrou esta região."}
		}
		c.Selection.ZoneID = l.Shop.Zones[i].ID
	}
	return c, nil
}

// Simulate works a request out. Nothing is kept.
func Simulate(ctx context.Context, tx pgx.Tx, l discover.Loaded, r Request, now time.Time) (Simulation, error) {
	s := Simulation{CatalogVersion: l.Shop.CatalogVersion, Lines: []Line{}}
	var err error
	if s.cart, err = cartOf(l, r); err != nil {
		return s, err
	}
	doc := l.Doc
	quote, err := pricing.ComputeCart(&doc, s.cart)
	var choice *pricing.ChoiceError
	if errors.As(err, &choice) {
		return s, &Problem{choice.Field, choice.Message}
	}
	if err != nil {
		return s, err
	}
	for i, e := range quote.Extras {
		line := Line{Product: r.Items[i].Product, Name: e.Title, Details: []string{}, TotalCents: e.Total, Partial: e.Partial}
		for _, d := range e.Details {
			line.Details = append(line.Details, d.Label+": "+d.Value)
		}
		s.Lines = append(s.Lines, line)
	}
	s.DeliveryCents, s.TotalCents, s.FloorCents, s.CeilingCents = quote.DeliveryCents, quote.TotalCents, quote.FloorCents, quote.CeilingCents
	s.Partial, s.Complete, s.Missing, s.LeadDays = quote.Partial, quote.Complete, quote.Missing, quote.LeadDays
	s.Allergens, s.Notice = quote.Allergens, quote.Notice
	if r.Day != "" {
		days, windows, err := ordering.Availability(ctx, tx, &doc, s.cart, now)
		if err != nil {
			return s, err
		}
		free := slices.Contains(days, r.Day)
		s.DayAvailable, s.Windows = &free, windows
	}
	return s, nil
}

// token is the secret of a quote: the same request with the same key gives the same one, so sending it again
// returns the same address.
func token(vault *verify.Vault, tenantID string, key, request []byte) (string, []byte) {
	t := base64.RawURLEncoding.EncodeToString(vault.Mark("commerce-quote", tenantID+"|"+string(key)+"|"+string(request)))
	sum := sha256.Sum256([]byte(t))
	return t, sum[:]
}

// Issued is a quote made.
type Issued struct {
	Ref     string
	Expires time.Time
	Quote   Simulation
}

// Issue keeps a complete request as a quote of one shop of the search. The key makes repeating it safe.
func Issue(ctx context.Context, pool *pgxpool.Pool, vault *verify.Vault, publicID, key string, r Request, now time.Time) (out Issued, err error) {
	var tenantID string
	var request []byte
	err = discover.Open(ctx, pool, publicID, func(tx pgx.Tx, tenant string, l discover.Loaded) (err error) {
		tenantID = tenant
		if r.Day == "" {
			return &Problem{"data", "Escolha a data antes de gerar o link."}
		}
		if out.Quote, err = Simulate(ctx, tx, l, r, now); err != nil {
			return err
		}
		switch {
		case !out.Quote.Complete:
			return &Problem{"itens", "Ainda falta escolher: " + strings.Join(out.Quote.Missing, "; ")}
		case !*out.Quote.DayAvailable:
			return &Problem{"data", "A loja não tem essa data para estes produtos."}
		}
		request, err = json.Marshal(r)
		return err
	})
	if err != nil {
		return out, err
	}
	keySum, reqSum := sha256.Sum256([]byte(key)), sha256.Sum256(request)
	secret, hash := token(vault, tenantID, keySum[:], reqSum[:])
	out.Ref = publicID + "." + secret
	err = db.WithTenant(ctx, pool, tenantID, func(tx pgx.Tx) error {
		// One at a time per shop, so the ceiling and the key hold.
		if _, err := tx.Exec(ctx, `SELECT pg_advisory_xact_lock(hashtextextended('commerce-quote:' || $1, 0))`, tenantID); err != nil {
			return err
		}
		var known []byte
		err := tx.QueryRow(ctx, `SELECT request_hash, expires_at FROM commerce_quote WHERE idempotency_hash = $1`, keySum[:]).Scan(&known, &out.Expires)
		switch {
		case err == nil && !slices.Equal(known, reqSum[:]):
			return &Problem{"chave", "Esta chave já foi usada em outro pedido."}
		case err == nil && !out.Expires.After(now):
			return &Problem{"chave", "Este link venceu. Use outra chave para gerar um novo."}
		case err == nil:
			return nil
		case !errors.Is(err, pgx.ErrNoRows):
			return err
		}
		var open int
		if err := tx.QueryRow(ctx, `SELECT count(*) FROM commerce_quote WHERE expires_at > $1`, now).Scan(&open); err != nil {
			return err
		}
		if open >= maxOpen {
			return &Problem{"loja", "Muitos links abertos nesta loja. Tente em alguns minutos."}
		}
		out.Expires = now.Add(QuoteTTL)
		_, err = tx.Exec(ctx, `INSERT INTO commerce_quote (tenant_id, token_hash, idempotency_hash, request_hash, catalog_version, request,
			total_cents, partial, created_at, expires_at) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
			tenantID, hash, keySum[:], reqSum[:], out.Quote.CatalogVersion, request, out.Quote.TotalCents, out.Quote.Partial, now, out.Expires)
		return err
	})
	return out, err
}

// Review is a quote as it stands now.
type Review struct {
	Shop    discover.Shop
	Request Request
	Now     Simulation
	// Then is what was quoted; Changed says the menu or the value moved since.
	ThenCents int64
	Changed   bool
	Expires   time.Time
	// Cart is what the shop's own configurator takes to continue, as JSON.
	Cart string
}

// Open reads a quote for the person to review: the price and the date are worked out again.
func Open(ctx context.Context, pool *pgxpool.Pool, ref string, now time.Time) (v Review, err error) {
	publicID, secret, ok := strings.Cut(ref, ".")
	if !ok || len(ref) > 200 {
		return v, ErrGone
	}
	sum := sha256.Sum256([]byte(secret))
	var tenantID string
	err = discover.Open(ctx, pool, publicID, func(tx pgx.Tx, tenant string, l discover.Loaded) error {
		tenantID = tenant
		var raw []byte
		var version int
		err := tx.QueryRow(ctx, `SELECT request, catalog_version, total_cents, expires_at FROM commerce_quote WHERE token_hash = $1 AND expires_at > $2`,
			sum[:], now).Scan(&raw, &version, &v.ThenCents, &v.Expires)
		if errors.Is(err, pgx.ErrNoRows) {
			return ErrGone
		}
		if err != nil {
			return err
		}
		if err := json.Unmarshal(raw, &v.Request); err != nil {
			return err
		}
		v.Shop = l.Shop
		v.Now, err = Simulate(ctx, tx, l, v.Request, now)
		var problem *Problem
		if errors.As(err, &problem) {
			// What was quoted can no longer be made as it was: the person starts over in the shop.
			v.Changed, v.Now.Complete = true, false
			return nil
		}
		if err != nil {
			return err
		}
		v.Changed = version != l.Shop.CatalogVersion || v.Now.TotalCents != v.ThenCents
		cart, err := json.Marshal(map[string]any{"version": l.Shop.CatalogVersion, "lines": v.Now.cart.Extras})
		v.Cart = string(cart)
		return err
	})
	if errors.Is(err, discover.ErrNotListed) {
		return v, ErrGone
	}
	if err != nil {
		return v, err
	}
	return v, db.WithTenant(ctx, pool, tenantID, func(tx pgx.Tx) error {
		_, err := tx.Exec(ctx, `UPDATE commerce_quote SET status = 'REVIEWED', reviewed_at = $2 WHERE token_hash = $1 AND status = 'LINK_ISSUED'`, sum[:], now)
		return err
	})
}

// Attribute records that an order came from a quote, in the order's own transaction, when it is of the same shop and
// of products the quote had. It changes nothing of the order.
func Attribute(ctx context.Context, tx pgx.Tx, ref, orderID string) error {
	_, secret, ok := strings.Cut(ref, ".")
	if !ok || len(ref) > 200 {
		return nil
	}
	sum := sha256.Sum256([]byte(secret))
	_, err := tx.Exec(ctx, `UPDATE commerce_quote q SET status = 'CONFIRMED', order_id = o.id FROM customer_order o
		WHERE q.token_hash = $1 AND q.order_id IS NULL AND o.id::text = $2 AND o.tenant_id = q.tenant_id
		  AND o.created_at < q.expires_at + interval '1 day'
		  AND NOT EXISTS (SELECT 1 FROM jsonb_object_keys(o.load) k
		    WHERE NOT EXISTS (SELECT 1 FROM jsonb_array_elements(q.request->'itens') i WHERE i->>'produto' = k))`, sum[:], orderID)
	return err
}
