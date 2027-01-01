// Package plans holds what a plan lets a shop use (decision 0027): limits that
// come from the plan the shop is on, never from the code. Plans are versioned;
// a shop stays on the version it adopted until the platform moves it.
package plans

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"slices"
	"strings"
	"time"
	"unicode/utf8"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/clock"
	"github.com/jackc/pgx/v5/pgconn"
)

// Limits is what a plan allows. Zero is not "unlimited": it allows none.
type Limits struct {
	MaxProducts      int `json:"maxProducts"`
	MaxProductPhotos int `json:"maxProductPhotos"`
	// The ones below came with decision 0050. A version that does not say one does not restrict it.
	MaxCategories    *int      `json:"maxCategories,omitempty"`
	MaxMonthlyOrders *int      `json:"maxMonthlyOrders,omitempty"`
	MaxUsers         *int      `json:"maxUsers,omitempty"`
	MaxWhatsApp      *int      `json:"maxWhatsApp,omitempty"`
	Features         *Features `json:"features,omitempty"`
	// MaxReportDays is the longest period one cost report covers (decision 0065). Every past day stays reachable.
	MaxReportDays *int `json:"maxReportDays,omitempty"`
}

// Features is what a plan includes beyond the counts. What every plan has is not listed.
type Features struct {
	Branding    string `json:"branding,omitempty"` // BASIC or FULL
	Reports     string `json:"reports,omitempty"`  // BASIC, FULL or ADVANCED
	Support     string `json:"support,omitempty"`  // AUTO, STANDARD or PRIORITY
	CostControl bool   `json:"costControl"`
	Sheets      bool   `json:"sheets"`
	Supplies    bool   `json:"supplies"`
	Permissions bool   `json:"permissions"`
	Export      bool   `json:"export"`
	Automations bool   `json:"automations"`
	// Simulation is price simulation and targets (decision 0065). A version that does not say it keeps it, as
	// versions from before had it together with cost control.
	Simulation *bool `json:"simulation,omitempty"`
	// Integrations is the access by assistants (decision 0066). As any function a version does not name, it is
	// not restricted by it.
	Integrations *bool `json:"integrations,omitempty"`
	// Growth is opportunities and campaigns (decision 0070); not named does not restrict.
	Growth *bool `json:"growth,omitempty"`
	// Intelligence is the reports of aggregated demand (decision 0074); not named does not restrict.
	Intelligence *bool `json:"intelligence,omitempty"`
}

func (f *Features) valid() bool {
	// The levels name things that do not exist yet: a version may leave them unsaid.
	return f == nil || slices.Contains([]string{"", "BASIC", "FULL"}, f.Branding) &&
		slices.Contains([]string{"", "BASIC", "FULL", "ADVANCED"}, f.Reports) &&
		slices.Contains([]string{"", "AUTO", "STANDARD", "PRIORITY"}, f.Support)
}

const maxLimit = 100_000

// Spec is what the platform writes when it creates a plan or a new version of it.
type Spec struct {
	Name        string  `json:"name"`
	Description string  `json:"description"`
	PriceCents  int     `json:"priceCents"`
	Limits      Limits  `json:"limits"`
	StartsOn    string  `json:"startsOn"`         // YYYY-MM-DD, when the plan opens for new shops
	EndsOn      *string `json:"endsOn,omitempty"` // YYYY-MM-DD, last day it can be adopted; none keeps it open
}

const dateLayout = "2006-01-02"

// Problem is a refusal the platform can read.
type Problem struct{ Field, Message string }

func (p *Problem) Error() string { return p.Field + ": " + p.Message }

