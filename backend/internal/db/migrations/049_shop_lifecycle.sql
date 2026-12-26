-- The owner may freeze, turn off or delete the shop (decision 0047). Deleting waits a grace period, or the open
-- orders up to a limit; what is erased then is the shop's content, and the row stays, without a name, to keep what must be kept and to hold
-- its address.
ALTER TABLE tenant
  ADD COLUMN frozen_at             timestamptz,
  ADD COLUMN deactivated_at        timestamptz,
  ADD COLUMN deletion_requested_at timestamptz,
  ADD COLUMN deletion_offline_at   timestamptz,
  -- How it was asked and the latest day it happens, fixed at the request: a later change of the policy moves neither.
  ADD COLUMN deletion_mode         text CHECK (deletion_mode IN ('GRACE', 'WAIT', 'FORCE')),
  ADD COLUMN deletion_due_at       timestamptz,
  ADD COLUMN erased_at             timestamptz;

GRANT UPDATE (frozen_at, deactivated_at, deletion_requested_at, deletion_offline_at, deletion_mode, deletion_due_at)
  ON tenant TO mc_app;

-- The terms of a deletion, set by the platform. One row.
CREATE TABLE shop_deletion_policy (
  only_row     boolean PRIMARY KEY DEFAULT true CHECK (only_row),
  grace_days   integer NOT NULL CHECK (grace_days BETWEEN 1 AND 365),
  pending_days integer NOT NULL CHECK (pending_days BETWEEN 1 AND 365),
  allow_force  boolean NOT NULL,
  updated_at   timestamptz NOT NULL DEFAULT now()
);
INSERT INTO shop_deletion_policy (grace_days, pending_days, allow_force) VALUES (30, 60, true);
GRANT SELECT ON shop_deletion_policy TO mc_app, mc_platform;
GRANT UPDATE (grace_days, pending_days, allow_force, updated_at) ON shop_deletion_policy TO mc_platform;

-- Erasing is not something the application can do by itself: only inside a transaction that takes the role mc_eraser
-- (infra/db/init.sh). Row level security applies to it too, so it stays inside one shop.
GRANT SELECT, DELETE ON
  order_photo, order_delivery, order_cost_snapshot, customer_order, review,
  account_shop, customer_session, phone_code, customer_link,
  chat_flow_contact, chat_contact, chat_device, chat_flow, chat_menu,
  cost_sheet_history, cost_sheet_line, cost_sheet, cost_ingredient_history, cost_ingredient,
  cost_consumption_history, cost_consumption, cost_reference, cost_policy_history, cost_policy,
  cost_closing_history, cost_closing, ready_stock, ready_day, ready_item,
  import_item, import_batch, import_photo, product_image, brand_draft, brand_revision, brand_asset,
  catalog, schedule, store_profile, shop_visitor, company_claim, membership
TO mc_eraser;
GRANT SELECT ON tenant, invitation, franchise_link, import_key, app_user TO mc_eraser;
GRANT UPDATE (display_name, unit_label, status, published, erased_at) ON tenant TO mc_eraser;
GRANT UPDATE (revoked_at) ON invitation, import_key TO mc_eraser;
GRANT UPDATE (status, ended_at, end_reason) ON franchise_link TO mc_eraser;
GRANT UPDATE (last_tenant_id) ON app_user TO mc_eraser;
GRANT INSERT ON audit_log TO mc_eraser;
