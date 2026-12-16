package tenant

import (
	"context"
	"errors"
	"fmt"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/plans"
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
		planVersion, err := plans.DefaultVersion(ctx, tx)
		if err != nil {
			return err
		}
		if _, err := tx.Exec(ctx, `INSERT INTO subscription (tenant_id, state, period_end, plan_version_id, plan, price_cents)
			SELECT $1, 'TESTE', sp_today() + (SELECT (value->>'trialDays')::int FROM platform_default WHERE key = 'shop'), id, name, price_cents
			FROM plan_version WHERE id = $2::uuid`, tenantID, planVersion); err != nil {
			return err
		}
		if _, err := tx.Exec(ctx, `SELECT set_config('app.tenant_id', $1, true)`, tenantID); err != nil {
			return err
		}
		if _, err := tx.Exec(ctx, `INSERT INTO store_profile (tenant_id, about_text) SELECT $1, coalesce(value->>'aboutText', '') FROM platform_default WHERE key = 'shop'`, tenantID); err != nil {
			return err
		}
		_, err = tx.Exec(ctx, `INSERT INTO chat_menu (tenant_id, enabled, menu) SELECT $1, true, value FROM platform_default WHERE key = 'chat_menu'`, tenantID)
		return err
	})
}

// CreateAdmin makes someone an administrator of the platform. An email that
// already has an account keeps its password; a new one gets the hash given.
// It runs as the schema owner, from the command line, never from the API.
func CreateAdmin(ctx context.Context, ownerURL, email, passwordHash string) (created bool, err error) {
	conn, err := pgx.Connect(ctx, ownerURL)
	if err != nil {
		return false, fmt.Errorf("connect: %w", err)
	}
	defer conn.Close(ctx)
	err = pgx.BeginFunc(ctx, conn, func(tx pgx.Tx) error {
		var userID string
		err := tx.QueryRow(ctx, `SELECT id FROM app_user WHERE email = $1`, email).Scan(&userID)
		if errors.Is(err, pgx.ErrNoRows) {
			created = true
			err = tx.QueryRow(ctx, `INSERT INTO app_user (email, password_hash) VALUES ($1, $2) RETURNING id`, email, passwordHash).Scan(&userID)
		}
		if err != nil {
			return err
		}
		_, err = tx.Exec(ctx, `INSERT INTO platform_admin (user_id) VALUES ($1) ON CONFLICT DO NOTHING`, userID)
		return err
	})
	return created, err
}