// Check validates a spec and tells its dates.
func (s *Spec) Check() (starts time.Time, ends *time.Time, err error) {
	s.Name, s.Description = strings.TrimSpace(s.Name), strings.TrimSpace(s.Description)
	switch {
	case s.Name == "" || utf8.RuneCountInString(s.Name) > 40 || strings.ContainsFunc(s.Name, func(r rune) bool { return r < ' ' }):
		return starts, nil, &Problem{"name", "Dê um nome de até 40 letras."}
	case utf8.RuneCountInString(s.Description) > 300 || strings.ContainsRune(s.Description, 0):
		return starts, nil, &Problem{"description", "A descrição tem até 300 letras."}
	case s.PriceCents < 0 || s.PriceCents > 100_000_000:
		return starts, nil, &Problem{"priceCents", "Valor inválido."}
	case s.Limits.MaxProducts < 0 || s.Limits.MaxProducts > maxLimit || s.Limits.MaxProductPhotos < 0 || s.Limits.MaxProductPhotos > maxLimit:
		return starts, nil, &Problem{"limits", fmt.Sprintf("Os limites vão de 0 a %d.", maxLimit)}
	case s.Limits.MaxReportDays != nil && (*s.Limits.MaxReportDays < 1 || *s.Limits.MaxReportDays > 366):
		return starts, nil, &Problem{"limits", "O período do relatório vai de 1 a 366 dias; vazio é sem limite."}
	case slices.ContainsFunc([]*int{s.Limits.MaxCategories, s.Limits.MaxMonthlyOrders, s.Limits.MaxUsers, s.Limits.MaxWhatsApp},
		func(n *int) bool { return n != nil && (*n < 0 || *n > maxLimit) }):
		return starts, nil, &Problem{"limits", fmt.Sprintf("Os limites vão de 0 a %d.", maxLimit)}
	case !s.Limits.Features.valid():
		return starts, nil, &Problem{"features", "Escolha a identidade visual, os relatórios e o suporte."}
	}
	if starts, err = time.Parse(dateLayout, s.StartsOn); err != nil {
		return starts, nil, &Problem{"startsOn", "Informe a data de início."}
	}
	if s.EndsOn != nil && *s.EndsOn != "" {
		e, perr := time.Parse(dateLayout, *s.EndsOn)
		if perr != nil {
			return starts, nil, &Problem{"endsOn", "Data de fim inválida."}
		}
		if e.Before(starts) {
			return starts, nil, &Problem{"endsOn", "O fim não pode ser antes do início."}
		}
		ends = &e
	}
	return starts, ends, nil
}

func endArg(ends *time.Time) any {
	if ends == nil {
		return nil
	}
	return ends.Format(dateLayout)
}

// ErrExists means a plan with that code is already registered.
var ErrExists = errors.New("plans: code in use")

// ErrUnknown means there is no plan with that code.
var ErrUnknown = errors.New("plans: unknown plan")

// ErrDefault refuses closing the plan of new shops: the platform is never left without an open plan (decision 0050).
var ErrDefault = errors.New("plans: the plan of new shops stays open")

// ErrClosed means the plan does not take new shops now: it is closed or outside its dates.
var ErrClosed = errors.New("plans: closed to new shops")

// Executor is what the writes need: a transaction.
type Executor interface {
	Exec(context.Context, string, ...any) (pgconn.CommandTag, error)
	QueryRow(context.Context, string, ...any) pgx.Row
}

func insertVersion(ctx context.Context, tx Executor, planID string, version int, s Spec, starts time.Time, ends *time.Time) error {
	raw, _ := json.Marshal(s.Limits)
	_, err := tx.Exec(ctx, `INSERT INTO plan_version (plan_id, version, name, description, price_cents, limits, starts_on, ends_on)
		VALUES ($1::uuid, $2, $3, $4, $5, $6::jsonb, $7::date, $8::date)`,
		planID, version, s.Name, s.Description, s.PriceCents, raw, starts.Format(dateLayout), endArg(ends))
	return err
}

// offerMonthly puts a price on sale for the month, from the day the version opens and never before the offer it
// replaces.
func offerMonthly(ctx context.Context, tx Executor, planID string, price int, starts time.Time) error {
	if price == 0 {
		return nil
	}
	var day string
	if err := tx.QueryRow(ctx, `SELECT to_char(greatest($2::date, coalesce(max(starts_on), $2::date)), 'YYYY-MM-DD') FROM plan_offer
		WHERE plan_id = $1::uuid AND cycle = 'MONTHLY' AND off_sale_at IS NULL`, planID, starts.Format(dateLayout)).Scan(&day); err != nil {
		return err
	}
	from, err := time.Parse(dateLayout, day)
	if err != nil {
		return err
	}
	return PutOffer(ctx, tx, planID, "MONTHLY", price, from)
}

