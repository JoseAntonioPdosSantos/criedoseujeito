-- O custo de um pedido no momento em que a loja o confirmou (decisão 0034, entrega 5). Uma linha por pedido,
-- gravada uma vez e nunca alterada: o custo de hoje não reescreve a venda de ontem. O pedido em si
-- (customer_order) não muda. Guarda o que é preciso para refazer as contas depois: preço dos produtos, custo
-- por linha, estado, versão do cardápio e a política da loja que valia. Pedidos confirmados antes desta
-- tabela não têm linha: o custo daquele dia não é conhecido e não se inventa.
CREATE TABLE order_cost_snapshot (
  tenant_id       uuid NOT NULL REFERENCES tenant (id),
  order_id        uuid NOT NULL,
  state           text NOT NULL CHECK (state IN ('complete', 'partial', 'unavailable')),
  price_cents     bigint NOT NULL CHECK (price_cents >= 0),   -- só os produtos, sem a entrega
  delivery_cents  bigint NOT NULL DEFAULT 0 CHECK (delivery_cents >= 0),
  cost_micro      bigint CHECK (cost_micro >= 0),             -- vazio quando nada se sabe; parcial é só o que se sabe
  variable_bps    integer NOT NULL CHECK (variable_bps BETWEEN 0 AND 9000),
  fixed_cents     bigint NOT NULL CHECK (fixed_cents >= 0),
  policy_saved    boolean NOT NULL,
  catalog_version integer NOT NULL,
  detail          jsonb NOT NULL,
  computed_at     timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (tenant_id, order_id),
  FOREIGN KEY (tenant_id, order_id) REFERENCES customer_order (tenant_id, id),
  CHECK (state <> 'complete' OR cost_micro IS NOT NULL),
  CHECK (state <> 'unavailable' OR cost_micro IS NULL)
);

ALTER TABLE order_cost_snapshot ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_cost_snapshot FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON order_cost_snapshot
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);

-- Só inclusão: nem alterar nem apagar.
GRANT SELECT, INSERT ON order_cost_snapshot TO mc_app;
