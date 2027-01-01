package contracts

import (
	"context"
	"errors"
	"fmt"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/plans"
)

// Offer is a plan as it is sold now.
type Offer struct {
	ID       string `json:"id,omitempty"`
	PlanCode string `json:"planCode"`
	PlanName string `json:"planName"`
	// Description is what the platform wrote about the plan.
	Description string       `json:"description,omitempty"`
	Cycle       string       `json:"cycle"`
	PriceCents  int          `json:"priceCents"`
	Limits      plans.Limits `json:"limits"`
	VersionID   string       `json:"-"`
	// Recommended marks the plan the platform suggests.
	Recommended bool `json:"recommended,omitempty"`
	// Founder is the price this shop may still take as a founder; only for who may.
	Founder *Founder `json:"founder,omitempty"`
}

const onSale = `NOT p.draft AND p.archived_at IS NULL AND p.active AND v.starts_on <= $1::date AND (v.ends_on IS NULL OR v.ends_on >= $1::date)`

const latestVersion = `v.version = (SELECT max(version) FROM plan_version WHERE plan_id = p.id)`

// Offers is what a shop can contract today: the free plan once, and each paid plan per cycle with the price in force.
func Offers(ctx context.Context, tx pgx.Tx, today string) ([]Offer, error) {
	rows, err := tx.Query(ctx, `
		SELECT coalesce(o.id::text, ''), p.code, v.name, coalesce(o.cycle, 'NONE'), coalesce(o.price_cents, 0), v.limits, v.id::text, v.description, p.recommended
		FROM plan p JOIN plan_version v ON v.plan_id = p.id AND `+latestVersion+`
		LEFT JOIN LATERAL (SELECT DISTINCT ON (cycle) id, cycle, price_cents FROM plan_offer
		  WHERE plan_id = p.id AND off_sale_at IS NULL AND starts_on <= $1::date ORDER BY cycle, starts_on DESC) o ON v.price_cents > 0
		WHERE `+onSale+` AND (v.price_cents = 0 OR o.id IS NOT NULL)
		ORDER BY p.position, v.price_cents, p.code, o.cycle DESC`, today)
	if err != nil {
		return nil, err
	}
	return pgx.CollectRows(rows, func(row pgx.CollectableRow) (o Offer, err error) {
		err = row.Scan(&o.ID, &o.PlanCode, &o.PlanName, &o.Cycle, &o.PriceCents, &o.Limits, &o.VersionID, &o.Description, &o.Recommended)
		return o, err
	})
}

func offerOf(ctx context.Context, tx pgx.Tx, code, cycle, today string) (Offer, error) {
	list, err := Offers(ctx, tx, today)
	if err != nil {
		return Offer{}, err
	}
	for _, o := range list {
		if o.PlanCode == code && o.Cycle == cycle {
			return o, nil
		}
	}
	return Offer{}, refuse("NOT_FOR_SALE", "Este plano não está à venda nesta periodicidade.")
}

type freeVersion struct {
	id, name string
	limits   plans.Limits
}

// freePlan is where a shop goes when a paid plan ends: the configured one, or else the plan of new shops, if free.
func freePlan(ctx context.Context, tx pgx.Tx, s Settings) (*freeVersion, error) {
	for _, code := range []string{s.FreePlan, ""} {
		var f freeVersion
		err := tx.QueryRow(ctx, `SELECT v.id::text, v.name, v.limits FROM plan p JOIN plan_version v ON v.plan_id = p.id AND `+latestVersion+`
			WHERE p.code = coalesce(nullif($1, ''), (SELECT value->>'defaultPlan' FROM platform_default WHERE key = 'shop'))
			AND v.price_cents = 0 AND NOT p.draft AND p.archived_at IS NULL`, code).Scan(&f.id, &f.name, &f.limits)
		switch {
		case err == nil:
			return &f, nil
		case !errors.Is(err, pgx.ErrNoRows):
			return nil, err
		}
	}
	return nil, nil
}