// PutOffer puts a price on sale from a day; one already set for that day goes off sale.
func PutOffer(ctx context.Context, tx Executor, planID, cycle string, price int, from time.Time) error {
	if _, err := tx.Exec(ctx, `UPDATE plan_offer SET off_sale_at = now() WHERE plan_id = $1::uuid AND cycle = $2 AND starts_on = $3::date
		AND off_sale_at IS NULL`, planID, cycle, from.Format(dateLayout)); err != nil {
		return err
	}
	_, err := tx.Exec(ctx, `INSERT INTO plan_offer (plan_id, cycle, price_cents, starts_on) VALUES ($1::uuid, $2, $3, $4::date)`,
		planID, cycle, price, from.Format(dateLayout))
	return err
}

// Create registers a plan with its first version.
func Create(ctx context.Context, tx Executor, code string, s Spec) error {
	starts, ends, err := s.Check()
	if err != nil {
		return err
	}
	var id string
	if err := tx.QueryRow(ctx, `INSERT INTO plan (code) VALUES ($1) RETURNING id`, code).Scan(&id); err != nil {
		var pg *pgconn.PgError
		if errors.As(err, &pg) && pg.Code == "23505" {
			return ErrExists
		}
		return err
	}
	if err := insertVersion(ctx, tx, id, 1, s, starts, ends); err != nil {
		return err
	}
	return offerMonthly(ctx, tx, id, s.PriceCents, starts)
}

// isDefault says whether new shops get this plan, holding the choice still until the transaction ends.
func isDefault(ctx context.Context, tx Executor, code string) (bool, error) {
	var chosen string
	err := tx.QueryRow(ctx, `SELECT coalesce(value->>'defaultPlan', '') FROM platform_default WHERE key = 'shop' FOR UPDATE`).Scan(&chosen)
	return chosen == code, err
}

// NewVersion is how a plan is edited: the next version. Shops already on the
// plan keep the version they have.
func NewVersion(ctx context.Context, tx Executor, code string, s Spec) (int, error) {
	starts, ends, err := s.Check()
	if err != nil {
		return 0, err
	}
	var id string
	var last int
	err = tx.QueryRow(ctx, `SELECT p.id, coalesce(max(v.version), 0) FROM plan p LEFT JOIN plan_version v ON v.plan_id = p.id
		WHERE p.code = $1 GROUP BY p.id`, code).Scan(&id, &last)
	if errors.Is(err, pgx.ErrNoRows) {
		return 0, ErrUnknown
	}
	if err != nil {
		return 0, err
	}
	if _, err := tx.Exec(ctx, `SELECT 1 FROM plan WHERE id = $1::uuid FOR UPDATE`, id); err != nil {
		return 0, err
	}
	// The plan of new shops has to be open today and stay so.
	chosen, err := isDefault(ctx, tx, code)
	if err != nil {
		return 0, err
	}
	if chosen && s.StartsOn > clock.Today() {
		return 0, &Problem{"startsOn", "Este é o plano das lojas novas: ele não pode começar no futuro."}
	}
	if chosen && ends != nil {
		return 0, &Problem{"endsOn", "Este é o plano das lojas novas: ele não pode ter data de fim. Escolha outro para as lojas novas antes."}
	}
	// The unique (plan, version) makes two edits at once fail instead of both taking one number.
	// The price goes to the offer only when the plan's price itself was changed: an offer set apart stays.
	var previous int
	if err := tx.QueryRow(ctx, `SELECT price_cents FROM plan_version WHERE plan_id = $1::uuid AND version = $2`, id, last).Scan(&previous); err != nil {
		return 0, err
	}
	if err := insertVersion(ctx, tx, id, last+1, s, starts, ends); err != nil {
		return 0, err
	}
	if previous == s.PriceCents {
		return last + 1, nil
	}
	return last + 1, offerMonthly(ctx, tx, id, s.PriceCents, starts)
}

