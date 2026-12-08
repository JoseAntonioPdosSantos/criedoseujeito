-- Global: which WhatsApp device belongs to which shop, read at start up to
-- reconnect every session. The session itself lives in the "wa" schema.
CREATE TABLE chat_device (
  tenant_id uuid PRIMARY KEY REFERENCES tenant (id),
  jid       text NOT NULL UNIQUE,
  phone     text NOT NULL UNIQUE
);

CREATE TABLE chat_menu (
  tenant_id  uuid PRIMARY KEY REFERENCES tenant (id),
  enabled    boolean NOT NULL,
  menu       jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Where each conversation stands. Message texts are never stored.
CREATE TABLE chat_contact (
  tenant_id  uuid NOT NULL REFERENCES tenant (id),
  phone      text NOT NULL,
  state      jsonb NOT NULL DEFAULT '{}',
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (tenant_id, phone)
);

ALTER TABLE chat_menu ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_menu FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON chat_menu
  USING (tenant_id = current_tenant_id()) WITH CHECK (tenant_id = current_tenant_id());

ALTER TABLE chat_contact ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_contact FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON chat_contact
  USING (tenant_id = current_tenant_id()) WITH CHECK (tenant_id = current_tenant_id());

GRANT SELECT, INSERT, UPDATE, DELETE ON chat_device, chat_contact TO mc_app;
GRANT SELECT, INSERT, UPDATE ON chat_menu TO mc_app;
