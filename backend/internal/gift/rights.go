package gift

import (
	"context"
	"errors"
	"time"

	"github.com/jackc/pgx/v5"
)

// What a person has the right to see, take and end over what was kept about them. It works whatever is switched on:
// switching a function off stops new collection and new use, not the rights over what already exists.

// Block ends a permission the person gave and refuses new ones to the same person.
func (s *Service) Block(ctx context.Context, ownerID, permissionID string) error {
	return pgx.BeginFunc(ctx, s.pool, func(tx pgx.Tx) error {
		if err := lock(ctx, tx, ownerID, "UPDATE"); err != nil {
			return err
		}
		var giver, name string
		err := tx.QueryRow(ctx, `UPDATE gift_grant SET revoked_at = coalesce(revoked_at, now())
			WHERE id::text = $1 AND owner_id = $2 RETURNING giver_id::text, label`, permissionID, ownerID).Scan(&giver, &name)
		if errors.Is(err, pgx.ErrNoRows) {
			return ErrNotFound
		}
		if err != nil {
			return err
		}
		// The permission pointed at may have been replaced by one accepted a moment ago: a blocked person keeps none.
		if _, err := tx.Exec(ctx, `UPDATE gift_grant SET revoked_at = now() WHERE owner_id = $1 AND giver_id = $2 AND revoked_at IS NULL`, ownerID, giver); err != nil {
			return err
		}
		_, err = tx.Exec(ctx, `INSERT INTO gift_block (owner_id, blocked_id, label) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING`, ownerID, giver, name)
		return err
	})
}

// Unblock lets the person be invited again. It gives no permission back.
func (s *Service) Unblock(ctx context.Context, ownerID, blockID string) error {
	return one(s.pool.Exec(ctx, `DELETE FROM gift_block WHERE id::text = $1 AND owner_id = $2`, blockID, ownerID))
}

// Consent is one act of consent, kept as proof.
type Consent struct {
	Purpose   string     `json:"purpose"`
	Notice    string     `json:"notice"`
	GrantedAt time.Time  `json:"grantedAt"`
	RevokedAt *time.Time `json:"revokedAt"`
}

// Holdings is everything this package keeps about one person.
type Holdings struct {
	Consents []Consent `json:"consents"`
	State    State     `json:"gifts"`
	Health   Declared  `json:"health"`
}

func (s *Service) Holdings(ctx context.Context, accountID string) (Holdings, error) {
	var out Holdings
	rows, err := s.pool.Query(ctx, `SELECT purpose, notice_version, granted_at, revoked_at FROM account_consent
		WHERE account_id = $1 ORDER BY granted_at`, accountID)
	if err != nil {
		return out, err
	}
	if out.Consents, err = pgx.CollectRows(rows, pgx.RowToStructByPos[Consent]); err != nil {
		return out, err
	}
	if out.State, err = s.State(ctx, accountID); err != nil {
		return out, err
	}
	out.Health, err = s.Restriction(ctx, nil, accountID)
	return out, err
}

// Purposes are the ones a consent can be for.
var Purposes = []string{Receive, UseTastes, HealthSelf, HealthGift, HealthKitchen}
