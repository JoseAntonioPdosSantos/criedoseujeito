package org

import (
	"context"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"criedoseujeito/api/internal/db"
)

// Member is a person of a team.
type Member struct {
	ID    string `json:"id"`
	Name  string `json:"name,omitempty"`
	Email string `json:"email"`
	Role  string `json:"role"`
	You   bool   `json:"you,omitempty"`
}

// Pending is an invitation still waiting for an answer.
type Pending struct {
	ID      string `json:"id"`
	Kind    string `json:"kind"`
	Email   string `json:"email"`
	Role    string `json:"role,omitempty"`
	Expires string `json:"expiresAt"`
}

// Team is who has access to a shop or a company, and who was invited.
type Team struct {
	Members []Member  `json:"members"`
	Invited []Pending `json:"invited"`
}

func members(ctx context.Context, tx pgx.Tx, you, sql, id string) ([]Member, error) {
	rows, err := tx.Query(ctx, sql, id)
	if err != nil {
		return nil, err
	}
	out := []Member{}
	var m Member
	_, err = pgx.ForEachRow(rows, []any{&m.ID, &m.Name, &m.Email, &m.Role}, func() error {
		m.You = m.ID == you
		out = append(out, m)
		return nil
	})
	return out, err
}

func pending(ctx context.Context, tx pgx.Tx, column, id string) ([]Pending, error) {
	rows, err := tx.Query(ctx, `SELECT id::text, kind, email, role, to_char(expires_at AT TIME ZONE 'UTC', `+iso+`) FROM invitation
		WHERE `+column+`::text = $1 AND accepted_at IS NULL AND declined_at IS NULL AND revoked_at IS NULL AND expires_at > now()
		ORDER BY created_at`, id)
	if err != nil {
		return nil, err
	}
	out := []Pending{}
	var p Pending
	_, err = pgx.ForEachRow(rows, []any{&p.ID, &p.Kind, &p.Email, &p.Role, &p.Expires}, func() error { out = append(out, p); return nil })
	return out, err
}

const person = `u.id::text, coalesce((SELECT full_name FROM account_identity i WHERE i.user_id = u.id), ''), u.email`

// ShopTeam is the team of a shop, for who answers for it.
func ShopTeam(ctx context.Context, pool *pgxpool.Pool, a Actor, shopID string) (out Team, err error) {
	err = db.PlatformTx(ctx, pool, func(tx pgx.Tx) error {
		ok, err := owns(ctx, tx, a.UserID, shopID)
		if err != nil {
			return err
		}
		if !ok {
			return ErrDenied
		}
		if out.Members, err = members(ctx, tx, a.UserID, `SELECT `+person+`, m.role FROM membership m JOIN app_user u ON u.id = m.user_id
			WHERE m.tenant_id::text = $1 AND m.status = 'ACTIVE' ORDER BY m.role <> 'OWNER', m.created_at`, shopID); err != nil {
			return err
		}
		out.Invited, err = pending(ctx, tx, "tenant_id", shopID)
		return err
	})
	return out, err
}

// CompanyTeam is who sees a company, for who answers for it.
func CompanyTeam(ctx context.Context, pool *pgxpool.Pool, a Actor, companyID string) (out Team, err error) {
	err = db.PlatformTx(ctx, pool, func(tx pgx.Tx) error {
		role, err := companyRole(ctx, tx, a.UserID, companyID)
		if err != nil {
			return err
		}
		if role != CompanyOwner {
			return ErrDenied
		}
		if out.Members, err = members(ctx, tx, a.UserID, `SELECT `+person+`, k.role FROM company_member k JOIN app_user u ON u.id = k.user_id
			WHERE k.company_id::text = $1 AND k.status = 'ACTIVE' ORDER BY k.role <> 'OWNER', k.created_at`, companyID); err != nil {
			return err
		}
		out.Invited, err = pending(ctx, tx, "company_id", companyID)
		return err
	})
	return out, err
}

