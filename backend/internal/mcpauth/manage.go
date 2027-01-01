package mcpauth

import (
	"context"
	"encoding/json"
	"errors"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/identity"
)

// Entry is one line of the trail. It never carries customer data.
type Entry struct {
	UserID, ClientID, GrantID string
	Action, Outcome           string
	RequestID                 string
	Duration                  time.Duration
	Params                    map[string]any
}

// Record adds to the trail of the transaction's shop.
func Record(ctx context.Context, tx pgx.Tx, e Entry) error {
	params := e.Params
	if params == nil {
		params = map[string]any{}
	}
	raw, err := json.Marshal(params)
	if err != nil {
		return err
	}
	_, err = tx.Exec(ctx, `INSERT INTO mcp_audit (tenant_id, user_id, client_id, grant_id, action, outcome, request_id, ms, params)
		VALUES (nullif(current_setting('app.tenant_id', true), '')::uuid, $1, $2, $3, left($4, 80), $5, $6, $7, $8)`,
		e.UserID, e.ClientID, e.GrantID, e.Action, e.Outcome, e.RequestID, e.Duration.Milliseconds(), raw)
	return err
}

// Connection is a consent as the shop's people see it.
type Connection struct {
	ID        string
	App       string
	Person    string
	Mine      bool
	Scopes    []string
	CreatedAt time.Time
	ExpiresAt time.Time
	LastUsed  *time.Time
	Active    bool
	Purpose   string
}

// Activity is a line of the trail as shown.
type Activity struct {
	At      time.Time
	App     string
	Action  string
	Outcome string
}

// Connections lists the consents of a shop and its recent activity. The owner sees everyone's; the others their own.
func Connections(ctx context.Context, pool *pgxpool.Pool, userID, tenantID string) (list []Connection, trail []Activity, err error) {
	err = db.WithTenant(ctx, pool, tenantID, func(tx pgx.Tx) error {
		role, err := memberRole(ctx, tx, userID, tenantID)
		if err != nil {
			return err
		}
		all := role == identity.RoleOwner
		rows, err := tx.Query(ctx, `SELECT g.id::text, c.name, u.email, g.user_id = $1, g.scopes, g.created_at, g.expires_at, g.last_used_at,
			  g.revoked_at IS NULL AND g.expires_at > now() AND EXISTS (SELECT 1 FROM mcp_token t WHERE t.grant_id = g.id
			    AND t.used_at IS NULL AND t.expires_at > now() AND t.kind <> 'CODE'),
			  CASE g.purpose WHEN 'ATENDIMENTO' THEN 'Atendimento a clientes' WHEN 'PRODUCAO' THEN 'Produção' ELSE 'Gestão da loja' END
			FROM mcp_grant g JOIN mcp_client c ON c.id = g.client_id JOIN app_user u ON u.id = g.user_id
			WHERE $2 OR g.user_id = $1 ORDER BY g.created_at DESC LIMIT 50`, userID, all)
		if err != nil {
			return err
		}
		var k Connection
		if _, err := pgx.ForEachRow(rows, []any{&k.ID, &k.App, &k.Person, &k.Mine, &k.Scopes, &k.CreatedAt, &k.ExpiresAt, &k.LastUsed, &k.Active, &k.Purpose},
			func() error { list = append(list, k); return nil }); err != nil {
			return err
		}
		rows, err = tx.Query(ctx, `SELECT a.at, coalesce(c.name, ''), a.action, a.outcome FROM mcp_audit a LEFT JOIN mcp_client c ON c.id = a.client_id
			WHERE $2 OR a.user_id = $1 ORDER BY a.at DESC, a.id DESC LIMIT 30`, userID, all)
		if err != nil {
			return err
		}
		var a Activity
		_, err = pgx.ForEachRow(rows, []any{&a.At, &a.App, &a.Action, &a.Outcome}, func() error { trail = append(trail, a); return nil })
		return err
	})
	return list, trail, err
}

// Revoke ends a consent, at once: the owner any of the shop, the others their own.
func Revoke(ctx context.Context, pool *pgxpool.Pool, userID, tenantID, grantID string) error {
	return db.WithTenant(ctx, pool, tenantID, func(tx pgx.Tx) error {
		return RevokeIn(ctx, tx, userID, tenantID, grantID)
	})
}

// RevokeIn is Revoke inside the shop's transaction.
func RevokeIn(ctx context.Context, tx pgx.Tx, userID, tenantID, grantID string) error {
	role, err := memberRole(ctx, tx, userID, tenantID)
	if err != nil {
		return err
	}
	var found bool
	if err := tx.QueryRow(ctx, `SELECT EXISTS (SELECT 1 FROM mcp_grant WHERE id::text = $1 AND ($3 OR user_id = $2) AND revoked_at IS NULL)`,
		grantID, userID, role == identity.RoleOwner).Scan(&found); err != nil {
		return err
	}
	if !found {
		return ErrNotFound
	}
	return end(ctx, tx, grantID, userID, "PERSON")
}

// Shop is one a person may connect an assistant to.
type Shop struct {
	ID   string
	Name string
	Role identity.Role
}

// Shops lists the shops a person owns or serves.
func Shops(ctx context.Context, pool *pgxpool.Pool, userID string) ([]Shop, error) {
	rows, err := pool.Query(ctx, `SELECT m.tenant_id::text, t.display_name, m.role FROM membership m
		JOIN app_user u ON u.id = m.user_id JOIN tenant t ON t.id = m.tenant_id
		WHERE m.user_id = $1 AND m.role IN ('OWNER', 'ATTENDANT') AND `+identity.ActiveMember+` ORDER BY m.created_at, m.tenant_id`, userID)
	if err != nil {
		return nil, err
	}
	return pgx.CollectRows(rows, pgx.RowToStructByPos[Shop])
}

// EmailConfirmed says whether the person's address was confirmed (decision 0063).
func EmailConfirmed(ctx context.Context, pool *pgxpool.Pool, userID string) (bool, error) {
	var ok bool
	err := pool.QueryRow(ctx, `SELECT email_verified_at IS NOT NULL FROM account_identity WHERE user_id = $1`, userID).Scan(&ok)
	if errors.Is(err, pgx.ErrNoRows) {
		return false, nil
	}
	return ok, err
}
