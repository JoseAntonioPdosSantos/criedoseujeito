-- Acesso de assistentes pelo protocolo MCP (decisão 0066): aplicativos registrados pela plataforma, consentimento
-- por loja, credenciais curtas e revogáveis, desligamento imediato e trilha. Só acrescenta: o programa anterior
-- roda sobre isto.

-- Aplicativos que podem pedir acesso. Só a plataforma registra (ferramentas mcp-client).
CREATE TABLE mcp_client (
  id            text PRIMARY KEY CHECK (length(id) BETWEEN 16 AND 64),
  name          text NOT NULL CHECK (length(name) BETWEEN 1 AND 80),
  redirect_uris text[] NOT NULL CHECK (cardinality(redirect_uris) BETWEEN 1 AND 5),
  created_at    timestamptz NOT NULL DEFAULT now(),
  disabled_at   timestamptz
);
GRANT SELECT ON mcp_client TO mc_app;
GRANT SELECT, INSERT, UPDATE ON mcp_client TO mc_platform;

-- Desligamento imediato: tudo, uma loja, um aplicativo ou uma ferramenta.
CREATE TABLE mcp_block (
  kind       text NOT NULL CHECK (kind IN ('ALL', 'SHOP', 'CLIENT', 'TOOL')),
  value      text NOT NULL DEFAULT '' CHECK (length(value) <= 64),
  reason     text NOT NULL DEFAULT '' CHECK (length(reason) <= 200),
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (kind, value)
);
GRANT SELECT ON mcp_block TO mc_app;
GRANT SELECT, INSERT, DELETE ON mcp_block TO mc_platform;

-- O que uma pessoa autorizou, para um aplicativo, numa loja.
CREATE TABLE mcp_grant (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id    uuid NOT NULL,
  user_id      uuid NOT NULL,
  client_id    text NOT NULL REFERENCES mcp_client (id),
  scopes       text[] NOT NULL CHECK (cardinality(scopes) BETWEEN 1 AND 32),
  resource     text NOT NULL CHECK (length(resource) <= 300),
  created_at   timestamptz NOT NULL DEFAULT now(),
  expires_at   timestamptz NOT NULL,
  last_used_at timestamptz,
  revoked_at   timestamptz,
  revoked_by   uuid,
  revoke_reason text NOT NULL DEFAULT '' CHECK (length(revoke_reason) <= 60),
  UNIQUE (tenant_id, id),
  FOREIGN KEY (user_id, tenant_id) REFERENCES membership (user_id, tenant_id) ON DELETE CASCADE
);
CREATE INDEX mcp_grant_shop ON mcp_grant (tenant_id, created_at DESC);
ALTER TABLE mcp_grant ENABLE ROW LEVEL SECURITY;
ALTER TABLE mcp_grant FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON mcp_grant
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);
GRANT SELECT, INSERT, UPDATE ON mcp_grant TO mc_app;
GRANT SELECT, DELETE ON mcp_grant TO mc_eraser;

-- Códigos e tokens. A credencial chega sem loja, então a busca é global: só o resumo do segredo e para onde ele
-- leva, nunca dado de loja ou de cliente.
CREATE TABLE mcp_token (
  token_hash     bytea PRIMARY KEY CHECK (length(token_hash) = 32),
  kind           text NOT NULL CHECK (kind IN ('CODE', 'ACCESS', 'REFRESH')),
  grant_id       uuid NOT NULL REFERENCES mcp_grant (id) ON DELETE CASCADE,
  tenant_id      uuid NOT NULL,
  user_id        uuid NOT NULL,
  expires_at     timestamptz NOT NULL,
  used_at        timestamptz,
  code_challenge text NOT NULL DEFAULT '',
  redirect_uri   text NOT NULL DEFAULT ''
);
CREATE INDEX mcp_token_grant ON mcp_token (grant_id);
CREATE INDEX mcp_token_person ON mcp_token (user_id, tenant_id);
CREATE INDEX mcp_token_expires ON mcp_token (expires_at);
GRANT SELECT, INSERT, UPDATE, DELETE ON mcp_token TO mc_app;
GRANT SELECT, DELETE ON mcp_token TO mc_platform;

-- Quem consultou o quê. A aplicação só acrescenta; parâmetros são datas e números, nunca dados de cliente.
CREATE TABLE mcp_audit (
  id         bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  tenant_id  uuid NOT NULL REFERENCES tenant (id),
  at         timestamptz NOT NULL DEFAULT now(),
  user_id    uuid NOT NULL,
  client_id  text NOT NULL,
  grant_id   uuid NOT NULL,
  action     text NOT NULL CHECK (length(action) <= 80),
  outcome    text NOT NULL CHECK (length(outcome) <= 40),
  request_id text NOT NULL DEFAULT '' CHECK (length(request_id) <= 60),
  ms         integer NOT NULL DEFAULT 0,
  params     jsonb NOT NULL DEFAULT '{}'
);
CREATE INDEX mcp_audit_shop ON mcp_audit (tenant_id, at DESC);
ALTER TABLE mcp_audit ENABLE ROW LEVEL SECURITY;
ALTER TABLE mcp_audit FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON mcp_audit
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);
GRANT SELECT, INSERT ON mcp_audit TO mc_app;