// Change is a request or a programmed change.
type Change struct {
	ID              string  `json:"id"`
	Origin          string  `json:"origin"`
	Kind            string  `json:"kind"`
	PlanName        *string `json:"planName,omitempty"`
	Cycle           *string `json:"cycle,omitempty"`
	PriceCents      *int    `json:"priceCents,omitempty"`
	EffectiveOn     string  `json:"effectiveOn"`
	Status          string  `json:"status"`
	NeedsAcceptance bool    `json:"needsAcceptance"`
	Note            string  `json:"note,omitempty"`
	Result          string  `json:"result,omitempty"`
	versionID       *string
	offerID         *string
	accepted        bool
	// founderMonths and founderList are what a founder's request accepted: how long the price holds and what comes after.
	founderMonths, founderList *int
}

const changeColumns = `c.id::text, c.origin, c.kind, v.name, c.cycle, c.price_cents, to_char(c.effective_on, 'YYYY-MM-DD'), c.status,
	c.needs_acceptance, c.note, c.result, c.plan_version_id::text, c.offer_id::text, c.accepted_at IS NOT NULL, c.founder_months, c.founder_list_cents`

const open = `c.status IN ('SCHEDULED', 'AWAITING_ACCEPTANCE', 'AWAITING_PAYMENT')`

// Changes lists a contract's changes, newest first; the open ones only when asked.
func Changes(ctx context.Context, tx pgx.Tx, contractID string, onlyOpen bool) ([]Change, error) {
	sql := `SELECT ` + changeColumns + ` FROM contract_change c LEFT JOIN plan_version v ON v.id = c.plan_version_id WHERE c.contract_id = $1::uuid`
	if onlyOpen {
		sql += ` AND ` + open
	}
	// Who contracts is heard first: a cancellation or a downgrade comes before what the platform programmed.
	rows, err := tx.Query(ctx, sql+` ORDER BY c.origin, c.created_at DESC LIMIT 50`, contractID)
	if err != nil {
		return nil, err
	}
	return pgx.CollectRows(rows, func(row pgx.CollectableRow) (x Change, err error) {
		err = row.Scan(&x.ID, &x.Origin, &x.Kind, &x.PlanName, &x.Cycle, &x.PriceCents, &x.EffectiveOn, &x.Status,
			&x.NeedsAcceptance, &x.Note, &x.Result, &x.versionID, &x.offerID, &x.accepted, &x.founderMonths, &x.founderList)
		return x, err
	})
}

func decide(ctx context.Context, tx pgx.Tx, id, status, result string) error {
	if _, err := tx.Exec(ctx, `UPDATE contract_change SET status = $2, result = $3, decided_at = now() WHERE id = $1::uuid`, id, status, result); err != nil {
		return err
	}
	if status == "CANCELLED" || status == "NOT_APPLIED" {
		_, err := tx.Exec(ctx, `UPDATE invoice SET status = 'VOID' WHERE change_id = $1::uuid AND status = 'OPEN'`, id)
		return err
	}
	return nil
}

// nextEligible is the first renewal at which a protected price may change.
func nextEligible(c Contract, today string) string {
	if c.Term.EndsOn == nil {
		return today
	}
	day := *c.Term.EndsOn
	for c.Term.ProtectedUntil != nil && day < *c.Term.ProtectedUntil {
		day = Anniversary(c.AnchorOn, day, months(c.Term.Cycle))
	}
	return day
}

// priceLocked says whether a benefit forbids raising the price on a day.
func priceLocked(ctx context.Context, tx pgx.Tx, contractID, day string) (locked bool, err error) {
	err = tx.QueryRow(ctx, `SELECT EXISTS (SELECT 1 FROM contract_benefit WHERE contract_id = $1::uuid AND kind = 'PRICE_LOCK'
		AND revoked_at IS NULL AND starts_on <= $2::date AND (ends_on IS NULL OR ends_on > $2::date))`, contractID, day).Scan(&locked)
	return locked, err
}

// Proposal is a change the platform programs.
type Proposal struct {
	Kind string `json:"kind"` // PRICE, VERSION, PLAN or NO_RENEW
	// For PRICE: a value, or a percentage in hundredths (1050 is 10,5%).
	PriceCents   *int   `json:"priceCents,omitempty"`
	PercentBasis *int   `json:"percentBasis,omitempty"`
	PlanCode     string `json:"planCode,omitempty"`
	Cycle        string `json:"cycle,omitempty"`
	// On is the earliest day wanted; empty is the next renewal.
	On              string `json:"on,omitempty"`
	NeedsAcceptance bool   `json:"needsAcceptance"`
	Note            string `json:"note"`
}

