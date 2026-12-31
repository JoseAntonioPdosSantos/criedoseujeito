// Package contracts keeps what each shop contracted (decision 0051). The catalogue says what can be bought; the
// contract says what was; the term says what holds now; the subscription says what is charged. Writes need the
// platform role (or the owner of the database with the shop set); whoever calls has checked who is asking.
//
// Days are the platform's calendar days (clock.Today), "2006-01-02"; an end is exclusive.
package contracts

import (
	"context"
	"encoding/json"
	"errors"
	"reflect"
	"strings"
	"time"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/plans"
)

// Cycles of a term. NONE is the free plan: no end and nothing to charge.
const (
	None    = "NONE"
	Monthly = "MONTHLY"
	Annual  = "ANNUAL"
)

// Refusal is a "no" the person can read.
type Refusal struct{ Code, Message string }

func (r *Refusal) Error() string { return r.Message }

func refuse(code, message string) error { return &Refusal{code, message} }

// ErrNone means the shop has no current contract.
var ErrNone = &Refusal{"NO_CONTRACT", "Esta loja não tem um contrato vigente."}

// Settings is the commercial configuration. What charges or restricts is off until turned on.
type Settings struct {
	GraceDays        int    `json:"graceDays"`
	CloseAfterDays   int    `json:"closeAfterDays"`
	NoticeDays       int    `json:"noticeDays"`
	ProtectionMonths int    `json:"protectionMonths"`
	FreePlan         string `json:"freePlan"`
	// PaidContracting lets an owner take a paid plan from the panel.
	PaidContracting bool `json:"paidContracting"`
	// IssueInvoices writes down what each paid term owes.
	IssueInvoices bool `json:"issueInvoices"`
	// RestrictLate applies the free plan's limits after the grace days, and ends the paid plan after CloseAfterDays.
	RestrictLate bool `json:"restrictLate"`
	// DisableExcess turns off, without erasing, the products beyond a smaller plan.
	DisableExcess bool `json:"disableExcess"`
	// ChoosePlanAtSignup takes who opens a shop to choose and accept a plan before the first steps (decision 0054).
	ChoosePlanAtSignup bool `json:"choosePlanAtSignup"`
	// PixKey and PixHolder are where a shop pays by hand and in whose name; without a key no receipt is taken.
	PixKey    string `json:"pixKey"`
	PixHolder string `json:"pixHolder"`
}

// Check says what is wrong with a configuration.
func (s Settings) Check() error {
	if s.GraceDays < 0 || s.GraceDays > 90 || s.CloseAfterDays <= s.GraceDays || s.CloseAfterDays > 365 ||
		s.NoticeDays < 0 || s.NoticeDays > 120 || s.ProtectionMonths < 0 || s.ProtectionMonths > 60 || len(s.FreePlan) > 40 {
		return refuse("INVALID", "Confira os prazos: o encerramento vem depois da tolerância, e os valores têm limites.")
	}
	if len([]rune(s.PixKey)) > 140 || len([]rune(s.PixHolder)) > 100 || s.PixKey != "" && strings.TrimSpace(s.PixHolder) == "" {
		return refuse("INVALID", "Confira o Pix: informe a chave (até 140 letras) e o nome de quem recebe (até 100).")
	}
	return nil
}

type querier interface {
	QueryRow(context.Context, string, ...any) pgx.Row
}

// ReadSettings reads the configuration.
func ReadSettings(ctx context.Context, q querier) (s Settings, err error) {
	var raw []byte
	if err := q.QueryRow(ctx, `SELECT value FROM platform_default WHERE key = 'commercial'`).Scan(&raw); err != nil {
		return s, err
	}
	return s, json.Unmarshal(raw, &s)
}

// Term is a stored validity.
type Term struct {
	ID             string       `json:"id"`
	PlanCode       string       `json:"planCode"`
	PlanName       string       `json:"planName"`
	Version        int          `json:"version"`
	VersionID      string       `json:"-"`
	OfferID        *string      `json:"-"`
	Cycle          string       `json:"cycle"`
	PriceCents     int          `json:"priceCents"`
	Limits         plans.Limits `json:"limits"`
	StartsOn       string       `json:"startsOn"`
	EndsOn         *string      `json:"endsOn,omitempty"`
	ClosedOn       *string      `json:"closedOn,omitempty"`
	ProtectedUntil *string      `json:"protectedUntil,omitempty"`
	AutoRenew      bool         `json:"autoRenew"`
	Reason         string       `json:"reason"`
}

