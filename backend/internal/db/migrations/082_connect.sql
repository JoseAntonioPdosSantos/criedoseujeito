-- Integrações (decisão 0075): aplicativos de desenvolvedores revisados pela plataforma, escopos que o aplicativo pode
-- pedir, avisos assinados (webhooks) que a loja liga e o registro de uso de cada aplicativo. Os avisos são gravados pela aplicação
-- na mesma transação da mudança do pedido, sem dado de cliente, e só saem para destinos liberados. Desligado até
-- MC_FEATURE_CONNECT=on. Só acrescenta.

ALTER TABLE mcp_client ADD COLUMN allowed_scopes text[]; -- NULL: any the person allows

CREATE TABLE ext_app (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_user_id uuid NOT NULL REFERENCES app_user (id),
  name          text NOT NULL CHECK (length(name) BETWEEN 1 AND 80),
  purpose       text NOT NULL CHECK (length(purpose) BETWEEN 1 AND 500),
  privacy_url   text NOT NULL CHECK (length(privacy_url) BETWEEN 1 AND 300),
  support_email text NOT NULL CHECK (length(support_email) BETWEEN 3 AND 200),
  redirect_uris text[] NOT NULL CHECK (cardinality(redirect_uris) BETWEEN 1 AND 5),
  scopes        text[] NOT NULL CHECK (cardinality(scopes) BETWEEN 1 AND 20),
  status        text NOT NULL DEFAULT 'SUBMITTED' CHECK (status IN ('SUBMITTED', 'APPROVED', 'SUSPENDED', 'WITHDRAWN')),
  review_note   text NOT NULL DEFAULT '' CHECK (length(review_note) <= 200),
  client_id     text REFERENCES mcp_client (id),
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON ext_app TO mc_app;
GRANT SELECT, UPDATE ON ext_app TO mc_platform;
GRANT SELECT, INSERT, DELETE ON mcp_block TO mc_platform;

-- How an application has been used, without any shop or person.
CREATE TABLE connect_app_log (
  client_id text NOT NULL REFERENCES mcp_client (id) ON DELETE CASCADE,
  day       date NOT NULL,
  tool      text NOT NULL CHECK (length(tool) <= 80),
  outcome   text NOT NULL CHECK (length(outcome) <= 40),
  calls     bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (client_id, day, tool, outcome)
);
GRANT SELECT, INSERT, UPDATE ON connect_app_log TO mc_app;

CREATE TABLE webhook_subscription (
  id          uuid PRIMARY KEY,
  tenant_id   uuid NOT NULL REFERENCES tenant (id),
  url         text NOT NULL CHECK (length(url) BETWEEN 1 AND 300),
  events      text[] NOT NULL CHECK (cardinality(events) BETWEEN 1 AND 10),
  secret      bytea NOT NULL,      -- sealed
  prev_secret bytea,               -- signs too while the receiver changes over
  prev_until  timestamptz,
  status      text NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'PAUSED', 'DISABLED')),
  failures    integer NOT NULL DEFAULT 0, -- deliveries given up in a row
  created_by  uuid NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id, id)
);

CREATE TABLE webhook_delivery (
  id              bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  tenant_id       uuid NOT NULL,
  subscription_id uuid NOT NULL,
  event_id        uuid NOT NULL,
  event_type      text NOT NULL,
  body            text NOT NULL,
  status          text NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'SENT', 'DEAD')),
  attempts        integer NOT NULL DEFAULT 0,
  next_attempt_at timestamptz NOT NULL DEFAULT now(),
  last_error      text NOT NULL DEFAULT '' CHECK (length(last_error) <= 120),
  replayed_by     uuid,
  replayed_at     timestamptz,
  created_at      timestamptz NOT NULL DEFAULT now(),
  UNIQUE (subscription_id, event_id),
  FOREIGN KEY (tenant_id, subscription_id) REFERENCES webhook_subscription (tenant_id, id) ON DELETE CASCADE
);
CREATE INDEX webhook_delivery_due ON webhook_delivery (next_attempt_at) WHERE status = 'PENDING';

DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['webhook_subscription', 'webhook_delivery'] LOOP
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('ALTER TABLE %I FORCE ROW LEVEL SECURITY', t);
    EXECUTE format($p$CREATE POLICY tenant_isolation ON %I
      USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
      WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)$p$, t);
    -- The sender works across shops, in the platform's role, only on these two tables.
    EXECUTE format('CREATE POLICY sender ON %I TO mc_platform USING (true) WITH CHECK (true)', t);
    EXECUTE format('GRANT SELECT, INSERT, UPDATE, DELETE ON %I TO mc_app', t);
    EXECUTE format('GRANT SELECT, UPDATE, DELETE ON %I TO mc_platform', t);
    EXECUTE format('GRANT SELECT, DELETE ON %I TO mc_eraser', t);
  END LOOP;
END $$;
