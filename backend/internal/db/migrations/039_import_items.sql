-- Importação da loja por um agente externo (decisão 0037), entrega B: o registro do que cada importação fez e a
-- lembrança de cada produto importado. Aditiva: nada do que existe muda de lugar nem de conteúdo.

-- Um lote por chamada que grava. Serve ao status e à auditoria; não tem texto de cliente.
CREATE TABLE import_batch (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id  uuid NOT NULL REFERENCES tenant (id),
  key_id     uuid NOT NULL REFERENCES import_key (id),
  kind       text NOT NULL CHECK (kind IN ('products')),
  summary    jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX import_batch_tenant ON import_batch (tenant_id, created_at DESC);

-- O que a importação fez de cada produto: o resumo (hash) do conteúdo gravado e o da foto. Numa nova importação do
-- mesmo item, produto igual ao gravado pode ser atualizado; produto diferente foi editado pela loja e fica como está.
CREATE TABLE import_item (
  tenant_id    uuid NOT NULL REFERENCES tenant (id),
  ref          text NOT NULL CHECK (ref ~ '^[a-z0-9-]{1,40}$'),
  product_id   text NOT NULL,
  content_hash text NOT NULL,
  photo_hash   text NOT NULL DEFAULT '',
  batch_id     uuid NOT NULL REFERENCES import_batch (id),
  created_at   timestamptz NOT NULL DEFAULT now(),
  updated_at   timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (tenant_id, ref)
);

ALTER TABLE import_batch ENABLE ROW LEVEL SECURITY;
ALTER TABLE import_batch FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON import_batch
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);

ALTER TABLE import_item ENABLE ROW LEVEL SECURITY;
ALTER TABLE import_item FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON import_item
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);

GRANT SELECT, INSERT ON import_batch TO mc_app;
GRANT SELECT, INSERT, UPDATE ON import_item TO mc_app;
