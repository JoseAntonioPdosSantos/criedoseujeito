-- Oportunidades e campanhas (decisão 0070): a pessoa aceita, loja por loja, receber novidades; a campanha é
-- aprovada com o texto exato e só sai por um simulador em arquivo. Desligado até MC_FEATURE_GROWTH=on. Só acrescenta.

-- The yes of one person to one shop. It goes with the account.
CREATE TABLE shop_optin (
  tenant_id      uuid NOT NULL REFERENCES tenant (id),
  account_id     uuid NOT NULL REFERENCES customer_account (id) ON DELETE CASCADE,
  notice_version text NOT NULL,
  granted_at     timestamptz NOT NULL DEFAULT now(),
  revoked_at     timestamptz,
  PRIMARY KEY (tenant_id, account_id)
);

CREATE TABLE campaign (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id   uuid NOT NULL REFERENCES tenant (id),
  segment     text NOT NULL CHECK (segment IN ('ALL', 'NEW', 'REPEAT', 'AWAY')),
  subject     text NOT NULL CHECK (length(subject) BETWEEN 1 AND 80),
  body        text NOT NULL CHECK (length(body) BETWEEN 1 AND 600),
  status      text NOT NULL DEFAULT 'DRAFT' CHECK (status IN ('DRAFT', 'APPROVED', 'PAUSED', 'CANCELLED', 'DONE', 'EXPIRED')),
  -- What was approved: any other text or audience is another campaign.
  digest      text NOT NULL CHECK (length(digest) = 64),
  created_by  uuid NOT NULL,
  approved_by uuid,
  approved_at timestamptz,
  expires_at  timestamptz NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id, id)
);

CREATE TABLE campaign_delivery (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id  uuid NOT NULL,
  campaign_id uuid NOT NULL,
  account_id uuid NOT NULL REFERENCES customer_account (id) ON DELETE CASCADE,
  status     text NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'SENT', 'SKIPPED', 'FAILED')),
  attempts   integer NOT NULL DEFAULT 0,
  done_at    timestamptz,
  UNIQUE (campaign_id, account_id),
  FOREIGN KEY (tenant_id, campaign_id) REFERENCES campaign (tenant_id, id) ON DELETE CASCADE
);
CREATE INDEX campaign_delivery_pending ON campaign_delivery (tenant_id, campaign_id) WHERE status = 'PENDING';

DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['shop_optin', 'campaign', 'campaign_delivery'] LOOP
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('ALTER TABLE %I FORCE ROW LEVEL SECURITY', t);
    EXECUTE format($p$CREATE POLICY tenant_isolation ON %I
      USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
      WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)$p$, t);
    EXECUTE format('GRANT SELECT, INSERT, UPDATE ON %I TO mc_app', t);
    EXECUTE format('GRANT SELECT, DELETE ON %I TO mc_eraser', t);
  END LOOP;
END $$;

-- The way out of one shop's messages. Only the hash; it names a shop and a person and nothing else.
CREATE TABLE optin_token (
  token_hash bytea PRIMARY KEY,
  tenant_id  uuid NOT NULL REFERENCES tenant (id),
  account_id uuid NOT NULL REFERENCES customer_account (id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON optin_token TO mc_app;
