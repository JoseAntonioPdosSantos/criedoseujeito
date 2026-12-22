-- Importação da loja por um agente externo (decisão 0037), entrega A: a chave de importação e a área de espera das
-- fotos. Aditiva: nada do que existe muda de lugar nem de conteúdo.

-- Quem gravou, quando foi uma chave de importação (e não uma pessoa): o ator fica vazio e a chave é identificada aqui.
-- A chave entra nesta tabela mais abaixo, por isso a coluna é criada sem a restrição e ela é acrescentada depois.
ALTER TABLE audit_log ADD COLUMN via_import_key uuid;

-- A chave de importação. Só o hash do segredo é guardado. É emitida pela plataforma, vale poucas horas e é de uma loja
-- só. A tabela não tem segurança por linha porque é procurada pelo hash, antes de se saber qual é a loja (como link_route);
-- o que ela guarda não permite usar a chave. Uma única chave ativa por loja: emitir outra revoga a anterior.
CREATE TABLE import_key (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id    uuid NOT NULL REFERENCES tenant (id),
  token_hash   bytea NOT NULL UNIQUE,
  issued_by    uuid REFERENCES app_user (id),
  expires_at   timestamptz NOT NULL,
  revoked_at   timestamptz,
  last_used_at timestamptz,
  created_at   timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX import_key_one_active ON import_key (tenant_id) WHERE revoked_at IS NULL;

ALTER TABLE audit_log ADD CONSTRAINT audit_log_import_key FOREIGN KEY (via_import_key) REFERENCES import_key (id);

-- Fotos enviadas pelo agente e ainda não ligadas a um produto. Já saem processadas (recortadas, sem metadados) e
-- somem sozinhas depois do prazo (retenção).
CREATE TABLE import_photo (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id  uuid NOT NULL REFERENCES tenant (id),
  key_id     uuid NOT NULL REFERENCES import_key (id),
  content    bytea NOT NULL,
  width      integer NOT NULL CHECK (width > 0),
  height     integer NOT NULL CHECK (height > 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL
);
CREATE INDEX import_photo_tenant ON import_photo (tenant_id, expires_at);

ALTER TABLE import_photo ENABLE ROW LEVEL SECURITY;
ALTER TABLE import_photo FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON import_photo
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);

-- A aplicação lê a chave pelo hash e só marca o último uso. Emitir e revogar é da plataforma.
GRANT SELECT ON import_key TO mc_app;
GRANT UPDATE (last_used_at) ON import_key TO mc_app;
GRANT SELECT, INSERT ON import_key TO mc_platform;
GRANT UPDATE (revoked_at) ON import_key TO mc_platform;
GRANT SELECT, INSERT, DELETE ON import_photo TO mc_app;
