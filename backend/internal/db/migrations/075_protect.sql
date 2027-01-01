-- Proteção alimentar na cozinha (decisão 0069): o que a pessoa autorizou a mostrar à produção de um pedido, cifrado,
-- a revisão de quem produz e a mudança de orientação aprovada por gente. Desligado até MC_FEATURE_PROTECT=on e sem
-- liberação para pessoas reais (gates G1, G3 e G4). Só acrescenta.

CREATE TABLE order_protection (
  tenant_id  uuid NOT NULL REFERENCES tenant (id),
  order_id   uuid NOT NULL,
  -- Whose consent it stands on. No reference: when the account goes, the row stays so the order is still held.
  account_id uuid NOT NULL,
  grant_id   uuid,
  -- The restriction of that order only, encrypted by the program and bound to the order. Empty once erased.
  sealed     bytea,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (tenant_id, order_id),
  FOREIGN KEY (tenant_id, order_id) REFERENCES customer_order (tenant_id, id) ON DELETE CASCADE
);

-- Each review of the kitchen, and what it was made on. Only added to: it is the trail.
CREATE TABLE order_protection_review (
  id            bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  tenant_id     uuid NOT NULL,
  order_id      uuid NOT NULL,
  user_id       uuid NOT NULL,
  at            timestamptz NOT NULL DEFAULT now(),
  decision      text NOT NULL CHECK (decision IN ('CAN', 'CANNOT', 'CLARIFY')),
  ingredients   boolean NOT NULL,
  process       boolean NOT NULL,
  cross_contact boolean NOT NULL,
  -- A digest of consent, declaration, menu and recipes: any change makes the review worth nothing.
  basis         text NOT NULL CHECK (length(basis) = 64),
  FOREIGN KEY (tenant_id, order_id) REFERENCES order_protection (tenant_id, order_id) ON DELETE CASCADE
);
CREATE INDEX order_protection_review_of ON order_protection_review (tenant_id, order_id, id DESC);

-- Who opened the protected page.
CREATE TABLE order_protection_access (
  id        bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  tenant_id uuid NOT NULL REFERENCES tenant (id),
  user_id   uuid NOT NULL,
  at        timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX order_protection_access_shop ON order_protection_access (tenant_id, at DESC);

DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['order_protection', 'order_protection_review', 'order_protection_access'] LOOP
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('ALTER TABLE %I FORCE ROW LEVEL SECURITY', t);
    EXECUTE format($p$CREATE POLICY tenant_isolation ON %I
      USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
      WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)$p$, t);
    EXECUTE format('GRANT SELECT, INSERT ON %I TO mc_app', t);
    EXECUTE format('GRANT SELECT, DELETE ON %I TO mc_eraser', t);
  END LOOP;
END $$;
GRANT UPDATE (sealed) ON order_protection TO mc_app;

-- A change of guidance, from proposal to application, each step by someone with the role for it. It never changes
-- what a shop declared: active, it only asks the shops to look again.
CREATE TABLE regulatory_change (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  item_id      uuid REFERENCES guide_monitor_item (id),
  title        text NOT NULL CHECK (length(title) BETWEEN 1 AND 200),
  analysis     text NOT NULL CHECK (length(analysis) BETWEEN 1 AND 4000),
  notice       text NOT NULL CHECK (length(notice) BETWEEN 1 AND 500),
  allergens    text[] NOT NULL DEFAULT '{}',
  impact       jsonb NOT NULL DEFAULT '{}',
  status       text NOT NULL DEFAULT 'DRAFT' CHECK (status IN ('DRAFT', 'APPROVED', 'ACTIVE', 'ROLLED_BACK', 'REJECTED')),
  version      integer NOT NULL DEFAULT 1,
  proposed_by  uuid NOT NULL REFERENCES app_user (id),
  approved_by  uuid REFERENCES app_user (id),
  created_at   timestamptz NOT NULL DEFAULT now(),
  activated_at timestamptz,
  CHECK (approved_by IS NULL OR approved_by <> proposed_by)
);
GRANT SELECT ON regulatory_change TO mc_app;
GRANT SELECT, INSERT, UPDATE ON regulatory_change TO mc_platform;
