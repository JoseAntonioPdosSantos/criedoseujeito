-- Insumos e embalagens da empresa, com o custo de cada um (decisão 0034). O custo normalizado
-- (unit_cost_micro) é o custo por g, ml ou unidade em micro-reais (1e-6 R$), já considerando o
-- rendimento; é calculado pelo Go (internal/costing), nunca pelo banco. Insumo não se apaga: inativa-se,
-- para preservar o histórico e as fichas que vierem a usá-lo. O histórico é só de inclusão.
CREATE TABLE cost_ingredient (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id       uuid NOT NULL REFERENCES tenant (id),
  name            text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 80 AND name = btrim(name)),
  kind            text NOT NULL CHECK (kind IN ('mass', 'volume', 'unit')),
  purchase_unit   text NOT NULL CHECK (purchase_unit IN ('kg', 'g', 'L', 'ml', 'un')),
  pack_qty_milli  bigint NOT NULL CHECK (pack_qty_milli BETWEEN 1 AND 1000000000),
  price_cents     bigint NOT NULL CHECK (price_cents BETWEEN 0 AND 100000000),
  yield_bps       integer NOT NULL DEFAULT 10000 CHECK (yield_bps BETWEEN 1 AND 10000),
  unit_cost_micro bigint NOT NULL CHECK (unit_cost_micro >= 0),
  source          text NOT NULL DEFAULT '' CHECK (char_length(source) <= 80),
  valid_from      date NOT NULL,
  active          boolean NOT NULL DEFAULT true,
  revision        integer NOT NULL DEFAULT 1,
  created_at      timestamptz NOT NULL DEFAULT now(),
  updated_at      timestamptz NOT NULL DEFAULT now(),
  updated_by      uuid REFERENCES app_user (id),
  UNIQUE (tenant_id, id),
  CHECK ((kind = 'mass' AND purchase_unit IN ('kg', 'g'))
      OR (kind = 'volume' AND purchase_unit IN ('L', 'ml'))
      OR (kind = 'unit' AND purchase_unit = 'un'))
);
-- Dois insumos ativos não têm o mesmo nome (sem diferenciar maiúsculas).
CREATE UNIQUE INDEX cost_ingredient_name ON cost_ingredient (tenant_id, lower(name)) WHERE active;
CREATE INDEX cost_ingredient_list ON cost_ingredient (tenant_id, active, lower(name));

CREATE TABLE cost_ingredient_history (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id           uuid NOT NULL,
  ingredient_id       uuid NOT NULL,
  event               text NOT NULL CHECK (event IN ('created', 'cost', 'edited', 'deactivated', 'reactivated')),
  old_price_cents     bigint,
  new_price_cents     bigint NOT NULL,
  old_unit_cost_micro bigint,
  new_unit_cost_micro bigint NOT NULL,
  source              text NOT NULL DEFAULT '',
  valid_from          date NOT NULL,
  changed_by          uuid REFERENCES app_user (id),
  changed_at          timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (tenant_id, ingredient_id) REFERENCES cost_ingredient (tenant_id, id)
);
CREATE INDEX cost_ingredient_history_of ON cost_ingredient_history (tenant_id, ingredient_id, changed_at DESC);

ALTER TABLE cost_ingredient ENABLE ROW LEVEL SECURITY;
ALTER TABLE cost_ingredient FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON cost_ingredient
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);
ALTER TABLE cost_ingredient_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE cost_ingredient_history FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON cost_ingredient_history
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);

-- Sem DELETE em nenhuma das duas, e o histórico não se altera.
GRANT SELECT, INSERT, UPDATE ON cost_ingredient TO mc_app;
GRANT SELECT, INSERT ON cost_ingredient_history TO mc_app;
