package tenant

import (
	"context"
	"fmt"

	"github.com/jackc/pgx/v5"
)

// CreateShop registers an active shop and its owner. It runs as the schema
// owner, from the command line: the API role cannot create shops or users. An
// existing email is never reused, so the command cannot take over an account.
func CreateShop(ctx context.Context, ownerURL, slug, name, email, passwordHash string) error {
	conn, err := pgx.Connect(ctx, ownerURL)
	if err != nil {
		return fmt.Errorf("connect: %w", err)
	}
	defer conn.Close(ctx)

	return pgx.BeginFunc(ctx, conn, func(tx pgx.Tx) error {
		var tenantID, userID string
		if err := tx.QueryRow(ctx, `INSERT INTO tenant (slug, display_name, status) VALUES ($1, $2, 'ATIVA') RETURNING id`,
			slug, name).Scan(&tenantID); err != nil {
			return fmt.Errorf("create the shop: %w", err)
		}
		if err := tx.QueryRow(ctx, `INSERT INTO app_user (email, password_hash) VALUES ($1, $2) RETURNING id`,
			email, passwordHash).Scan(&userID); err != nil {
			return fmt.Errorf("create the owner: %w", err)
		}
		if _, err := tx.Exec(ctx, `INSERT INTO membership (user_id, tenant_id, role) VALUES ($1, $2, 'OWNER')`,
			userID, tenantID); err != nil {
			return err
		}
		if _, err := tx.Exec(ctx, `SELECT set_config('app.tenant_id', $1, true)`, tenantID); err != nil {
			return err
		}
		_, err := tx.Exec(ctx, `INSERT INTO store_profile (tenant_id) VALUES ($1)`, tenantID)
		return err
	})
}
