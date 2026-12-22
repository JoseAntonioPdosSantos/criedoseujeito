-- Consumo por atributo e configuração de referência (decisão 0034, entrega 3B).
-- Consumo diz quanto da ficha de uma opção vai em um produto: a quantidade destinada ao atributo, em que
-- base (por produto, por kg do produto ou por unidade escolhida) e como se divide entre as opções
-- escolhidas (igual, proporcional, quantidade fixa por opção, integral). Sem linha, a ficha entra inteira.
-- Nada se apaga: a linha é alterada e cada versão fica no histórico. Quem calcula é o Go.
CREATE TABLE cost_consumption (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id    uuid NOT NULL REFERENCES tenant (id),
  product_id   text NOT NULL CHECK (product_id <> '' AND char_length(product_id) <= 80),
  attr_id      text NOT NULL CHECK (attr_id <> '' AND char_length(attr_id) <= 80),
  basis        text NOT NULL CHECK (basis IN ('sheet', 'product', 'kg', 'option_qty')),
  strategy     text NOT NULL DEFAULT 'equal' CHECK (strategy IN ('equal', 'proportional', 'fixed', 'integral')),
  amount_milli bigint CHECK (amount_milli BETWEEN 1 AND 1000000000),
  unit         text NOT NULL DEFAULT '' CHECK (unit IN ('', 'kg', 'g', 'L', 'ml', 'un')),
  options      jsonb NOT NULL DEFAULT '[]' CHECK (jsonb_typeof(options) = 'array' AND jsonb_array_length(options) <= 200),
  revision     integer NOT NULL DEFAULT 1,
  updated_at   timestamptz NOT NULL DEFAULT now(),
  updated_by   uuid REFERENCES app_user (id),
  UNIQUE (tenant_id, product_id, attr_id)
);

CREATE TABLE cost_consumption_history (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id   uuid NOT NULL,
  product_id  text NOT NULL,
  attr_id     text NOT NULL,
  revision    integer NOT NULL,
  snapshot    jsonb NOT NULL,
  changed_by  uuid REFERENCES app_user (id),
  changed_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX cost_consumption_history_of ON cost_consumption_history (tenant_id, product_id, attr_id, changed_at DESC);

-- A configuração de referência de um produto: o modelo predefinido cujo custo a aba mostra.
CREATE TABLE cost_reference (
  tenant_id  uuid NOT NULL REFERENCES tenant (id),
  product_id text NOT NULL CHECK (product_id <> '' AND char_length(product_id) <= 80),
  preset_id  text NOT NULL CHECK (preset_id <> '' AND char_length(preset_id) <= 80),
  updated_at timestamptz NOT NULL DEFAULT now(),
  updated_by uuid REFERENCES app_user (id),
  PRIMARY KEY (tenant_id, product_id)
);

ALTER TABLE cost_consumption ENABLE ROW LEVEL SECURITY;
ALTER TABLE cost_consumption FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON cost_consumption
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);
ALTER TABLE cost_consumption_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE cost_consumption_history FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON cost_consumption_history
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);
ALTER TABLE cost_reference ENABLE ROW LEVEL SECURITY;
ALTER TABLE cost_reference FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON cost_reference
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);

GRANT SELECT, INSERT, UPDATE ON cost_consumption TO mc_app;
GRANT SELECT, INSERT ON cost_consumption_history TO mc_app;
GRANT SELECT, INSERT, UPDATE ON cost_reference TO mc_app;
