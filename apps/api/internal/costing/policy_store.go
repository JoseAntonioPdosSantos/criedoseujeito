package costing

import (
	"context"
	"encoding/json"
	"errors"

	"github.com/jackc/pgx/v5"
)

// GetPolicy is the shop's policy; Saved is false (and everything empty) until it saves one.
func GetPolicy(ctx context.Context, tx pgx.Tx) (Policy, error) {
	var p Policy
	err := tx.QueryRow(ctx, `SELECT variable_bps, fixed_cents, target_cmv_bps, target_margin_bps, revision FROM cost_policy`).
		Scan(&p.VariableBps, &p.FixedCents, &p.TargetCMVBps, &p.TargetMarBps, &p.Revision)
	if errors.Is(err, pgx.ErrNoRows) {
		return Policy{}, nil
	}
	p.Saved = err == nil
	return p, err
}

// SavePolicy creates or changes the shop's policy. in.Revision is the one read (0 while none is saved).
func SavePolicy(ctx context.Context, tx pgx.Tx, actor string, in PolicyInput) (Policy, error) {
	p, err := ParsePolicy(in)
	if err != nil {
		return p, err
	}
	var rev int
	err = tx.QueryRow(ctx, `SELECT revision FROM cost_policy FOR UPDATE`).Scan(&rev)
	switch {
	case errors.Is(err, pgx.ErrNoRows):
		if in.Revision != 0 {
			return p, ErrChanged
		}
		rev = 1
		_, err = tx.Exec(ctx, `
			INSERT INTO cost_policy (tenant_id, variable_bps, fixed_cents, target_cmv_bps, target_margin_bps, updated_by)
			VALUES (nullif(current_setting('app.tenant_id', true), '')::uuid, $1, $2, $3, $4, nullif($5, '')::uuid)`,
			p.VariableBps, p.FixedCents, p.TargetCMVBps, p.TargetMarBps, actor)
	case err != nil:
		return p, err
	default:
		if in.Revision != rev {
			return p, ErrChanged
		}
		rev++
		_, err = tx.Exec(ctx, `
			UPDATE cost_policy SET variable_bps = $1, fixed_cents = $2, target_cmv_bps = $3, target_margin_bps = $4,
				revision = $5, updated_at = now(), updated_by = nullif($6, '')::uuid`,
			p.VariableBps, p.FixedCents, p.TargetCMVBps, p.TargetMarBps, rev, actor)
	}
	if err != nil {
		return p, err
	}
	p.Revision, p.Saved = rev, true
	snap, _ := json.Marshal(p)
	_, err = tx.Exec(ctx, `
		INSERT INTO cost_policy_history (tenant_id, revision, snapshot, changed_by)
		VALUES (nullif(current_setting('app.tenant_id', true), '')::uuid, $1, $2, nullif($3, '')::uuid)`, rev, snap, actor)
	return p, err
}