// SetActive opens or closes a plan to new shops.
func SetActive(ctx context.Context, tx Executor, code string, active bool) error {
	if !active {
		chosen, err := isDefault(ctx, tx, code)
		if err != nil {
			return err
		}
		if chosen {
			return ErrDefault
		}
	}
	tag, err := tx.Exec(ctx, `UPDATE plan SET active = $2 WHERE code = $1`, code, active)
	if err != nil {
		return err
	}
	if tag.RowsAffected() == 0 {
		return ErrUnknown
	}
	return nil
}

// OpenOn says whether a plan takes new shops on a day (YYYY-MM-DD): it is active
// and the version in force has started and not ended. Ending only closes the plan
// to new shops; whoever is on it stays.
func OpenOn(active bool, latest Version, today string) bool {
	return active && latest.StartsOn <= today && (latest.EndsOn == nil || *latest.EndsOn >= today)
}

// Subscription is what the platform sets on a shop's subscription.
type Subscription struct {
	PlanCode     string
	MoveToLatest bool
	PriceCents   int
	State        string
	PeriodEnd    string
	GraceDays    int
	Cycle        string // "" keeps what the shop has
}

// ErrNoShop means the shop has no subscription.
var ErrNoShop = errors.New("plans: shop not found")

// Assign sets a shop's plan and subscription. Entering a different plan needs it
// open; a shop already on a plan may stay on it even when closed. Within its own
// plan a shop keeps its version unless the platform asks for the latest.
func Assign(ctx context.Context, tx Executor, tenantID string, in Subscription, used Usage) error {
	var curPlan string
	err := tx.QueryRow(ctx, `SELECT v.plan_id FROM subscription s JOIN plan_version v ON v.id = s.plan_version_id
		WHERE s.tenant_id = $1::uuid`, tenantID).Scan(&curPlan)
	if errors.Is(err, pgx.ErrNoRows) {
		return ErrNoShop
	}
	if err != nil {
		return err
	}
	var planID, latestID string
	var active bool
	var latest Version
	err = tx.QueryRow(ctx, `SELECT p.id, p.active AND NOT p.draft AND p.archived_at IS NULL, v.id, v.starts_on::text, v.ends_on::text
		FROM plan p JOIN plan_version v ON v.plan_id = p.id WHERE p.code = $1 ORDER BY v.version DESC LIMIT 1`, in.PlanCode).
		Scan(&planID, &active, &latestID, &latest.StartsOn, &latest.EndsOn)
	if errors.Is(err, pgx.ErrNoRows) {
		return ErrUnknown
	}
	if err != nil {
		return err
	}
	target := latestID
	if curPlan == planID {
		if !in.MoveToLatest {
			if err := tx.QueryRow(ctx, `SELECT plan_version_id FROM subscription WHERE tenant_id = $1::uuid`, tenantID).Scan(&target); err != nil {
				return err
			}
		}
	} else {
		if !OpenOn(active, latest, clock.Today()) {
			return ErrClosed
		}
	}
	// A smaller plan is taken only by a shop that already fits it.
	var fromRaw, toRaw []byte
	if err := tx.QueryRow(ctx, `SELECT o.limits, n.limits FROM subscription s JOIN plan_version o ON o.id = s.plan_version_id, plan_version n
		WHERE s.tenant_id = $1::uuid AND n.id = $2::uuid AND n.id <> o.id`, tenantID, target).Scan(&fromRaw, &toRaw); err == nil {
		var from, to Limits
		if err := errors.Join(json.Unmarshal(fromRaw, &from), json.Unmarshal(toRaw, &to)); err != nil {
			return err
		}
		if todo := Excess(from, to, used); len(todo) > 0 {
			return &Downgrade{todo}
		}
	} else if !errors.Is(err, pgx.ErrNoRows) {
		return err
	}
	tag, err := tx.Exec(ctx, `UPDATE subscription s SET plan_version_id = v.id, plan = v.name, price_cents = $3, state = $4,
		period_end = $5::date, grace_days = $6, cycle = coalesce(nullif($7, ''), s.cycle), updated_at = now() FROM plan_version v
		WHERE v.id = $2::uuid AND s.tenant_id = $1::uuid`, tenantID, target, in.PriceCents, in.State, in.PeriodEnd, in.GraceDays, in.Cycle)
	if err != nil {
		return err
	}
	if tag.RowsAffected() == 0 {
		return ErrNoShop
	}
	return nil
}