// Contract is the permanent relationship, with what holds now.
type Contract struct {
	ID        string `json:"id"`
	TenantID  string `json:"shopId"`
	Status    string `json:"status"`
	Origin    string `json:"origin"`
	AnchorOn  string `json:"anchorOn"`
	Term      Term   `json:"term"`
	CreatedAt time.Time
}

const termColumns = `t.id::text, p.code, t.plan_name, v.version, t.plan_version_id::text, t.offer_id::text, t.cycle, t.price_cents, t.limits,
	to_char(t.starts_on, 'YYYY-MM-DD'), to_char(t.ends_on, 'YYYY-MM-DD'), to_char(t.closed_on, 'YYYY-MM-DD'),
	to_char(t.protected_until, 'YYYY-MM-DD'), t.auto_renew, t.reason`

const termJoin = `contract_term t JOIN plan_version v ON v.id = t.plan_version_id JOIN plan p ON p.id = v.plan_id`

func scanTerm(row pgx.Row, extra ...any) (t Term, err error) {
	var raw []byte
	dest := append(extra, &t.ID, &t.PlanCode, &t.PlanName, &t.Version, &t.VersionID, &t.OfferID, &t.Cycle, &t.PriceCents, &raw,
		&t.StartsOn, &t.EndsOn, &t.ClosedOn, &t.ProtectedUntil, &t.AutoRenew, &t.Reason)
	if err := row.Scan(dest...); err != nil {
		return t, err
	}
	return t, json.Unmarshal(raw, &t.Limits)
}

// Get reads a shop's current contract; lock holds it until the transaction ends, so two changes wait their turn.
func Get(ctx context.Context, tx pgx.Tx, tenantID string, lock bool) (c Contract, err error) {
	sql := `SELECT id::text, tenant_id::text, status, origin, to_char(anchor_on, 'YYYY-MM-DD'), created_at
		FROM contract WHERE tenant_id = $1::uuid AND status <> 'ENDED'`
	if lock {
		sql += ` FOR UPDATE`
	}
	err = tx.QueryRow(ctx, sql, tenantID).Scan(&c.ID, &c.TenantID, &c.Status, &c.Origin, &c.AnchorOn, &c.CreatedAt)
	if errors.Is(err, pgx.ErrNoRows) {
		return c, ErrNone
	}
	if err != nil {
		return c, err
	}
	c.Term, err = scanTerm(tx.QueryRow(ctx, `SELECT `+termColumns+` FROM `+termJoin+`
		WHERE t.contract_id = $1::uuid AND t.closed_on IS NULL ORDER BY t.starts_on DESC LIMIT 1`, c.ID))
	return c, err
}

// Event adds to the contract's history. actor "" is the system.
func Event(ctx context.Context, tx pgx.Tx, c Contract, actor, action string, detail map[string]any) error {
	if detail == nil {
		detail = map[string]any{}
	}
	raw, err := json.Marshal(detail)
	if err != nil {
		return err
	}
	_, err = tx.Exec(ctx, `INSERT INTO contract_event (contract_id, tenant_id, actor_id, action, detail)
		VALUES ($1::uuid, $2::uuid, nullif($3, '')::uuid, $4, $5::jsonb)`, c.ID, c.TenantID, actor, action, raw)
	return err
}

// Notice tells whoever contracts something, once per key.
func Notice(ctx context.Context, tx pgx.Tx, c Contract, kind, key, body string) error {
	_, err := tx.Exec(ctx, `INSERT INTO contract_notice (contract_id, tenant_id, kind, dedupe, body)
		VALUES ($1::uuid, $2::uuid, $3, $4, $5) ON CONFLICT (dedupe) DO NOTHING`, c.ID, c.TenantID, kind, kind+":"+key, body)
	return err
}

func date(s string) time.Time {
	d, _ := time.Parse(time.DateOnly, s)
	return d
}

// AddMonths keeps the day of the month, or takes the last one the month has.
func AddMonths(day string, months int) string {
	d := date(day)
	out := d.AddDate(0, months, 0)
	if out.Day() != d.Day() {
		out = out.AddDate(0, 0, -out.Day())
	}
	return out.Format(time.DateOnly)
}

// Anniversary is the first anniversary of the anchor after a day. Counting from the anchor keeps a contract of the
// 31st on the 31st after a short month.
func Anniversary(anchor, after string, months int) string {
	for k := months; ; k += months {
		if next := AddMonths(anchor, k); next > after {
			return next
		}
	}
}

