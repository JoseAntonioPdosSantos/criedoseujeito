-- Política de rentabilidade da loja (decisão 0034, entrega 4): o que o simulador de preço usa além do custo.
-- Taxas e perdas sobre a venda (cartão, comissão, quebra), rateio de custos fixos por venda e as metas de CMV e
-- de margem. Uma linha por empresa; cada versão fica no histórico. Quem calcula é o Go.
CREATE TABLE cost_policy (
  tenant_id        uuid PRIMARY KEY REFERENCES tenant (id),
  variable_bps     integer NOT NULL DEFAULT 0 CHECK (variable_bps BETWEEN 0 AND 9000),
  fixed_cents      bigint NOT NULL DEFAULT 0 CHECK (fixed_cents BETWEEN 0 AND 100000000),
  target_cmv_bps   integer CHECK (target_cmv_bps BETWEEN 1 AND 10000),
  target_margin_bps integer CHECK (target_margin_bps BETWEEN 0 AND 9500),
  revision         integer NOT NULL DEFAULT 1,
  updated_at       timestamptz NOT NULL DEFAULT now(),
  updated_by       uuid REFERENCES app_user (id)
);

CREATE TABLE cost_policy_history (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id  uuid NOT NULL,
  revision   integer NOT NULL,
  snapshot   jsonb NOT NULL,
  changed_by uuid REFERENCES app_user (id),
  changed_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX cost_policy_history_of ON cost_policy_history (tenant_id, changed_at DESC);

ALTER TABLE cost_policy ENABLE ROW LEVEL SECURITY;
ALTER TABLE cost_policy FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON cost_policy
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);
ALTER TABLE cost_policy_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE cost_policy_history FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON cost_policy_history
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);

GRANT SELECT, INSERT, UPDATE ON cost_policy TO mc_app;
GRANT SELECT, INSERT ON cost_policy_history TO mc_app;