// DefaultVersion is the plan version a new shop gets: the latest of the plan the
// platform's default names, which must be open today.
func DefaultVersion(ctx context.Context, q interface {
	QueryRow(context.Context, string, ...any) pgx.Row
}) (string, error) {
	var code string
	if err := q.QueryRow(ctx, `SELECT coalesce(value->>'defaultPlan', '') FROM platform_default WHERE key = 'shop'`).Scan(&code); err != nil {
		return "", err
	}
	var id string
	var active bool
	var starts string
	var ends *string
	err := q.QueryRow(ctx, `SELECT v.id, p.active AND NOT p.draft AND p.archived_at IS NULL, v.starts_on::text, v.ends_on::text FROM plan p JOIN plan_version v ON v.plan_id = p.id
		WHERE p.code = $1 ORDER BY v.version DESC LIMIT 1`, code).Scan(&id, &active, &starts, &ends)
	if errors.Is(err, pgx.ErrNoRows) {
		return "", fmt.Errorf("%w: plano padrão %q", ErrUnknown, code)
	}
	if err != nil {
		return "", err
	}
	if !OpenOn(active, Version{StartsOn: starts, EndsOn: ends}, clock.Today()) {
		return "", fmt.Errorf("%w: plano padrão %q", ErrClosed, code)
	}
	return id, nil
}

// DefaultCode is the plan the platform gives to new shops.
func DefaultCode(ctx context.Context, q interface {
	QueryRow(context.Context, string, ...any) pgx.Row
}) (code string, err error) {
	err = q.QueryRow(ctx, `SELECT coalesce(value->>'defaultPlan', '') FROM platform_default WHERE key = 'shop'`).Scan(&code)
	return code, err
}

// SetDefault chooses the plan of new shops; it has to be open to them.
func SetDefault(ctx context.Context, tx Executor, code string) error {
	var active bool
	var v Version
	err := tx.QueryRow(ctx, `SELECT p.active AND NOT p.draft AND p.archived_at IS NULL, v.starts_on::text, v.ends_on::text FROM plan p JOIN plan_version v ON v.plan_id = p.id
		WHERE p.code = $1 ORDER BY v.version DESC LIMIT 1`, code).Scan(&active, &v.StartsOn, &v.EndsOn)
	if errors.Is(err, pgx.ErrNoRows) {
		return ErrUnknown
	}
	if err != nil {
		return err
	}
	// A plan with an end date would one day leave new shops with none.
	if !OpenOn(active, v, clock.Today()) || v.EndsOn != nil {
		return ErrClosed
	}
	_, err = tx.Exec(ctx, `UPDATE platform_default SET value = value || jsonb_build_object('defaultPlan', $1::text),
		version = version + 1, updated_at = now() WHERE key = 'shop'`, code)
	return err
}

// Version is one stored version of a plan.
type Version struct {
	Version     int     `json:"version"`
	Name        string  `json:"name"`
	Description string  `json:"description"`
	PriceCents  int     `json:"priceCents"`
	Limits      Limits  `json:"limits"`
	StartsOn    string  `json:"startsOn"`
	EndsOn      *string `json:"endsOn,omitempty"`
	Customers   int     `json:"customers"` // shops on this version
}

// Plan is a plan with its versions, newest first.
type Plan struct {
	Code     string `json:"code"`
	Active   bool   `json:"active"`
	Draft    bool   `json:"draft"`
	Archived bool   `json:"archived"`
	// State is PREPARING, SCHEDULED, SELLING, OFF_SALE or ARCHIVED.
	State string `json:"state"`
	// Position orders the plans a shop compares; Recommended marks the one suggested, at most one.
	Position    int    `json:"position"`
	Recommended bool   `json:"recommended"`
	Substitute  string `json:"substitute,omitempty"`
	// Open says a new shop may adopt it today: active, started and not ended.
	Open     bool      `json:"open"`
	Latest   Version   `json:"latest"`
	Versions []Version `json:"versions"`
}