// Remove ends the access of a member of a shop. Owners are not removed here: a shop changes hands by transfer, so it
// is never left without someone answering for it.
func Remove(ctx context.Context, pool *pgxpool.Pool, a Actor, shopID, userID string) error {
	return db.PlatformTx(ctx, pool, func(tx pgx.Tx) error {
		ok, err := owns(ctx, tx, a.UserID, shopID)
		if err != nil {
			return err
		}
		if !ok {
			return ErrDenied
		}
		tag, err := tx.Exec(ctx, `UPDATE membership SET status = 'REVOKED' WHERE tenant_id::text = $1 AND user_id::text = $2 AND role <> 'OWNER' AND status = 'ACTIVE'`,
			shopID, userID)
		if err != nil {
			return err
		}
		if tag.RowsAffected() == 0 {
			return ErrNotFound
		}
		// The person's assistants lose the shop with them, and do not get it back if invited again (decision 0066).
		if _, err := tx.Exec(ctx, `DELETE FROM mcp_token WHERE tenant_id::text = $1 AND user_id::text = $2`, shopID, userID); err != nil {
			return err
		}
		if _, err := tx.Exec(ctx, `UPDATE invitation SET revoked_at = now() WHERE accepted_at IS NULL AND revoked_at IS NULL
			AND (created_by::text = $2 AND tenant_id::text = $1 OR tenant_id::text = $1 AND email = (SELECT email FROM app_user WHERE id::text = $2))`,
			shopID, userID); err != nil {
			return err
		}
		return audit(ctx, tx, a, shopID, "member.removed", userID, "", nil)
	})
}

// SetRole changes what a member of a shop does, between attendance and production.
func SetRole(ctx context.Context, pool *pgxpool.Pool, a Actor, shopID, userID, role string) error {
	if role != "ATTENDANT" && role != "PRODUCTION" {
		return problem("role", "Escolha atendimento ou produção.")
	}
	return db.PlatformTx(ctx, pool, func(tx pgx.Tx) error {
		ok, err := owns(ctx, tx, a.UserID, shopID)
		if err != nil {
			return err
		}
		if !ok {
			return ErrDenied
		}
		tag, err := tx.Exec(ctx, `UPDATE membership SET role = $3 WHERE tenant_id::text = $1 AND user_id::text = $2 AND role <> 'OWNER' AND status = 'ACTIVE'`,
			shopID, userID, role)
		if err != nil {
			return err
		}
		if tag.RowsAffected() == 0 {
			return ErrNotFound
		}
		return audit(ctx, tx, a, shopID, "member.role", userID, "", map[string]any{"role": role})
	})
}

// RemoveFromCompany ends the sight a manager has of a company.
func RemoveFromCompany(ctx context.Context, pool *pgxpool.Pool, a Actor, companyID, userID string) error {
	return db.PlatformTx(ctx, pool, func(tx pgx.Tx) error {
		role, err := companyRole(ctx, tx, a.UserID, companyID)
		if err != nil {
			return err
		}
		if role != CompanyOwner {
			return ErrDenied
		}
		tag, err := tx.Exec(ctx, `UPDATE company_member SET status = 'REVOKED' WHERE company_id::text = $1 AND user_id::text = $2 AND role <> 'OWNER' AND status = 'ACTIVE'`,
			companyID, userID)
		if err != nil {
			return err
		}
		if tag.RowsAffected() == 0 {
			return ErrNotFound
		}
		if _, err := tx.Exec(ctx, `UPDATE invitation SET revoked_at = now() WHERE accepted_at IS NULL AND revoked_at IS NULL
			AND company_id::text = $1 AND email = (SELECT email FROM app_user WHERE id::text = $2)`, companyID, userID); err != nil {
			return err
		}
		return audit(ctx, tx, a, "", "company.member.removed", companyID, "", map[string]any{"user": userID})
	})
}