// Effect is what a proposal would do to one contract.
type Effect struct {
	ContractID      string  `json:"contractId"`
	TenantID        string  `json:"shopId"`
	Shop            string  `json:"shop"`
	PlanName        string  `json:"planName"`
	Cycle           string  `json:"cycle"`
	CurrentCents    int     `json:"currentCents"`
	ProposedCents   int     `json:"proposedCents"`
	EffectiveOn     string  `json:"effectiveOn"`
	ProtectedUntil  *string `json:"protectedUntil,omitempty"`
	NeedsAcceptance bool    `json:"needsAcceptance"`
	Eligible        bool    `json:"eligible"`
	Reason          string  `json:"reason,omitempty"`
	versionID       string
	offerID         *string
	cycle           string
}

// ForShop leaves one way out of a paid plan: of the free plans, only the one a cancellation goes to and the one in use.
func ForShop(ctx context.Context, tx pgx.Tx, offers []Offer, current Term) ([]Offer, error) {
	settings, err := ReadSettings(ctx, tx)
	if err != nil {
		return nil, err
	}
	free, err := freePlan(ctx, tx, settings)
	if err != nil {
		return nil, err
	}
	out := []Offer{}
	for _, o := range offers {
		if o.Cycle != None || free != nil && o.VersionID == free.id || o.PlanCode == current.PlanCode {
			out = append(out, o)
		}
	}
	return out, nil
}

// NewCycle is the cycle the contract would have.
func (e Effect) NewCycle() string {
	if e.ProposedCents == 0 {
		return None
	}
	return e.cycle
}

// Evaluate says what a proposal does to a contract today, without writing.
func Evaluate(ctx context.Context, tx pgx.Tx, c Contract, p Proposal, today string) (Effect, error) {
	t := c.Term
	e := Effect{ContractID: c.ID, TenantID: c.TenantID, PlanName: t.PlanName, Cycle: t.Cycle, CurrentCents: t.PriceCents, ProposedCents: t.PriceCents,
		ProtectedUntil: t.ProtectedUntil, NeedsAcceptance: p.NeedsAcceptance, versionID: t.VersionID, offerID: t.OfferID, cycle: t.Cycle}
	no := func(reason string) (Effect, error) { e.Reason = reason; return e, nil }
	switch p.Kind {
	case "PRICE":
		if t.Cycle == None {
			return no("Plano gratuito não tem preço a reajustar.")
		}
		switch {
		case p.PriceCents != nil && p.PercentBasis == nil && *p.PriceCents > 0 && *p.PriceCents <= 100_000_000:
			e.ProposedCents = *p.PriceCents
		case p.PercentBasis != nil && p.PriceCents == nil && *p.PercentBasis > -10_000 && *p.PercentBasis <= 100_000:
			// Half a cent goes up.
			e.ProposedCents = int((int64(t.PriceCents)*int64(10_000+*p.PercentBasis) + 5_000) / 10_000)
		default:
			return e, refuse("INVALID", "Informe um valor ou um percentual.")
		}
	case "VERSION", "PLAN":
		code, cycle := p.PlanCode, p.Cycle
		if p.Kind == "VERSION" {
			code, cycle = t.PlanCode, t.Cycle
		}
		if cycle == "" {
			cycle = t.Cycle
		}
		o, err := offerOf(ctx, tx, code, cycle, today)
		var r *Refusal
		if errors.As(err, &r) {
			return no(r.Message)
		} else if err != nil {
			return e, err
		}
		if o.VersionID == t.VersionID && cycle == t.Cycle {
			return no("Já está nesta versão.")
		}
		e.versionID, e.cycle = o.VersionID, o.Cycle
		e.offerID = nil
		if o.ID != "" {
			e.offerID = &o.ID
		}
		// A new version alone keeps the price.
		if p.Kind == "PLAN" {
			e.ProposedCents = o.PriceCents
		}
		if p.PriceCents != nil {
			e.ProposedCents = *p.PriceCents
		}
	case "NO_RENEW":
		if t.Cycle == None {
			return no("Plano gratuito não renova.")
		}
		e.ProposedCents = 0
	default:
		return e, refuse("INVALID", "Tipo de mudança desconhecido.")
	}
	// The day: the next renewal; a raise waits for the protection to end.
	raise := MonthlyCents(e.cycle, e.ProposedCents) > MonthlyCents(t.Cycle, t.PriceCents)
	switch {
	case t.EndsOn == nil:
		e.EffectiveOn = today
	case raise:
		e.EffectiveOn = nextEligible(c, today)
	default:
		e.EffectiveOn = *t.EndsOn
	}
	for t.EndsOn != nil && p.On > e.EffectiveOn {
		e.EffectiveOn = Anniversary(c.AnchorOn, e.EffectiveOn, months(t.Cycle))
	}
	if raise {
		locked, err := priceLocked(ctx, tx, c.ID, e.EffectiveOn)
		if err != nil {
			return e, err
		}
		if locked {
			return no("Há um benefício que preserva o preço.")
		}
	}
	changes, err := Changes(ctx, tx, c.ID, true)
	if err != nil {
		return e, err
	}
	for _, x := range changes {
		if x.Origin == "OWNER" {
			return no("Há um pedido de quem contrata em andamento.")
		}
		return no("Já há uma mudança programada para este contrato.")
	}
	e.Eligible = true
	return e, nil
}

