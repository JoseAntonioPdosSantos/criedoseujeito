package org

import (
	"context"
	"encoding/json"
	"errors"

	"github.com/jackc/pgx/v5"
)

// Limits is how many shops a person may answer for, by what was proved about them. The platform's administrator
// changes it; what is typed by the person proves nothing.
type Limits struct {
	Unverified int `json:"unverified"` // nothing proved
	Person     int `json:"person"`     // identity proved
	Company    int `json:"company"`    // representation of a company proved
}

// The tiers of a quota.
const (
	TierUnverified = "UNVERIFIED"
	TierPerson     = "PERSON"
	TierCompany    = "COMPANY"
	TierGranted    = "GRANTED" // set for this person by the platform
)

// Quota is where a person stands. The tier is not shown to them: only whether another shop may be opened.
type Quota struct {
	Used    int           `json:"used"`
	Limit   int           `json:"limit"`
	Tier    string        `json:"-"`
	CanAdd  bool          `json:"canAdd"`
	Request *LimitRequest `json:"request,omitempty"` // the last one made
}

// LimitRequest asks the platform for more shops.
type LimitRequest struct {
	ID        string `json:"id"`
	Reason    string `json:"reason"`
	Status    string `json:"status"`
	Answer    string `json:"answer,omitempty"`
	CreatedAt string `json:"createdAt"`
}

const iso = `'YYYY-MM-DD"T"HH24:MI:SS"Z"'`

// CurrentLimits is the policy in force and its version.
func CurrentLimits(ctx context.Context, tx pgx.Tx) (Limits, int, error) {
	var raw []byte
	var version int
	var l Limits
	err := tx.QueryRow(ctx, `SELECT value, version FROM org_policy WHERE kind = 'LIMITS' ORDER BY version DESC LIMIT 1`).Scan(&raw, &version)
	if err != nil {
		return l, 0, err
	}
	return l, version, json.Unmarshal(raw, &l)
}

// lockQuota serializes what takes a place in a quota: by the proved document when there is one, so that two accounts
// of the same person cannot both take the last place.
func lockQuota(ctx context.Context, tx pgx.Tx, userID string) error {
	_, err := tx.Exec(ctx, `SELECT pg_advisory_xact_lock(hashtext('shops' || coalesce(
		(SELECT encode(cpf_mac, 'hex') FROM account_identity WHERE user_id = $1 AND identity_proved_at IS NOT NULL), $1::text)))`, userID)
	return err
}

// quota counts the shops the person answers for, together with the other accounts proved to be of the same person,
// and finds the limit that applies. Shops where they only work do not count; closed ones do, so closing and opening
// again is no way around it. tx has the platform's role.
func quota(ctx context.Context, tx pgx.Tx, userID string) (q Quota, err error) {
	err = tx.QueryRow(ctx, `WITH same AS (
		  SELECT $1::uuid AS user_id
		  UNION
		  SELECT o.user_id FROM account_identity me JOIN account_identity o ON o.cpf_mac = me.cpf_mac
		  WHERE me.user_id = $1 AND me.identity_proved_at IS NOT NULL AND o.identity_proved_at IS NOT NULL)
		SELECT count(DISTINCT m.tenant_id) FROM membership m JOIN tenant t ON t.id = m.tenant_id
		WHERE m.user_id IN (SELECT user_id FROM same) AND m.role = 'OWNER' AND m.status = 'ACTIVE' AND t.status <> 'REJEITADA'`, userID).
		Scan(&q.Used)
	if err != nil {
		return q, err
	}
	var granted *int
	var proved, represented bool
	err = tx.QueryRow(ctx, `SELECT
		  (SELECT max_shops FROM shop_limit_grant WHERE user_id = $1),
		  EXISTS (SELECT 1 FROM account_identity WHERE user_id = $1 AND identity_proved_at IS NOT NULL),
		  EXISTS (SELECT 1 FROM membership m JOIN tenant t ON t.id = m.tenant_id
		    WHERE m.user_id = $1 AND m.role = 'OWNER' AND m.status = 'ACTIVE' AND t.representation_proved_at IS NOT NULL)`, userID).
		Scan(&granted, &proved, &represented)
	if err != nil {
		return q, err
	}
	limits, _, err := CurrentLimits(ctx, tx)
	if err != nil {
		return q, err
	}
	switch {
	case granted != nil:
		q.Tier, q.Limit = TierGranted, *granted
	case represented:
		q.Tier, q.Limit = TierCompany, limits.Company
	case proved:
		q.Tier, q.Limit = TierPerson, limits.Person
	default:
		q.Tier, q.Limit = TierUnverified, limits.Unverified
	}
	q.CanAdd = q.Used < q.Limit
	var r LimitRequest
	err = tx.QueryRow(ctx, `SELECT id::text, reason, status, answer, to_char(created_at AT TIME ZONE 'UTC', `+iso+`)
		FROM shop_limit_request WHERE user_id = $1 ORDER BY created_at DESC LIMIT 1`, userID).
		Scan(&r.ID, &r.Reason, &r.Status, &r.Answer, &r.CreatedAt)
	if errors.Is(err, pgx.ErrNoRows) {
		return q, nil
	}
	q.Request = &r
	return q, err
}
