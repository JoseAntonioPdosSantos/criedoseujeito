-- O link de teste (decisão 0055): um endereço temporário para alguém ver a loja ainda privada. Só o
-- resumo do segredo é guardado; há um por loja, e criar outro derruba o anterior.
CREATE TABLE test_link (
  tenant_id   uuid PRIMARY KEY REFERENCES tenant (id),
  token_hash  bytea NOT NULL,
  expires_at  timestamptz NOT NULL,
  created_by  uuid NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE test_link ENABLE ROW LEVEL SECURITY;
ALTER TABLE test_link FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON test_link
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);
GRANT SELECT, INSERT, UPDATE, DELETE ON test_link TO mc_app;
GRANT SELECT, DELETE ON test_link TO mc_eraser;