// Program records an eligible effect.
func Program(ctx context.Context, tx pgx.Tx, c Contract, p Proposal, e Effect, batch, actor string) (id string, err error) {
	status := "SCHEDULED"
	if p.NeedsAcceptance {
		status = "AWAITING_ACCEPTANCE"
	}
	var version, cycle any
	var price any
	if p.Kind != "NO_RENEW" {
		version, cycle, price = e.versionID, e.cycle, e.ProposedCents
	}
	err = tx.QueryRow(ctx, `INSERT INTO contract_change (contract_id, tenant_id, batch_id, origin, kind, plan_version_id, offer_id, cycle,
			price_cents, effective_on, status, needs_acceptance, note, created_by)
		VALUES ($1::uuid, $2::uuid, nullif($3, '')::uuid, 'PLATFORM', $4, $5::uuid, $6::uuid, $7, $8, $9::date, $10, $11, $12, $13::uuid) RETURNING id::text`,
		c.ID, c.TenantID, batch, p.Kind, version, e.offerID, cycle, price, e.EffectiveOn, status, p.NeedsAcceptance, p.Note, actor).Scan(&id)
	if err != nil {
		return "", err
	}
	if err := Event(ctx, tx, c, actor, "CHANGE_PROGRAMMED", map[string]any{"kind": p.Kind, "effectiveOn": e.EffectiveOn, "priceCents": e.ProposedCents, "note": p.Note}); err != nil {
		return "", err
	}
	body := fmt.Sprintf("Há uma mudança programada no seu plano %s para %s. Veja os detalhes em Meu plano.", c.Term.PlanName, brDay(e.EffectiveOn))
	if p.NeedsAcceptance {
		body += " Ela só vale se você aceitar."
	}
	return id, Notice(ctx, tx, c, "CHANGE", id, body)
}

func brDay(day string) string { return date(day).Format("02/01/2006") }

// Withdraw gives up an open change. who is "OWNER" or "PLATFORM" and may only withdraw its own side's.
func Withdraw(ctx context.Context, tx pgx.Tx, c Contract, changeID, who, actor string) error {
	list, err := Changes(ctx, tx, c.ID, true)
	if err != nil {
		return err
	}
	for _, x := range list {
		if x.ID != changeID {
			continue
		}
		// Who contracts may also refuse a proposal that waits for them: what holds goes on.
		why, action := "Desistência.", "CHANGE_WITHDRAWN"
		if who == "OWNER" && x.Origin == "PLATFORM" && x.Status == "AWAITING_ACCEPTANCE" {
			why, action = "Recusada por quem contrata.", "CHANGE_REFUSED"
		} else if x.Origin != who {
			break
		}
		if err := decide(ctx, tx, x.ID, "CANCELLED", why); err != nil {
			return err
		}
		return Event(ctx, tx, c, actor, action, map[string]any{"kind": x.Kind})
	}
	return refuse("NOT_OPEN", "Não há esse pedido em aberto.")
}

// Request is what the owner asks: another plan or cycle, or the cancellation (the free plan).
type Request struct {
	PlanCode string `json:"planCode"`
	Cycle    string `json:"cycle"`
	// Used is what the shop uses now, counted by the server; a smaller plan is checked against it.
	Used *plans.Usage `json:"-"`
}

