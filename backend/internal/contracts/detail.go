package contracts

import (
	"context"
	"encoding/json"
	"time"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/plans"
)

// Benefit is a right a contract keeps for a while or with no end.
type Benefit struct {
	ID       string        `json:"id,omitempty"`
	Kind     string        `json:"kind"` // PRICE_LOCK or LIMITS
	Limits   *plans.Limits `json:"limits,omitempty"`
	StartsOn string        `json:"startsOn"`
	EndsOn   *string       `json:"endsOn,omitempty"`
	Reason   string        `json:"reason"`
	Revoked  bool          `json:"revoked"`
}

// Grant gives a contract a benefit.
func Grant(ctx context.Context, tx pgx.Tx, c Contract, b Benefit, group, actor, today string) error {
	if b.StartsOn == "" {
		b.StartsOn = today
	}
	if b.EndsOn != nil && *b.EndsOn == "" {
		b.EndsOn = nil
	}
	starts, err := time.Parse(time.DateOnly, b.StartsOn)
	valid := err == nil && len([]rune(b.Reason)) >= 3 && len([]rune(b.Reason)) <= 300 &&
		(b.Kind == "PRICE_LOCK" && b.Limits == nil || b.Kind == "LIMITS" && b.Limits != nil && b.Limits.MaxProducts >= 0 && b.Limits.MaxProductPhotos >= 0)
	if valid && b.EndsOn != nil {
		ends, err := time.Parse(time.DateOnly, *b.EndsOn)
		valid = err == nil && ends.After(starts)
	}
	if !valid {
		return refuse("INVALID", "Confira o tipo, as datas, os limites e o motivo do benefício.")
	}
	var limits []byte
	if b.Limits != nil {
		if limits, err = json.Marshal(b.Limits); err != nil {
			return err
		}
	}
	if _, err := tx.Exec(ctx, `INSERT INTO contract_benefit (contract_id, tenant_id, group_id, kind, limits, starts_on, ends_on, reason, created_by)
		VALUES ($1::uuid, $2::uuid, nullif($3, '')::uuid, $4, $5::jsonb, $6::date, $7::date, $8, $9::uuid)`,
		c.ID, c.TenantID, group, b.Kind, limits, b.StartsOn, b.EndsOn, b.Reason, actor); err != nil {
		return err
	}
	if err := Event(ctx, tx, c, actor, "BENEFIT_GRANTED", map[string]any{"kind": b.Kind, "reason": b.Reason}); err != nil {
		return err
	}
	return project(ctx, tx, c, today)
}

// Revoke ends a benefit, with its trace.
func Revoke(ctx context.Context, tx pgx.Tx, c Contract, id, actor, today string) error {
	tag, err := tx.Exec(ctx, `UPDATE contract_benefit SET revoked_at = now() WHERE id = $1::uuid AND contract_id = $2::uuid AND revoked_at IS NULL`, id, c.ID)
	if err != nil {
		return err
	}
	if tag.RowsAffected() == 0 {
		return refuse("NOT_FOUND", "Benefício não encontrado.")
	}
	if err := Event(ctx, tx, c, actor, "BENEFIT_REVOKED", nil); err != nil {
		return err
	}
	return project(ctx, tx, c, today)
}

// Invoice is what is owed for a term or an upgrade.
type Invoice struct {
	ID     string `json:"id"`
	Kind   string `json:"kind"`
	Cents  int64  `json:"amountCents"`
	Credit int64  `json:"creditCents"`
	DueOn  string `json:"dueOn"`
	Status string `json:"status"`
	// Receipt is what became of the last proof sent for this charge, and why.
	Receipt     string `json:"receipt,omitempty"`
	ReceiptNote string `json:"receiptNote,omitempty"`
}

// Acceptance is one evidence; the person shows to the platform and to the shop's owner only.
type Acceptance struct {
	At       time.Time `json:"at"`
	Email    string    `json:"email"`
	Document string    `json:"document"`
	Hash     string    `json:"hash"`
}

// HistoryEvent is a line of the contract's history.
type HistoryEvent struct {
	At     time.Time      `json:"at"`
	Actor  string         `json:"actor"`
	Action string         `json:"action"`
	Detail map[string]any `json:"detail"`
}