func months(cycle string) int {
	if cycle == Annual {
		return 12
	}
	return 1
}

// MonthlyCents is what a price is worth a month.
func MonthlyCents(cycle string, price int) int {
	switch cycle {
	case Annual:
		return (price + 6) / 12
	case Monthly:
		return price
	}
	return 0
}

// terms says what a new term holds.
type terms struct {
	versionID, planName, cycle, reason string
	offerID                            *string
	price                              int
	limits                             plans.Limits
	starts                             string
	ends, protected                    *string
	autoRenew                          bool
}

// put closes what held and records what holds from now, then applies it to the shop.
func put(ctx context.Context, tx pgx.Tx, c *Contract, n terms, actor string) error {
	if _, err := tx.Exec(ctx, `UPDATE contract_term SET closed_on = greatest(starts_on, $2::date)
		WHERE contract_id = $1::uuid AND closed_on IS NULL AND (ends_on IS NULL OR ends_on > $2::date)`, c.ID, n.starts); err != nil {
		return err
	}
	// A term that already ran its course is closed on its own end.
	if _, err := tx.Exec(ctx, `UPDATE contract_term SET closed_on = ends_on WHERE contract_id = $1::uuid AND closed_on IS NULL`, c.ID); err != nil {
		return err
	}
	// The day renewals count from moves with an upgrade or a period paid ahead, and has to stay.
	if _, err := tx.Exec(ctx, `UPDATE contract SET anchor_on = $2::date WHERE id = $1::uuid`, c.ID, c.AnchorOn); err != nil {
		return err
	}
	raw, err := json.Marshal(n.limits)
	if err != nil {
		return err
	}
	var id string
	if err := tx.QueryRow(ctx, `INSERT INTO contract_term (contract_id, tenant_id, plan_version_id, offer_id, plan_name, cycle, price_cents,
			limits, starts_on, ends_on, protected_until, auto_renew, reason)
		VALUES ($1::uuid, $2::uuid, $3::uuid, $4::uuid, $5, $6, $7, $8::jsonb, $9::date, $10::date, $11::date, $12, $13) RETURNING id::text`,
		c.ID, c.TenantID, n.versionID, n.offerID, n.planName, n.cycle, n.price, raw, n.starts, n.ends, n.protected, n.autoRenew, n.reason).Scan(&id); err != nil {
		return err
	}
	if c.Term, err = scanTerm(tx.QueryRow(ctx, `SELECT `+termColumns+` FROM `+termJoin+` WHERE t.id = $1::uuid`, id)); err != nil {
		return err
	}
	if err := Event(ctx, tx, *c, actor, "TERM_"+n.reason, map[string]any{"plan": n.planName, "cycle": n.cycle, "priceCents": n.price, "startsOn": n.starts}); err != nil {
		return err
	}
	return project(ctx, tx, *c, n.starts)
}

// project writes on the subscription what the shop may use and what it is charged: the term, its benefits and, when
// restricted for late payment, the free plan's limits.
func project(ctx context.Context, tx pgx.Tx, c Contract, today string) error {
	var restricted bool
	if err := tx.QueryRow(ctx, `SELECT restricted FROM subscription WHERE tenant_id = $1::uuid`, c.TenantID).Scan(&restricted); err != nil {
		return err
	}
	limits := c.Term.Limits
	var raw []byte
	err := tx.QueryRow(ctx, `SELECT limits FROM contract_benefit WHERE contract_id = $1::uuid AND kind = 'LIMITS' AND revoked_at IS NULL
		AND starts_on <= $2::date AND (ends_on IS NULL OR ends_on > $2::date) ORDER BY created_at DESC LIMIT 1`, c.ID, today).Scan(&raw)
	switch {
	case err == nil:
		if err := json.Unmarshal(raw, &limits); err != nil {
			return err
		}
	case !errors.Is(err, pgx.ErrNoRows):
		return err
	}
	// A blocked receipt holds the shop as late payment does, until its charge is closed.
	var blocked bool
	if err := tx.QueryRow(ctx, `SELECT EXISTS (SELECT 1 FROM payment_receipt r JOIN invoice i ON i.id = r.invoice_id
		WHERE r.contract_id = $1::uuid AND r.status = 'BLOCKED' AND i.status = 'OPEN')`, c.ID).Scan(&blocked); err != nil {
		return err
	}
	if restricted || blocked {
		s, err := ReadSettings(ctx, tx)
		if err != nil {
			return err
		}
		free, err := freePlan(ctx, tx, s)
		if err != nil {
			return err
		}
		if free != nil {
			limits = free.limits
		}
	}
	var version plans.Limits
	if err := tx.QueryRow(ctx, `SELECT limits FROM plan_version WHERE id = $1::uuid`, c.Term.VersionID).Scan(&raw); err != nil {
		return err
	}
	if err := json.Unmarshal(raw, &version); err != nil {
		return err
	}
	var own []byte
	if !reflect.DeepEqual(limits, version) {
		if own, err = json.Marshal(limits); err != nil {
			return err
		}
	}
	_, err = tx.Exec(ctx, `UPDATE subscription SET plan_version_id = $2::uuid, plan = $3, price_cents = $4, cycle = $5, limits = $6::jsonb, updated_at = now()
		WHERE tenant_id = $1::uuid`, c.TenantID, c.Term.VersionID, c.Term.PlanName, c.Term.PriceCents, c.Term.Cycle, own)
	return err
}

