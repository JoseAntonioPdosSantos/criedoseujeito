-- One personal link per shop and phone number. The token is kept encrypted,
-- so the same link can be sent again.
CREATE TABLE customer_link (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id    uuid NOT NULL REFERENCES tenant (id),
  phone        text NOT NULL CHECK (phone ~ '^\+[1-9][0-9]{7,14}$'),
  name         text NOT NULL DEFAULT '' CHECK (length(name) <= 80),
  token_enc    bytea NOT NULL,
  expires_at   timestamptz NOT NULL,
  revoked_at   timestamptz,
  created_at   timestamptz NOT NULL DEFAULT now(),
  last_used_at timestamptz,
  UNIQUE (tenant_id, id),
  UNIQUE (tenant_id, phone)
);
ALTER TABLE customer_link ENABLE ROW LEVEL SECURITY;
ALTER TABLE customer_link FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON customer_link
  USING (tenant_id = current_tenant_id()) WITH CHECK (tenant_id = current_tenant_id());

-- Global: finds the shop of a token before there is a tenant in the context.
-- Holds only hashes and ids.
CREATE TABLE link_route (
  token_hash bytea PRIMARY KEY,
  tenant_id  uuid NOT NULL,
  link_id    uuid NOT NULL,
  UNIQUE (tenant_id, link_id),
  FOREIGN KEY (tenant_id, link_id) REFERENCES customer_link (tenant_id, id) ON DELETE CASCADE
);

CREATE TABLE customer_session (
  token_hash bytea PRIMARY KEY,
  tenant_id  uuid NOT NULL,
  link_id    uuid NOT NULL,
  expires_at timestamptz NOT NULL,
  FOREIGN KEY (tenant_id, link_id) REFERENCES customer_link (tenant_id, id) ON DELETE CASCADE
);
CREATE INDEX customer_session_link ON customer_session (tenant_id, link_id);

GRANT SELECT, INSERT, UPDATE ON customer_link TO mc_app;
GRANT SELECT, INSERT, DELETE ON link_route, customer_session TO mc_app;
