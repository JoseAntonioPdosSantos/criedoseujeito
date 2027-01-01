package costconfig

import (
	"context"
	"encoding/json"
	"errors"
	"time"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/costing"
)

// ClosingView is a closing with what the system says about its period. The real CMV comes from the three numbers
// the shop typed; the theoretical one from the cost each order kept when it was confirmed. Both are read live, so a
// confirmed order cancelled later changes the theoretical side, and the closing says so by its coverage.
type ClosingView struct {
	ID             string             `json:"id"`
	From           string             `json:"from"`
	To             string             `json:"to"`
	OpeningCents   int64              `json:"openingCents"`
	PurchasesCents int64              `json:"purchasesCents"`
	ClosingCents   int64              `json:"closingCents"`
	Note           string             `json:"note"`
	Revision       int                `json:"revision"`
	UpdatedAt      time.Time          `json:"updatedAt,omitzero"`
	Period         costing.Period     `json:"period"`
	Result         costing.Comparison `json:"result"`
	TargetCMVBps   *int               `json:"targetCmvBps"`
	AboveTarget    bool               `json:"aboveTarget"`
}

// PeriodOf sums the confirmed orders whose day is in [from, to], with the same reading as the overview.
func PeriodOf(ctx context.Context, tx pgx.Tx, from, to string) (p costing.Period, err error) {
	sales, truncated, err := Sales(ctx, tx, from, to, to)
	if err != nil {
		return p, err
	}
	for _, s := range sales {
		p.Confirmed++
		if s.ValueKnown {
			p.RevenueCents += s.ProductsCents
		}
		switch {
		case s.Costed():
			p.Complete++
			p.CompleteCents += s.ProductsCents
			p.CompleteMicro += s.CostMicro
		case s.State == "":
			p.WithoutRecord++
		}
	}
	if truncated { // a closing of part of the orders is never compared
		p.Confirmed++
	}
	return p, nil
}

func view(ctx context.Context, tx pgx.Tx, in costing.ClosingInput, id string, updated time.Time, policy costing.Policy) (ClosingView, error) {
	real, err := costing.RealCost(in.OpeningCents, in.PurchasesCents, in.ClosingCents)
	if err != nil {
		return ClosingView{}, err
	}
	p, err := PeriodOf(ctx, tx, in.From, in.To)
	if err != nil {
		return ClosingView{}, err
	}
	v := ClosingView{ID: id, From: in.From, To: in.To, OpeningCents: in.OpeningCents, PurchasesCents: in.PurchasesCents,
		ClosingCents: in.ClosingCents, Note: in.Note, Revision: in.Revision, UpdatedAt: updated, Period: p,
		Result: costing.Compare(real, p), TargetCMVBps: policy.TargetCMVBps}
	v.AboveTarget = policy.TargetCMVBps != nil && v.Result.RealBps != nil && *v.Result.RealBps > int64(*policy.TargetCMVBps)
	return v, nil
}

// Preview works out what typed values would give, writing nothing.
func PreviewClosing(ctx context.Context, tx pgx.Tx, in costing.ClosingInput, today time.Time) (ClosingView, error) {
	in, err := in.Validate(today)
	if err != nil {
		return ClosingView{}, err
	}
	policy, err := costing.GetPolicy(ctx, tx)
	if err != nil {
		return ClosingView{}, err
	}
	return view(ctx, tx, in, "", time.Time{}, policy)
}

func overlap(ctx context.Context, tx pgx.Tx, in costing.ClosingInput, id string) error {
	var from, to string
	err := tx.QueryRow(ctx, `
		SELECT period_from::text, period_to::text FROM cost_closing
		WHERE period_from <= $2::date AND period_to >= $1::date AND ($3 = '' OR id::text <> $3) LIMIT 1`, in.From, in.To, id).Scan(&from, &to)
	if errors.Is(err, pgx.ErrNoRows) {
		return nil
	}
	if err != nil {
		return err
	}
	return &costing.FieldError{Field: "from", Message: "Este período se sobrepõe ao fechamento de " + br(from) + " a " + br(to)}
}

func br(iso string) string { return iso[8:10] + "/" + iso[5:7] + "/" + iso[0:4] }