// subscribed is what the subscription of a shop says.
type subscribed struct {
	versionID, planName, cycle, state, periodEnd string
	price                                        int
	limits                                       plans.Limits
}

func readSubscription(ctx context.Context, tx pgx.Tx, tenantID string) (s subscribed, err error) {
	var raw []byte
	err = tx.QueryRow(ctx, `SELECT s.plan_version_id::text, v.name, s.cycle, s.state, to_char(s.period_end, 'YYYY-MM-DD'), s.price_cents, v.limits
		FROM subscription s JOIN plan_version v ON v.id = s.plan_version_id WHERE s.tenant_id = $1::uuid`, tenantID).
		Scan(&s.versionID, &s.planName, &s.cycle, &s.state, &s.periodEnd, &s.price, &raw)
	if err != nil {
		return s, err
	}
	if s.price == 0 {
		s.cycle = None
	} else if s.cycle == None {
		s.cycle = Monthly
	}
	return s, json.Unmarshal(raw, &s.limits)
}

// Sync makes the contract say what the subscription says: it opens the contract of a shop that has none, keeping
// exactly its plan and price, and records a new term when the platform changed them by hand. It never records an
// acceptance: those are only what a person did. It can be repeated.
func Sync(ctx context.Context, tx pgx.Tx, tenantID, origin, actor, today string) (Contract, error) {
	sub, err := readSubscription(ctx, tx, tenantID)
	if err != nil {
		return Contract{}, err
	}
	s, err := ReadSettings(ctx, tx)
	if err != nil {
		return Contract{}, err
	}
	c, err := Get(ctx, tx, tenantID, true)
	opening := errors.Is(err, ErrNone)
	if err != nil && !opening {
		return c, err
	}
	if !opening && c.Term.VersionID == sub.versionID && c.Term.PriceCents == sub.price && c.Term.Cycle == sub.cycle {
		return c, nil
	}
	if opening {
		status := "ACTIVE"
		if origin == "PLATFORM" {
			status = "AWAITING" // nobody accepted anything yet; access does not wait for it
		}
		c = Contract{TenantID: tenantID, Status: status, Origin: origin, AnchorOn: today}
		if err := tx.QueryRow(ctx, `INSERT INTO contract (tenant_id, status, origin, anchor_on) VALUES ($1::uuid, $2, $3, $4::date) RETURNING id::text`,
			tenantID, status, origin, today).Scan(&c.ID); err != nil {
			return c, err
		}
	}
	n := terms{versionID: sub.versionID, planName: sub.planName, cycle: sub.cycle, price: sub.price, limits: sub.limits, starts: today, autoRenew: true,
		reason: "CHANGED_BY_PLATFORM"}
	if opening {
		n.reason = "CONTRACTED"
		if origin == "MIGRATION" {
			n.reason = "MIGRATED"
		}
	}
	if n.cycle != None {
		end := Anniversary(c.AnchorOn, today, months(n.cycle))
		// A period already paid or agreed ahead is the one the term ends with.
		if opening && sub.periodEnd > today {
			end, c.AnchorOn = sub.periodEnd, sub.periodEnd
		}
		n.ends = &end
		n.protected = protection(n.cycle, today, end, s)
	}
	return c, put(ctx, tx, &c, n, actor)
}

// protection is until when the price of a new term cannot be raised without acceptance.
func protection(cycle, starts, ends string, s Settings) *string {
	switch cycle {
	case Annual:
		return &ends
	case Monthly:
		until := AddMonths(starts, s.ProtectionMonths)
		return &until
	}
	return nil
}
