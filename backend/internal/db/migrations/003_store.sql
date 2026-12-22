CREATE TABLE store_profile (
  tenant_id          uuid PRIMARY KEY REFERENCES tenant (id),
  city               text NOT NULL DEFAULT '' CHECK (length(city) <= 80),
  about_text         text NOT NULL DEFAULT '' CHECK (length(about_text) <= 1000),
  whatsapp_e164      text CHECK (whatsapp_e164 ~ '^\+[1-9][0-9]{9,14}$'),
  instagram_username text CHECK (instagram_username ~ '^[A-Za-z0-9._]{1,30}$'),
  instagram_enabled  boolean NOT NULL DEFAULT false,
  instagram_label    text NOT NULL DEFAULT '' CHECK (length(instagram_label) <= 40),
  updated_at         timestamptz NOT NULL DEFAULT now(),
  CHECK (NOT instagram_enabled OR instagram_username IS NOT NULL)
);

CREATE TABLE audit_log (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id  uuid NOT NULL REFERENCES tenant (id),
  actor_id   uuid REFERENCES app_user (id),
  action     text NOT NULL,
  request_id text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX audit_log_tenant ON audit_log (tenant_id, created_at);

ALTER TABLE store_profile ENABLE ROW LEVEL SECURITY;
ALTER TABLE store_profile FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON store_profile
  USING (tenant_id = current_tenant_id()) WITH CHECK (tenant_id = current_tenant_id());

ALTER TABLE audit_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_log FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON audit_log
  USING (tenant_id = current_tenant_id()) WITH CHECK (tenant_id = current_tenant_id());

GRANT SELECT, INSERT, UPDATE ON store_profile TO mc_app;
GRANT SELECT, INSERT ON audit_log TO mc_app;