// Quote says what a request would do, before it is accepted.
type Quote struct {
	Kind        string       `json:"kind"` // UPGRADE, PLAN or CANCEL
	PlanCode    string       `json:"planCode"`
	PlanName    string       `json:"planName"`
	Cycle       string       `json:"cycle"`
	PriceCents  int          `json:"priceCents"`
	CreditCents int          `json:"creditCents"`
	DueCents    int          `json:"dueCents"`
	EffectiveOn string       `json:"effectiveOn"`
	NextOn      *string      `json:"nextOn,omitempty"`
	Limits      plans.Limits `json:"limits"`
	// Todo is what the shop has to give up before this smaller plan can be asked for (decision 0055).
	Todo []string `json:"todo,omitempty"`
	// Founder says the price is a founder's and what comes after it; it is part of what is accepted.
	Founder *Founder `json:"founder,omitempty"`
	offer   Offer
}

// Price tells what a request costs and when it takes effect. Going up is at once, with the unused part of what was
// paid as credit; going down, or to a shorter cycle, waits for the end of the term.
func Price(ctx context.Context, tx pgx.Tx, c Contract, in Request, today string) (q Quote, err error) {
	s, err := ReadSettings(ctx, tx)
	if err != nil {
		return q, err
	}
	t := c.Term
	var o Offer
	if in.PlanCode == "" { // cancel
		free, err := freePlan(ctx, tx, s)
		if err != nil {
			return q, err
		}
		if free == nil {
			return q, refuse("NO_FREE_PLAN", "Não há plano gratuito configurado. Fale com a plataforma.")
		}
		o = Offer{PlanName: free.name, Cycle: None, Limits: free.limits, VersionID: free.id}
	} else if o, err = offerOf(ctx, tx, in.PlanCode, in.Cycle, today); err != nil {
		return q, err
	}
	if o.VersionID == t.VersionID && o.Cycle == t.Cycle {
		return q, refuse("SAME", "Este já é o seu plano.")
	}
	q = Quote{PlanCode: o.PlanCode, PlanName: o.PlanName, Cycle: o.Cycle, PriceCents: o.PriceCents, Limits: o.Limits, offer: o}
	up := MonthlyCents(o.Cycle, o.PriceCents) > MonthlyCents(t.Cycle, t.PriceCents) && !(t.Cycle == Annual && o.Cycle == Monthly)
	switch {
	case o.Cycle == None && t.Cycle == None:
		return q, refuse("SAME", "A loja já está em um plano gratuito.")
	case up:
		if !s.PaidContracting {
			return q, refuse("PAID_OFF", "A contratação pelo painel ainda não está liberada. Fale com a plataforma.")
		}
		q.Kind, q.EffectiveOn = "UPGRADE", today
		// The founder's price stands in for the list price, for who may still take it.
		if f, err := founderFor(ctx, tx, c, o, today); err != nil {
			return q, err
		} else if f != nil {
			q.Founder, q.PriceCents, o.PriceCents = f, f.PriceCents, f.PriceCents
		}
		// Only time already paid for is worth a credit: not a trial, not what is owed.
		var state, paidUntil string
		if err := tx.QueryRow(ctx, `SELECT state, to_char(period_end, 'YYYY-MM-DD') FROM subscription WHERE tenant_id = $1::uuid`, c.TenantID).
			Scan(&state, &paidUntil); err != nil {
			return q, err
		}
		if t.Cycle != None && t.EndsOn != nil && *t.EndsOn > today && state != "TESTE" && paidUntil > today {
			whole := int64(date(*t.EndsOn).Sub(date(t.StartsOn)).Hours() / 24)
			left := int64(date(min(*t.EndsOn, paidUntil)).Sub(date(today)).Hours() / 24)
			// A renewed monthly term may be shorter than the month it ends; never credit more than was due for it.
			if whole > 0 {
				q.CreditCents = int(int64(t.PriceCents) * min(left, whole) / whole)
			}
		}
		q.CreditCents = min(q.CreditCents, o.PriceCents)
		q.DueCents = o.PriceCents - q.CreditCents
		next := AddMonths(today, months(o.Cycle))
		q.NextOn = &next
	default:
		q.Kind, q.EffectiveOn = "PLAN", today
		if o.Cycle == None {
			q.Kind = "CANCEL"
		}
		if t.EndsOn != nil {
			q.EffectiveOn = *t.EndsOn
		}
		if o.Cycle != None && !s.PaidContracting {
			return q, refuse("PAID_OFF", "A contratação pelo painel ainda não está liberada. Fale com a plataforma.")
		}
		// Going down asks the shop to fit first. Cancelling is never held back: what is over only stops growing.
		if q.Kind == "PLAN" && in.Used != nil {
			now, err := plans.Of(ctx, tx, c.TenantID)
			if err != nil {
				return q, err
			}
			q.Todo = plans.Excess(now.Limits, q.Limits, *in.Used)
		}
	}
	return q, nil
}

