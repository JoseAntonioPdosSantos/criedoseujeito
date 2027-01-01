package contracts

import (
	"context"
	"encoding/json"

	"github.com/jackc/pgx/v5"
)

// Extras are the commercial hypotheses the platform edits (decision 0065). None of them charges anything by itself.
type Extras struct {
	// AnnualMonths only suggests the annual price when one is published: so many monthly fees.
	AnnualMonths int `json:"annualMonths"`
	Founder      struct {
		Enabled bool `json:"enabled"`
		// Seats is how many shops may enter; Months how long each keeps the price; Until the last day to enter.
		Seats  int    `json:"seats"`
		Months int    `json:"months"`
		Until  string `json:"until"`
		// Prices are the founder's monthly price of each plan code.
		Prices map[string]int `json:"prices"`
	} `json:"founder"`
	// Addons are the prices of what may exceed a plan. They are only recorded: nothing charges them yet.
	Addons struct {
		ExtraUserCents        int `json:"extraUserCents"`
		ExtraWhatsAppCents    int `json:"extraWhatsAppCents"`
		WhatsAppProviderCents int `json:"whatsAppProviderCents"`
	} `json:"addons"`
}

// Check says what is wrong with the extras.
func (e Extras) Check() error {
	f := e.Founder
	bad := e.AnnualMonths < 1 || e.AnnualMonths > 12 || f.Seats < 0 || f.Seats > 100_000 || f.Months < 1 || f.Months > 60 ||
		f.Until != "" && date(f.Until).IsZero() || len(f.Prices) > 50
	for _, v := range f.Prices {
		bad = bad || v < 1 || v > 100_000_000
	}
	for _, v := range []int{e.Addons.ExtraUserCents, e.Addons.ExtraWhatsAppCents, e.Addons.WhatsAppProviderCents} {
		bad = bad || v < 0 || v > 100_000_000
	}
	if bad {
		return refuse("INVALID", "Confira os valores: meses do anual de 1 a 12, vagas, duração da oferta de 1 a 60 meses, data e preços.")
	}
	return nil
}

// ReadExtras reads them.
func ReadExtras(ctx context.Context, q querier) (e Extras, err error) {
	var raw []byte
	if err := q.QueryRow(ctx, `SELECT value FROM platform_default WHERE key = 'plan_extras'`).Scan(&raw); err != nil {
		return e, err
	}
	return e, json.Unmarshal(raw, &e)
}

// Founder is a founder's price: how long it holds and what is charged after it.
type Founder struct {
	PriceCents int    `json:"priceCents"`
	ListCents  int    `json:"listCents"`
	Months     int    `json:"months"`
	Until      string `json:"until,omitempty"`
}

// founderFor is the founder's price a contract may take for an offer today, or nil. Only the monthly cycle, only who
// never paid, while there are seats: those taken plus those waiting for a payment.
func founderFor(ctx context.Context, tx pgx.Tx, c Contract, o Offer, today string) (*Founder, error) {
	e, err := ReadExtras(ctx, tx)
	if err != nil {
		return nil, err
	}
	f := e.Founder
	price := f.Prices[o.PlanCode]
	if !f.Enabled || o.Cycle != Monthly || price == 0 || price >= o.PriceCents || f.Until != "" && today > f.Until {
		return nil, nil
	}
	// The count sees every shop, so it is only exact for the platform; a shop reading its offers asks it there too.
	var taken int
	var paid bool
	if err := tx.QueryRow(ctx, `SELECT
		(SELECT count(*) FROM founder_seat) + (SELECT count(*) FROM contract_change WHERE founder_months IS NOT NULL
		  AND status = 'AWAITING_PAYMENT' AND contract_id <> $1::uuid),
		EXISTS (SELECT 1 FROM contract_term WHERE contract_id = $1::uuid AND cycle <> 'NONE')`, c.ID).Scan(&taken, &paid); err != nil {
		return nil, err
	}
	if paid || taken >= f.Seats {
		return nil, nil
	}
	return &Founder{PriceCents: price, ListCents: o.PriceCents, Months: f.Months, Until: f.Until}, nil
}

// WithFounder puts on each offer the founder's price the contract may still take.
func WithFounder(ctx context.Context, tx pgx.Tx, c Contract, offers []Offer, today string) error {
	for i := range offers {
		f, err := founderFor(ctx, tx, c, offers[i], today)
		if err != nil {
			return err
		}
		offers[i].Founder = f
	}
	return nil
}

// founderEnd says a change is the programmed return from a founder's price to the list price.
func (x Change) founderEnd() bool { return x.Origin == "PLATFORM" && x.founderMonths != nil }

// dropFounderEnd ends the programmed return once another plan took effect: the benefit ended with the plan.
func dropFounderEnd(ctx context.Context, tx pgx.Tx, contractID string) error {
	list, err := Changes(ctx, tx, contractID, true)
	if err != nil {
		return err
	}
	for _, x := range list {
		if x.founderEnd() {
			if err := decide(ctx, tx, x.ID, "CANCELLED", "O preço de fundadora terminou com a mudança de plano."); err != nil {
				return err
			}
		}
	}
	return nil
}

// seatFounder takes the seat and programs the return to the list price, which was accepted with the request. Leaving
// the plan before then ends the benefit: the change that takes its place cancels what was programmed.
func seatFounder(ctx context.Context, tx pgx.Tx, c *Contract, x Change, from string) error {
	if _, err := tx.Exec(ctx, `INSERT INTO founder_seat (contract_id, tenant_id, price_cents, months, granted_on)
		VALUES ($1::uuid, $2::uuid, $3, $4, $5::date) ON CONFLICT (contract_id) DO NOTHING`,
		c.ID, c.TenantID, c.Term.PriceCents, *x.founderMonths, from); err != nil {
		return err
	}
	list, err := Changes(ctx, tx, c.ID, true)
	if err != nil {
		return err
	}
	for _, other := range list {
		if other.Origin == "PLATFORM" {
			if err := decide(ctx, tx, other.ID, "CANCELLED", "Substituído pelo preço de fundadora."); err != nil {
				return err
			}
		}
	}
	day := AddMonths(from, *x.founderMonths)
	if _, err := tx.Exec(ctx, `INSERT INTO contract_change (contract_id, tenant_id, origin, kind, plan_version_id, cycle, price_cents,
			effective_on, status, accepted_at, note, founder_months)
		VALUES ($1::uuid, $2::uuid, 'PLATFORM', 'PRICE', $3::uuid, 'MONTHLY', $4, $5::date, 'SCHEDULED', now(), $6, $7)`,
		c.ID, c.TenantID, c.Term.VersionID, *x.founderList, day, "Fim do preço de fundadora, aceito na contratação.", *x.founderMonths); err != nil {
		return err
	}
	return Notice(ctx, tx, *c, "FOUNDER", c.ID, "Você entrou com o preço de fundadora. Ele vale até "+brDay(day)+"; depois, o preço mensal do plano que você aceitou.")
}
