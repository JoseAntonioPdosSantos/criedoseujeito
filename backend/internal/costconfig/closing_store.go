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

// PeriodOf sums the confirmed orders whose day is in [from, to].
func PeriodOf(ctx context.Context, tx pgx.Tx, from, to string) (p costing.Period, err error) {
	err = tx.QueryRow(ctx, `
		SELECT count(*)::int,
		  (count(*) FILTER (WHERE c.state = 'complete'))::int,
		  (count(*) FILTER (WHERE c.order_id IS NULL))::int,
		  COALESCE(sum(CASE WHEN c.order_id IS NULL THEN o.total_cents ELSE c.price_cents END), 0)::bigint,
		  COALESCE(sum(c.price_cents) FILTER (WHERE c.state = 'complete'), 0)::bigint,
		  COALESCE(sum(c.cost_micro) FILTER (WHERE c.state = 'complete'), 0)::bigint
		FROM customer_order o
		LEFT JOIN order_cost_snapshot c ON c.tenant_id = o.tenant_id AND c.order_id = o.id
		WHERE o.status = 'CONFIRMADO' AND o.day BETWEEN $1::date AND $2::date`, from, to).
		Scan(&p.Confirmed, &p.Complete, &p.WithoutRecord, &p.RevenueCents, &p.CompleteCents, &p.CompleteMicro)
	return p, err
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
		INSERT INTO cost_closing_history (tenant_id, closing_id, revision, snapshot, changed_by)
		VALUES (nullif(current_setting('app.tenant_id', true), '')::uuid, $1::uuid, $2, $3, nullif($4, '')::uuid)`, id, in.Revision, snap, actor); err != nil {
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