// Ask records the owner's request, already accepted. It takes the place of an earlier one and of what the platform
// programmed: who contracts is heard first.
func Ask(ctx context.Context, tx pgx.Tx, c *Contract, in Request, by Signature, today string) (Quote, error) {
	// Two shops asking for the last founder's seat wait their turn.
	if _, err := tx.Exec(ctx, `SELECT pg_advisory_xact_lock(hashtext('founder_seat'))`); err != nil {
		return Quote{}, err
	}
	q, err := Price(ctx, tx, *c, in, today)
	if err != nil {
		return q, err
	}
	if len(q.Todo) > 0 {
		return q, refuse("NOT_FITTING", (&plans.Downgrade{Todo: q.Todo}).Error())
	}
	list, err := Changes(ctx, tx, c.ID, true)
	if err != nil {
		return q, err
	}
	for _, x := range list {
		// The end of a founder's price stays until another plan takes effect: a request given up must not erase it.
		if x.founderEnd() {
			continue
		}
		if err := decide(ctx, tx, x.ID, "CANCELLED", "Substituído por um pedido de quem contrata."); err != nil {
			return q, err
		}
	}
	status := "SCHEDULED"
	if q.Kind == "UPGRADE" && q.DueCents > 0 {
		status = "AWAITING_PAYMENT"
	}
	var offer *string
	if q.offer.ID != "" {
		offer = &q.offer.ID
	}
	var id string
	var founderMonths, founderList *int
	if q.Founder != nil {
		founderMonths, founderList = &q.Founder.Months, &q.Founder.ListCents
	}
	if err := tx.QueryRow(ctx, `INSERT INTO contract_change (contract_id, tenant_id, origin, kind, plan_version_id, offer_id, cycle, price_cents,
			effective_on, status, accepted_at, created_by, founder_months, founder_list_cents)
		VALUES ($1::uuid, $2::uuid, 'OWNER', $3, $4::uuid, $5::uuid, $6, $7, $8::date, $9, now(), $10::uuid, $11, $12) RETURNING id::text`,
		c.ID, c.TenantID, q.Kind, q.offer.VersionID, offer, q.Cycle, q.PriceCents, q.EffectiveOn, status, by.UserID, founderMonths, founderList).Scan(&id); err != nil {
		return q, err
	}
	if err := sign(ctx, tx, *c, id, by, q); err != nil {
		return q, err
	}
	if err := Event(ctx, tx, *c, by.UserID, "REQUESTED_"+q.Kind, map[string]any{"plan": q.PlanName, "cycle": q.Cycle, "effectiveOn": q.EffectiveOn}); err != nil {
		return q, err
	}
	body := fmt.Sprintf("Recebemos o seu pedido: %s, a partir de %s.", q.PlanName, brDay(q.EffectiveOn))
	if err := Notice(ctx, tx, *c, "REQUEST", id, body); err != nil {
		return q, err
	}
	switch {
	case status == "AWAITING_PAYMENT":
		_, err = tx.Exec(ctx, `INSERT INTO invoice (contract_id, tenant_id, change_id, kind, amount_cents, credit_cents, due_on, months, dedupe)
			VALUES ($1::uuid, $2::uuid, $3::uuid, 'UPGRADE', $4, $5, $6::date, $7, 'change:' || $3)`,
			c.ID, c.TenantID, id, q.DueCents, q.CreditCents, today, months(q.Cycle))
	case q.EffectiveOn <= today:
		err = Process(ctx, tx, c, today)
	}
	return q, err
}
