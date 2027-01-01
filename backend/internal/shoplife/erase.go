package shoplife

import (
	"context"
	"log/slog"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/photos"
)

// The content of a shop, in the order the references allow. What is not here is kept: the shop's row without a name,
// its addresses, what was charged and paid, the audit, the complaints and the trust records.
var content = []string{
	"payment_receipt", "test_link", "capacity_refusal", "order_photo", "order_delivery", "order_cost_snapshot", "order_gift", "customer_order", "review",
	"guide_feedback", "guide_progress", "guide_profile",
	"account_shop", "customer_session", "phone_code", "customer_link",
	"chat_flow_contact", "chat_contact", "chat_device", "chat_flow", "chat_menu",
	"cost_sheet_history", "cost_sheet_line", "cost_sheet", "cost_ingredient_history", "cost_ingredient",
	"cost_consumption_history", "cost_consumption", "cost_reference", "cost_policy_history", "cost_policy",
	"cost_closing_history", "cost_closing", "ready_stock", "ready_day", "ready_item",
	"import_item", "import_batch", "import_photo", "product_image", "brand_draft", "brand_revision", "brand_asset",
	"catalog", "schedule", "store_profile", "shop_visitor", "company_claim", "commerce_quote", "mcp_action", "mcp_grant", "discovery_event", "discovery_profile", "discovery_listing", "supply_quote", "supply_request", "group_pledge", "intelligence_optin", "webhook_delivery", "webhook_subscription", "membership",
}

func erase(ctx context.Context, tx pgx.Tx, tenantID string, now time.Time) error {
	// The privileges to erase belong to a role of their own, taken only here, until the transaction ends.
	if _, err := tx.Exec(ctx, `SET LOCAL ROLE mc_eraser`); err != nil {
		return err
	}
	for _, table := range content {
		// The names are the constants above.
		if _, err := tx.Exec(ctx, `DELETE FROM `+table+` WHERE tenant_id = $1`, tenantID); err != nil {
			return err
		}
	}
	for _, q := range []string{
		`UPDATE invitation SET revoked_at = now() WHERE tenant_id = $1 AND accepted_at IS NULL AND revoked_at IS NULL`,
		`UPDATE franchise_link SET status = 'REVOKED', ended_at = now(), end_reason = 'Loja excluída' WHERE tenant_id = $1 AND status = 'ACTIVE'`,
		`UPDATE import_key SET revoked_at = now() WHERE tenant_id = $1 AND revoked_at IS NULL`,
		`UPDATE app_user SET last_tenant_id = NULL WHERE last_tenant_id = $1`,
		`INSERT INTO audit_log (tenant_id, action) VALUES ($1, 'SHOP_ERASED')`,
	} {
		if _, err := tx.Exec(ctx, q, tenantID); err != nil {
			return err
		}
	}
	_, err := tx.Exec(ctx, `UPDATE tenant SET display_name = $2, unit_label = '', status = 'ENCERRADA', published = false, erased_at = $3 WHERE id = $1`,
		tenantID, erasedName, now)
	return err
}

// Sweep erases the shops whose time came.
// disconnect unlinks the phones of a shop. A failure in one shop does not stop the others.
func Sweep(ctx context.Context, pool *pgxpool.Pool, store *photos.Store, disconnect func(context.Context, string) error, log *slog.Logger, now time.Time) error {
	rows, err := pool.Query(ctx, `SELECT id::text FROM tenant WHERE deletion_requested_at IS NOT NULL AND erased_at IS NULL`)
	if err != nil {
		return err
	}
	tenants, err := pgx.CollectRows(rows, pgx.RowTo[string])
	if err != nil {
		return err
	}
	var failed error
	for _, id := range tenants {
		var s State
		err := db.WithTenant(ctx, pool, id, func(tx pgx.Tx) (err error) {
			s, err = Read(ctx, tx, now)
			return err
		})
		erased := false
		if err == nil && s.due(now) {
			err = disconnect(ctx, id)
			if err == nil {
				err = db.WithTenant(ctx, pool, id, func(tx pgx.Tx) error {
					// Read again with the row locked: the owner may have just given up.
					s, err := Read(ctx, tx, now)
					if err != nil || !s.due(now) {
						return err
					}
					erased = true
					return erase(ctx, tx, id, now)
				})
			}
		}
		if err != nil {
			log.Error("shop deletion failed", "tenantId", id, "error", err)
			failed = err
			continue
		}
		if erased {
			files, err := store.List(id) // only now that the change is saved
			if err != nil {
				log.Error("erased shop keeps files", "tenantId", id, "error", err)
				failed = err
			}
			for _, f := range files {
				store.Remove(id, f.ID)
			}
			log.Info("shop erased", "tenantId", id, "files", len(files))
		}
	}
	return failed
}

// Run sweeps now and then every few minutes until ctx ends.
func Run(ctx context.Context, pool *pgxpool.Pool, store *photos.Store, disconnect func(context.Context, string) error, log *slog.Logger, every time.Duration) {
	for {
		if err := Sweep(ctx, pool, store, disconnect, log, time.Now()); err != nil && ctx.Err() == nil {
			log.Error("shop deletion sweep", "error", err)
		}
		select {
		case <-ctx.Done():
			return
		case <-time.After(every):
		}
	}
}