// Detail is everything about one contract.
type Detail struct {
	Contract    Contract       `json:"contract"`
	Terms       []Term         `json:"terms"`
	Changes     []Change       `json:"changes"`
	Benefits    []Benefit      `json:"benefits"`
	Invoices    []Invoice      `json:"invoices"`
	Acceptances []Acceptance   `json:"acceptances"`
	Events      []HistoryEvent `json:"events"`
	Notices     []string       `json:"notices"`
}

func collect[T any](ctx context.Context, tx pgx.Tx, sql, id string) ([]T, error) {
	rows, err := tx.Query(ctx, sql, id)
	if err != nil {
		return nil, err
	}
	return pgx.CollectRows(rows, pgx.RowToStructByPos[T])
}

// ReadDetail reads a shop's contract; staff adds the history, which names who acted.
func ReadDetail(ctx context.Context, tx pgx.Tx, tenantID string, staff bool) (d Detail, err error) {
	if d.Contract, err = Get(ctx, tx, tenantID, false); err != nil {
		return d, err
	}
	id := d.Contract.ID
	rows, err := tx.Query(ctx, `SELECT `+termColumns+` FROM `+termJoin+` WHERE t.contract_id = $1::uuid ORDER BY t.starts_on DESC, t.created_at DESC LIMIT 36`, id)
	if err != nil {
		return d, err
	}
	if d.Terms, err = pgx.CollectRows(rows, func(row pgx.CollectableRow) (Term, error) { return scanTerm(row) }); err != nil {
		return d, err
	}
	if d.Changes, err = Changes(ctx, tx, id, false); err != nil {
		return d, err
	}
	if d.Benefits, err = collect[Benefit](ctx, tx, `SELECT id::text, kind, limits, to_char(starts_on, 'YYYY-MM-DD'), to_char(ends_on, 'YYYY-MM-DD'), reason,
		revoked_at IS NOT NULL FROM contract_benefit WHERE contract_id = $1::uuid ORDER BY created_at DESC`, id); err != nil {
		return d, err
	}
	if d.Invoices, err = collect[Invoice](ctx, tx, `SELECT id::text, kind, amount_cents, credit_cents, to_char(due_on, 'YYYY-MM-DD'), i.status,
		coalesce(r.status, ''), coalesce(r.reason, '')
		FROM invoice i LEFT JOIN LATERAL (SELECT status, reason FROM payment_receipt WHERE invoice_id = i.id ORDER BY sent_at DESC LIMIT 1) r ON true
		WHERE i.contract_id = $1::uuid ORDER BY i.created_at DESC LIMIT 36`, id); err != nil {
		return d, err
	}
	if d.Acceptances, err = collect[Acceptance](ctx, tx, `SELECT a.accepted_at, u.email::text, a.document, a.conditions_hash
		FROM contract_acceptance a JOIN app_user u ON u.id = a.user_id WHERE a.contract_id = $1::uuid ORDER BY a.accepted_at DESC`, id); err != nil {
		return d, err
	}
	notices, err := tx.Query(ctx, `SELECT body FROM contract_notice n WHERE contract_id = $1::uuid AND created_at > now() - interval '45 days'
		  -- What the page shows by itself is not repeated, and a warning leaves when its reason does.
		  AND (kind IN ('FREE', 'RENEWAL') OR kind IN ('LATE', 'RESTRICTED')
		    AND EXISTS (SELECT 1 FROM subscription s WHERE s.tenant_id = n.tenant_id AND s.period_end < current_date))
		ORDER BY created_at DESC LIMIT 5`, id)
	if err != nil {
		return d, err
	}
	if d.Notices, err = pgx.CollectRows(notices, pgx.RowTo[string]); err != nil {
		return d, err
	}
	d.Events = []HistoryEvent{}
	if !staff {
		return d, nil
	}
	d.Events, err = collect[HistoryEvent](ctx, tx, `SELECT e.created_at, coalesce(u.email::text, 'sistema'), e.action, e.detail
		FROM contract_event e LEFT JOIN app_user u ON u.id = e.actor_id WHERE e.contract_id = $1::uuid ORDER BY e.id DESC LIMIT 100`, id)
	return d, err
}