// SaveClosing creates a closing (id empty, revision 0) or changes one (the revision that was read).
func SaveClosing(ctx context.Context, tx pgx.Tx, actor, id string, in costing.ClosingInput, today time.Time) (ClosingView, error) {
	in, err := in.Validate(today)
	if err != nil {
		return ClosingView{}, err
	}
	policy, err := costing.GetPolicy(ctx, tx)
	if err != nil {
		return ClosingView{}, err
	}
	// One closing of the shop at a time, so that two overlapping periods cannot both be written.
	if _, err := tx.Exec(ctx, `SELECT pg_advisory_xact_lock(hashtextextended('cost-closing:' || current_setting('app.tenant_id', true), 0))`); err != nil {
		return ClosingView{}, err
	}
	if id == "" {
		if in.Revision != 0 {
			return ClosingView{}, costing.ErrClosingChanged
		}
		if err := overlap(ctx, tx, in, ""); err != nil {
			return ClosingView{}, err
		}
		err = tx.QueryRow(ctx, `
			INSERT INTO cost_closing (tenant_id, period_from, period_to, opening_cents, purchases_cents, closing_cents, note, created_by, updated_by)
			VALUES (nullif(current_setting('app.tenant_id', true), '')::uuid, $1::date, $2::date, $3, $4, $5, $6, nullif($7, '')::uuid, nullif($7, '')::uuid)
			RETURNING id::text`, in.From, in.To, in.OpeningCents, in.PurchasesCents, in.ClosingCents, in.Note, actor).Scan(&id)
		in.Revision = 1
	} else {
		var rev int
		err = tx.QueryRow(ctx, `SELECT revision FROM cost_closing WHERE id::text = $1 FOR UPDATE`, id).Scan(&rev)
		if errors.Is(err, pgx.ErrNoRows) {
			return ClosingView{}, costing.ErrNotFound
		}
		if err != nil {
			return ClosingView{}, err
		}
		if in.Revision != rev {
			return ClosingView{}, costing.ErrClosingChanged
		}
		if err := overlap(ctx, tx, in, id); err != nil {
			return ClosingView{}, err
		}
		in.Revision = rev + 1
		_, err = tx.Exec(ctx, `
			UPDATE cost_closing SET period_from = $2::date, period_to = $3::date, opening_cents = $4, purchases_cents = $5,
			  closing_cents = $6, note = $7, revision = $8, updated_at = now(), updated_by = nullif($9, '')::uuid
			WHERE id::text = $1`, id, in.From, in.To, in.OpeningCents, in.PurchasesCents, in.ClosingCents, in.Note, in.Revision, actor)
	}
	if err != nil {
		return ClosingView{}, err
	}
	snap, _ := json.Marshal(in)
	if _, err = tx.Exec(ctx, `
		INSERT INTO cost_closing_history (tenant_id, closing_id, revision, snapshot, changed_by, reason)
		VALUES (nullif(current_setting('app.tenant_id', true), '')::uuid, $1::uuid, $2, $3, nullif($4, '')::uuid, $5)`, id, in.Revision, snap, actor, in.Reason); err != nil {
		return ClosingView{}, err
	}
	return view(ctx, tx, in, id, time.Now(), policy)
}

// ListClosings are the shop's closings, the latest period first.
func ListClosings(ctx context.Context, tx pgx.Tx) ([]ClosingView, error) {
	policy, err := costing.GetPolicy(ctx, tx)
	if err != nil {
		return nil, err
	}
	rows, err := tx.Query(ctx, `
		SELECT id::text, period_from::text, period_to::text, opening_cents, purchases_cents, closing_cents, note, revision, updated_at
		FROM cost_closing ORDER BY period_from DESC LIMIT 60`)
	if err != nil {
		return nil, err
	}
	type rec struct {
		in  costing.ClosingInput
		id  string
		upd time.Time
	}
	var recs []rec
	for rows.Next() {
		var r rec
		if err := rows.Scan(&r.id, &r.in.From, &r.in.To, &r.in.OpeningCents, &r.in.PurchasesCents, &r.in.ClosingCents, &r.in.Note, &r.in.Revision, &r.upd); err != nil {
			rows.Close()
			return nil, err
		}
		recs = append(recs, r)
	}
	rows.Close()
	if err := rows.Err(); err != nil {
		return nil, err
	}
	out := make([]ClosingView, 0, len(recs))
	for _, r := range recs {
		v, err := view(ctx, tx, r.in, r.id, r.upd, policy)
		if err != nil {
			return nil, err
		}
		out = append(out, v)
	}
	return out, nil
}

// Suggestion is the closing stock of the closing that ends the day before from, offered as the opening of the next:
// the shop confirms it or types another. Nothing says it is the real stock.
type CarrySuggestion struct {
	OpeningCents *int64 `json:"openingCents"`
	FromPeriod   string `json:"fromPeriod,omitempty"`
}

// Carry looks for the closing of the period right before.
func Carry(ctx context.Context, tx pgx.Tx, from string) (out CarrySuggestion, err error) {
	var cents int64
	var a, b string
	err = tx.QueryRow(ctx, `SELECT closing_cents, period_from::text, period_to::text FROM cost_closing WHERE period_to = $1::date - 1`, from).Scan(&cents, &a, &b)
	if errors.Is(err, pgx.ErrNoRows) {
		return out, nil
	}
	if err != nil {
		return out, err
	}
	out.OpeningCents, out.FromPeriod = &cents, br(a)+" a "+br(b)
	return out, nil
}

// ClosingVersion is one saved version of a closing.
type ClosingVersion struct {
	Revision  int             `json:"revision"`
	Values    json.RawMessage `json:"values"`
	Reason    string          `json:"reason"`
	ChangedAt time.Time       `json:"changedAt"`
}

// ClosingHistory is every version of a closing, newest first.
func ClosingHistory(ctx context.Context, tx pgx.Tx, id string) ([]ClosingVersion, error) {
	rows, err := tx.Query(ctx, `SELECT revision, snapshot, reason, changed_at FROM cost_closing_history WHERE closing_id::text = $1 ORDER BY revision DESC`, id)
	if err != nil {
		return nil, err
	}
	out := []ClosingVersion{}
	var v ClosingVersion
	if _, err := pgx.ForEachRow(rows, []any{&v.Revision, &v.Values, &v.Reason, &v.ChangedAt}, func() error {
		out = append(out, v)
		v.Values = nil
		return nil
	}); err != nil {
		return nil, err
	}
	if len(out) == 0 {
		return nil, costing.ErrNotFound
	}
	return out, nil
}
