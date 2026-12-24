-- The owner may correct the shop's name and address (decision 0044). Free until the shop commits to them: published,
-- a link to a customer, or an order (tenant.Rename). After that, once every 30 days, and the old address leads to the new one.

-- committed_at keeps the mark of a shop that was out even if what showed it goes away (taken down, for one).
ALTER TABLE tenant
  ADD COLUMN committed_at        timestamptz,
  ADD COLUMN identity_changed_at timestamptz;

-- Addresses a committed shop has had. They redirect to it and nobody else can take them. Global, like tenant.
CREATE TABLE tenant_old_slug (
  slug       text PRIMARY KEY,
  tenant_id  uuid NOT NULL REFERENCES tenant (id),
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, DELETE ON tenant_old_slug TO mc_app;
GRANT SELECT ON tenant_old_slug TO mc_platform;
GRANT UPDATE (slug, identity_changed_at, committed_at) ON tenant TO mc_app;
GRANT UPDATE (committed_at) ON tenant TO mc_platform;
