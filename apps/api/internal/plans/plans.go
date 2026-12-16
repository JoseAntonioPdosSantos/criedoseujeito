// Package plans holds what a plan lets a shop use (decision 0027): limits that
// come from the plan the shop is on, never from the code. Plans are versioned;
// a shop stays on the version it adopted until the platform moves it.
package plans

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"strings"
	"time"
	"unicode/utf8"

	"github.com/jackc/pgx/v5"
)

// Limits is what a plan allows. Zero is not "unlimited": it allows none.
type Limits struct {
	MaxProducts      int `json:"maxProducts"`
	MaxProductPhotos int `json:"maxProductPhotos"`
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
	case s.Name == "" || utf8.RuneCountInString(s.Name) > 60 || strings.ContainsFunc(s.Name, func(r rune) bool { return r < ' ' }):
		return starts, nil, &Problem{"name", "Dê um nome de até 60 letras."}
	case utf8.RuneCountInString(s.Description) > 300 || strings.ContainsRune(s.Description, 0):
		return starts, nil, &Problem{"description", "A descrição tem até 300 letras."}
	case s.PriceCents < 0 || s.PriceCents > 100_000_000:
		return starts, nil, &Problem{"priceCents", "Valor inválido."}
	case s.Limits.MaxProducts < 0 || s.Limits.MaxProducts > maxLimit || s.Limits.MaxProductPhotos < 0 || s.Limits.MaxProductPhotos > maxLimit:
		return starts, nil, &Problem{"limits", fmt.Sprintf("Os limites vão de 0 a %d.", maxLimit)}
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

func (s Spec) endArg(ends *time.Time) any {
	if ends == nil {
		return nil
	}
	return ends.Format(dateLayout)
}

// ErrExists means a plan with that code is already registered.
var ErrExists = errors.New("plans: code in use")

// Create registers a plan with its first version.
func Create(ctx context.Context, tx pgx.Tx, code string, s Spec) error {
	starts, ends, err := s.Check()
	if err != nil {
		return err
	}
	raw, _ := json.Marshal(s.Limits)
	var one int
	err = tx.QueryRow(ctx, `SELECT admin_create_plan($1, $2, $3, $4, $5::jsonb, $6::date, $7::date)`,
		code, s.Name, s.Description, s.PriceCents, raw, starts.Format(dateLayout), s.endArg(ends)).Scan(&one)
	if err != nil && strings.Contains(err.Error(), "23505") {
		return ErrExists
	}
	return err
}

// ErrUnknown means there is no plan with that code.
var ErrUnknown = errors.New("plans: unknown plan")

// NewVersion is how a plan is edited: the next version. Shops already on the
// plan keep the version they have.
func NewVersion(ctx context.Context, tx pgx.Tx, code string, s Spec) (int, error) {
	starts, ends, err := s.Check()
	if err != nil {
		return 0, err
	}
	raw, _ := json.Marshal(s.Limits)
	var v int
	if err := tx.QueryRow(ctx, `SELECT admin_new_plan_version($1, $2, $3, $4, $5::jsonb, $6::date, $7::date)`,
		code, s.Name, s.Description, s.PriceCents, raw, starts.Format(dateLayout), s.endArg(ends)).Scan(&v); err != nil {
		return 0, err
	}
	if v == 0 {
		return 0, ErrUnknown
	}
	return v, nil
}

// SetActive opens or closes a plan to new shops.
func SetActive(ctx context.Context, tx pgx.Tx, code string, active bool) error {
	var found bool
	if err := tx.QueryRow(ctx, `SELECT admin_set_plan_active($1, $2)`, code, active).Scan(&found); err != nil {
		return err
	}
	if !found {
		return ErrUnknown
	}
	return nil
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
	Code   string `json:"code"`
	Active bool   `json:"active"`
	// Open says a new shop may adopt it today: active, started and not ended.
	Open     bool      `json:"open"`
	Latest   Version   `json:"latest"`
	Versions []Version `json:"versions"`
}

// List reads every plan, with how many shops are on each version.
func List(ctx context.Context, q interface {
	Query(context.Context, string, ...any) (pgx.Rows, error)
}) ([]Plan, error) {
	rows, err := q.Query(ctx, `
		SELECT p.code, p.active, v.version, v.name, v.description, v.price_cents, v.limits,
		       to_char(v.starts_on, 'YYYY-MM-DD'), to_char(v.ends_on, 'YYYY-MM-DD'),
		       (SELECT count(*) FROM subscription s WHERE s.plan_version_id = v.id),
		       v.starts_on <= sp_today() AND (v.ends_on IS NULL OR v.ends_on >= sp_today())
		FROM plan p JOIN plan_version v ON v.plan_id = p.id
		ORDER BY p.code, v.version DESC`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	out := []Plan{}
	for rows.Next() {
		var code string
		var active, inWindow bool
		var v Version
		var raw []byte
		if err := rows.Scan(&code, &active, &v.Version, &v.Name, &v.Description, &v.PriceCents, &raw, &v.StartsOn, &v.EndsOn, &v.Customers, &inWindow); err != nil {
			return nil, err
		}
		if err := json.Unmarshal(raw, &v.Limits); err != nil {
			return nil, err
		}
		if n := len(out); n == 0 || out[n-1].Code != code {
			out = append(out, Plan{Code: code, Active: active, Open: active && inWindow, Latest: v})
		}
		p := &out[len(out)-1]
		p.Versions = append(p.Versions, v)
	}
	return out, rows.Err()
}

// Current is the plan a shop is on, with what it uses.
type Current struct {
	Code    string `json:"code"`
	Version int    `json:"version"`
	Name    string `json:"name"`
	Limits  Limits `json:"limits"`
}

// Of reads the plan a shop is on. The tables are global: the tenant is a filter, not a policy.
func Of(ctx context.Context, q interface {
	QueryRow(context.Context, string, ...any) pgx.Row
}, tenantID string) (Current, error) {
	var c Current
	var raw []byte
	err := q.QueryRow(ctx, `
		SELECT p.code, v.version, v.name, v.limits
		FROM subscription s JOIN plan_version v ON v.id = s.plan_version_id JOIN plan p ON p.id = v.plan_id
		WHERE s.tenant_id = $1::uuid`, tenantID).Scan(&c.Code, &c.Version, &c.Name, &raw)
	if err != nil {
		return c, err
	}
	return c, json.Unmarshal(raw, &c.Limits)
}