// List reads every plan, with how many shops are on each version.
func List(ctx context.Context, q interface {
	Query(context.Context, string, ...any) (pgx.Rows, error)
	QueryRow(context.Context, string, ...any) pgx.Row
}) ([]Plan, error) {
	today := clock.Today()
	rows, err := q.Query(ctx, `
		SELECT p.code, p.active, p.draft, p.archived_at IS NOT NULL, coalesce((SELECT code FROM plan x WHERE x.id = p.substitute_id), ''), p.position, p.recommended, v.version, v.name, v.description, v.price_cents, v.limits,
		       to_char(v.starts_on, 'YYYY-MM-DD'), to_char(v.ends_on, 'YYYY-MM-DD'),
		       (SELECT count(*) FROM subscription s WHERE s.plan_version_id = v.id)
		FROM plan p JOIN plan_version v ON v.plan_id = p.id
		ORDER BY p.position, p.code, v.version DESC`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	out := []Plan{}
	for rows.Next() {
		var code string
		var active, draft, archived bool
		var substitute string
		var position int
		var recommended bool
		var v Version
		var raw []byte
		if err := rows.Scan(&code, &active, &draft, &archived, &substitute, &position, &recommended, &v.Version, &v.Name, &v.Description, &v.PriceCents, &raw, &v.StartsOn, &v.EndsOn, &v.Customers); err != nil {
			return nil, err
		}
		if err := json.Unmarshal(raw, &v.Limits); err != nil {
			return nil, err
		}
		if n := len(out); n == 0 || out[n-1].Code != code {
			p := Plan{Code: code, Active: active, Draft: draft, Archived: archived, Substitute: substitute, Position: position, Recommended: recommended,
				Open: OpenOn(active && !draft && !archived, v, today), Latest: v, State: "OFF_SALE"}
			switch {
			case archived:
				p.State = "ARCHIVED"
			case draft:
				p.State = "PREPARING"
			case p.Open:
				p.State = "SELLING"
			case active && v.StartsOn > today:
				p.State = "SCHEDULED"
			}
			out = append(out, p)
		}
		p := &out[len(out)-1]
		p.Versions = append(p.Versions, v)
	}
	return out, rows.Err()
}

// Current is the plan a shop is on. PriceCents is what the shop is charged.
type Current struct {
	Code       string `json:"code"`
	Version    int    `json:"version"`
	Name       string `json:"name"`
	PriceCents int    `json:"priceCents"`
	Limits     Limits `json:"limits"`
}

// Full says that there is no room for one more under a limit; a plan without the limit always has room.
func Full(limit *int, have int) bool { return limit != nil && have >= *limit }

// Includes says whether the plan has a feature; a version that lists none restricts none.
func (c Current) Includes(has func(Features) bool) bool {
	return c.Limits.Features == nil || has(*c.Limits.Features)
}

// Of reads the plan a shop is on. The tables are global: the tenant is a filter, not a policy.
func Of(ctx context.Context, q interface {
	QueryRow(context.Context, string, ...any) pgx.Row
}, tenantID string) (Current, error) {
	var c Current
	var raw []byte
	err := q.QueryRow(ctx, `
		SELECT p.code, v.version, v.name, s.price_cents, coalesce(s.limits, v.limits)
		FROM subscription s JOIN plan_version v ON v.id = s.plan_version_id JOIN plan p ON p.id = v.plan_id
		WHERE s.tenant_id = $1::uuid`, tenantID).Scan(&c.Code, &c.Version, &c.Name, &c.PriceCents, &raw)
	if err != nil {
		return c, err
	}
	return c, json.Unmarshal(raw, &c.Limits)
}

// SetPresentation places a plan among the others and says whether it is the recommended one; there is at most one.
// It changes no version: it is how the plans are shown, never what anyone contracted.
func SetPresentation(ctx context.Context, tx Executor, code string, position int, recommended bool) error {
	if position < 0 || position > 1000 {
		return &Problem{"position", "A ordem vai de 0 a 1000."}
	}
	if recommended {
		if _, err := tx.Exec(ctx, `UPDATE plan SET recommended = false WHERE recommended AND code <> $1`, code); err != nil {
			return err
		}
	}
	tag, err := tx.Exec(ctx, `UPDATE plan SET position = $2, recommended = $3 WHERE code = $1`, code, position, recommended)
	if err == nil && tag.RowsAffected() == 0 {
		err = ErrUnknown
	}
	return err
}
