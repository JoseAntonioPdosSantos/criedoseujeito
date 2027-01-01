-- Cotações montadas por um assistente (decisão 0067): um rascunho curto, sem dado pessoal, que não reserva nada. A
-- pessoa revisa na loja e faz o pedido pelo caminho de sempre. Só acrescenta.
CREATE TABLE commerce_quote (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id        uuid NOT NULL REFERENCES tenant (id),
  token_hash       bytea NOT NULL UNIQUE,
  idempotency_hash bytea NOT NULL,
  request_hash     bytea NOT NULL,
  catalog_version  integer NOT NULL,
  request          jsonb NOT NULL,
  total_cents      bigint NOT NULL CHECK (total_cents >= 0),
  partial          boolean NOT NULL,
  status           text NOT NULL DEFAULT 'LINK_ISSUED' CHECK (status IN ('LINK_ISSUED', 'REVIEWED', 'CONFIRMED')),
  created_at       timestamptz NOT NULL DEFAULT now(),
  expires_at       timestamptz NOT NULL,
  reviewed_at      timestamptz,
  order_id         uuid,
  UNIQUE (tenant_id, idempotency_hash),
  UNIQUE (tenant_id, order_id)
);
CREATE INDEX commerce_quote_open ON commerce_quote (tenant_id, expires_at);
ALTER TABLE commerce_quote ENABLE ROW LEVEL SECURITY;
ALTER TABLE commerce_quote FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON commerce_quote
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);
GRANT SELECT, INSERT, UPDATE, DELETE ON commerce_quote TO mc_app;
GRANT SELECT, DELETE ON commerce_quote TO mc_eraser;
-- Mudanças pedidas por assistentes também saem com o tempo.
GRANT DELETE ON mcp_action TO mc_app;
