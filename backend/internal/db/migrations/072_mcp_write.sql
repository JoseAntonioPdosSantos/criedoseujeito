-- Mudanças pedidas por um assistente (decisão 0067): preparadas, aprovadas por uma pessoa no sistema e só então
-- executadas. Nada muda sem as três etapas. Só acrescenta.
CREATE TABLE mcp_action (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id        uuid NOT NULL REFERENCES tenant (id),
  grant_id         uuid NOT NULL,
  user_id          uuid NOT NULL,
  client_id        text NOT NULL,
  tool             text NOT NULL,
  scope            text NOT NULL,
  args             jsonb NOT NULL,
  preview          jsonb NOT NULL,
  -- Do que a mudança dependia quando foi preparada: se mudar, ela não é feita.
  version          text NOT NULL,
  status           text NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'APPROVED', 'REFUSED', 'EXECUTED')),
  created_at       timestamptz NOT NULL DEFAULT now(),
  expires_at       timestamptz NOT NULL,
  decided_at       timestamptz,
  executed_at      timestamptz,
  idempotency_hash bytea,
  result           jsonb
);
CREATE UNIQUE INDEX mcp_action_once ON mcp_action (tenant_id, grant_id, idempotency_hash) WHERE idempotency_hash IS NOT NULL;
CREATE INDEX mcp_action_shop ON mcp_action (tenant_id, created_at DESC);
ALTER TABLE mcp_action ENABLE ROW LEVEL SECURITY;
ALTER TABLE mcp_action FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON mcp_action
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);
GRANT SELECT, INSERT, UPDATE ON mcp_action TO mc_app;
GRANT SELECT, DELETE ON mcp_action TO mc_eraser;
