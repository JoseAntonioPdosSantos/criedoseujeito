-- Fechamento gerencial de CMV por período (decisão 0034, entrega 6). O sistema não controla estoque: quem fecha
-- informa o valor do estoque no começo, as compras do período e o estoque no fim. O CMV real sai dessa conta; o
-- teórico, dos pedidos (custo guardado em cada um). Os dois são calculados na leitura; aqui só ficam os três valores
-- digitados, o período e a observação. Cada versão fica no histórico (só inclusão).
CREATE TABLE cost_closing (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id       uuid NOT NULL REFERENCES tenant (id),
  period_from     date NOT NULL,
  period_to       date NOT NULL,
  opening_cents   bigint NOT NULL CHECK (opening_cents BETWEEN 0 AND 10000000000),
  purchases_cents bigint NOT NULL CHECK (purchases_cents BETWEEN 0 AND 10000000000),
  closing_cents   bigint NOT NULL CHECK (closing_cents BETWEEN 0 AND 10000000000),
  note            text NOT NULL DEFAULT '' CHECK (length(note) <= 300),
  revision        integer NOT NULL DEFAULT 1,
  created_at      timestamptz NOT NULL DEFAULT now(),
  created_by      uuid REFERENCES app_user (id),
  updated_at      timestamptz NOT NULL DEFAULT now(),
  updated_by      uuid REFERENCES app_user (id),
  CHECK (period_to >= period_from),
  CHECK (opening_cents + purchases_cents >= closing_cents),
  UNIQUE (tenant_id, id)
);
CREATE INDEX cost_closing_period ON cost_closing (tenant_id, period_from DESC);

CREATE TABLE cost_closing_history (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id  uuid NOT NULL,
  closing_id uuid NOT NULL,
  revision   integer NOT NULL,
  snapshot   jsonb NOT NULL,
  changed_by uuid REFERENCES app_user (id),
  changed_at timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (tenant_id, closing_id) REFERENCES cost_closing (tenant_id, id)
);
CREATE INDEX cost_closing_history_of ON cost_closing_history (tenant_id, closing_id, changed_at DESC);

ALTER TABLE cost_closing ENABLE ROW LEVEL SECURITY;
ALTER TABLE cost_closing FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON cost_closing
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);
ALTER TABLE cost_closing_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE cost_closing_history FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON cost_closing_history
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);

GRANT SELECT, INSERT, UPDATE ON cost_closing TO mc_app;
GRANT SELECT, INSERT ON cost_closing_history TO mc_app;
