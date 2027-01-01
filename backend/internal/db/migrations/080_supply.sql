-- Fornecedores, cotação entre loja e fornecedor e compra coletiva (decisão 0073). A necessidade de insumos é calculada
-- das fichas e dos pedidos confirmados, sem saldo: é necessidade bruta. O fornecedor tem identidade própria, criada e
-- moderada pela plataforma, e só vê o que a loja pediu, sem saber quem até ela aceitar. Nada aqui é pagamento nem
-- obrigação de compra. Desligado até MC_FEATURE_SUPPLY=on (e MC_FEATURE_SUPPLY_GROUP=on para a compra coletiva).
-- Só acrescenta.

ALTER TABLE platform_switch DROP CONSTRAINT platform_switch_feature_check;
ALTER TABLE platform_switch ADD CONSTRAINT platform_switch_feature_check CHECK (feature IN ('gifts', 'health', 'guide',
  'space', 'platform_proof', 'number_change', 'guide_monitor', 'personal', 'protect', 'growth', 'rfq', 'events',
  'supply', 'supply_group', 'intelligence', 'connect'));

CREATE TABLE supplier_account (
  id            uuid PRIMARY KEY,
  email         text NOT NULL UNIQUE CHECK (email = lower(email) AND length(email) BETWEEN 3 AND 200),
  password_hash text NOT NULL,
  name          text NOT NULL CHECK (length(name) BETWEEN 1 AND 80),
  city          text NOT NULL CHECK (length(city) BETWEEN 1 AND 80),
  city_key      text NOT NULL,
  uf            text NOT NULL CHECK (uf ~ '^[A-Z]{2}$'),
  status        text NOT NULL DEFAULT 'APPROVED' CHECK (status IN ('APPROVED', 'SUSPENDED')),
  created_at    timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON supplier_account TO mc_app;
GRANT SELECT, INSERT, UPDATE ON supplier_account TO mc_platform;

CREATE TABLE supplier_session (
  token_hash  bytea PRIMARY KEY CHECK (length(token_hash) = 32),
  supplier_id uuid NOT NULL REFERENCES supplier_account (id) ON DELETE CASCADE,
  expires_at  timestamptz NOT NULL
);
GRANT SELECT, INSERT, DELETE ON supplier_session TO mc_app;
GRANT SELECT, DELETE ON supplier_session TO mc_platform;

-- What a supplier publishes to the shops that use the function. Quantities in thousandths of g, ml or un.
CREATE TABLE supply_offer (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  supplier_id   uuid NOT NULL REFERENCES supplier_account (id) ON DELETE CASCADE,
  item          text NOT NULL CHECK (length(item) BETWEEN 1 AND 80),
  item_key      text NOT NULL,
  kind          text NOT NULL CHECK (kind IN ('mass', 'volume', 'unit')),
  pack_milli    bigint NOT NULL CHECK (pack_milli BETWEEN 1 AND 1000000000),
  price_cents   bigint NOT NULL CHECK (price_cents BETWEEN 1 AND 100000000),
  min_packs     integer NOT NULL DEFAULT 1 CHECK (min_packs BETWEEN 1 AND 100000),
  freight_cents bigint CHECK (freight_cents >= 0),
  lead_days     integer NOT NULL DEFAULT 0 CHECK (lead_days BETWEEN 0 AND 365),
  valid_until   date NOT NULL,
  active        boolean NOT NULL DEFAULT true,
  created_at    timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX supply_offer_item ON supply_offer (item_key, kind) WHERE active;
GRANT SELECT, INSERT, UPDATE ON supply_offer TO mc_app;

CREATE TABLE supply_request (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id  uuid NOT NULL REFERENCES tenant (id),
  item       text NOT NULL CHECK (length(item) BETWEEN 1 AND 80),
  kind       text NOT NULL CHECK (kind IN ('mass', 'volume', 'unit')),
  qty_milli  bigint NOT NULL CHECK (qty_milli BETWEEN 1 AND 1000000000000),
  city       text NOT NULL CHECK (length(city) BETWEEN 1 AND 80),
  uf         text NOT NULL CHECK (uf ~ '^[A-Z]{2}$'),
  needed_by  date NOT NULL,
  status     text NOT NULL DEFAULT 'OPEN' CHECK (status IN ('OPEN', 'ACCEPTED', 'CANCELLED')),
  expires_at timestamptz NOT NULL,
  created_by uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id, id)
);
CREATE INDEX supply_request_open ON supply_request (uf) WHERE status = 'OPEN';

CREATE TABLE supply_quote (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id     uuid NOT NULL,
  request_id    uuid NOT NULL,
  supplier_id   uuid NOT NULL REFERENCES supplier_account (id) ON DELETE CASCADE,
  pack_milli    bigint NOT NULL CHECK (pack_milli BETWEEN 1 AND 1000000000),
  price_cents   bigint NOT NULL CHECK (price_cents BETWEEN 1 AND 100000000),
  min_packs     integer NOT NULL DEFAULT 1 CHECK (min_packs BETWEEN 1 AND 100000),
  freight_cents bigint CHECK (freight_cents >= 0),
  lead_days     integer NOT NULL DEFAULT 0 CHECK (lead_days BETWEEN 0 AND 365),
  conditions    text NOT NULL DEFAULT '' CHECK (length(conditions) <= 300),
  valid_until   date NOT NULL,
  -- Grows each time the supplier changes it: a yes is to one version.
  version       integer NOT NULL DEFAULT 1,
  status        text NOT NULL DEFAULT 'SENT' CHECK (status IN ('SENT', 'WITHDRAWN', 'ACCEPTED', 'NOT_CHOSEN')),
  contact_name  text NOT NULL DEFAULT '' CHECK (length(contact_name) <= 80),
  contact_phone text NOT NULL DEFAULT '' CHECK (length(contact_phone) <= 30),
  created_at    timestamptz NOT NULL DEFAULT now(),
  UNIQUE (request_id, supplier_id),
  FOREIGN KEY (tenant_id, request_id) REFERENCES supply_request (tenant_id, id) ON DELETE CASCADE
);

-- A joint purchase, opened by the platform.
CREATE TABLE group_lot (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  supplier_id   uuid NOT NULL REFERENCES supplier_account (id) ON DELETE CASCADE,
  item          text NOT NULL CHECK (length(item) BETWEEN 1 AND 80),
  kind          text NOT NULL CHECK (kind IN ('mass', 'volume', 'unit')),
  pack_milli    bigint NOT NULL CHECK (pack_milli > 0),
  price_cents   bigint NOT NULL CHECK (price_cents > 0),
  min_packs     integer NOT NULL CHECK (min_packs > 0),
  closes_at     timestamptz NOT NULL,
  pickup        text NOT NULL CHECK (length(pickup) BETWEEN 1 AND 300),
  terms         text NOT NULL CHECK (length(terms) BETWEEN 1 AND 2000),
  status        text NOT NULL DEFAULT 'OPEN' CHECK (status IN ('OPEN', 'MET', 'NOT_MET', 'CANCELLED')),
  created_at    timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, UPDATE ON group_lot TO mc_app;
GRANT SELECT, INSERT, UPDATE ON group_lot TO mc_platform;

CREATE TABLE group_pledge (
  tenant_id   uuid NOT NULL REFERENCES tenant (id),
  lot_id      uuid NOT NULL REFERENCES group_lot (id) ON DELETE CASCADE,
  packs       integer NOT NULL CHECK (packs BETWEEN 1 AND 100000),
  -- The terms the shop read when it joined.
  terms_hash  text NOT NULL CHECK (length(terms_hash) = 64),
  status      text NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'CANCELLED')),
  approved_by uuid NOT NULL,
  approved_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (tenant_id, lot_id)
);

DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['supply_request', 'supply_quote', 'group_pledge'] LOOP
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('ALTER TABLE %I FORCE ROW LEVEL SECURITY', t);
    EXECUTE format($p$CREATE POLICY tenant_isolation ON %I
      USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
      WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)$p$, t);
    EXECUTE format('GRANT SELECT, INSERT, UPDATE ON %I TO mc_app', t);
    EXECUTE format('GRANT SELECT, DELETE ON %I TO mc_eraser', t);
  END LOOP;
END $$;

-- The supplier's side: open requests of its state and the ones it quoted; its own quotes; the pledges of its lots.
CREATE POLICY supplier_reads ON supply_request FOR SELECT TO mc_app USING (
  EXISTS (SELECT 1 FROM supplier_account s WHERE s.id = NULLIF(current_setting('app.supplier_id', true), '')::uuid
    AND s.status = 'APPROVED'
    AND (supply_request.status = 'OPEN' AND supply_request.uf = s.uf
      OR EXISTS (SELECT 1 FROM supply_quote q WHERE q.request_id = supply_request.id AND q.supplier_id = s.id))));
CREATE POLICY supplier_own ON supply_quote TO mc_app
  USING (supplier_id = NULLIF(current_setting('app.supplier_id', true), '')::uuid)
  WITH CHECK (supplier_id = NULLIF(current_setting('app.supplier_id', true), '')::uuid);
CREATE POLICY supplier_lots ON group_pledge FOR SELECT TO mc_app USING (
  EXISTS (SELECT 1 FROM group_lot l WHERE l.id = group_pledge.lot_id
    AND l.supplier_id = NULLIF(current_setting('app.supplier_id', true), '')::uuid));
