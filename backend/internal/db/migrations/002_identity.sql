-- Tabelas globais: são consultadas antes de existir um tenant no contexto.
-- Guardam só dados de acesso, nunca dados de cliente final.

CREATE TABLE app_user (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email         citext NOT NULL UNIQUE,
  password_hash text NOT NULL,
  status        text NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'DISABLED')),
  created_at    timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE tenant (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug         text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' AND length(slug) <= 60),
  display_name text NOT NULL CHECK (length(display_name) BETWEEN 1 AND 80),
  status       text NOT NULL DEFAULT 'PENDENTE'
               CHECK (status IN ('PENDENTE', 'ATIVA', 'REJEITADA', 'SUSPENSA', 'ENCERRADA')),
  timezone     text NOT NULL DEFAULT 'America/Sao_Paulo',
  currency     char(3) NOT NULL DEFAULT 'BRL',
  created_at   timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE membership (
  user_id    uuid NOT NULL REFERENCES app_user (id),
  tenant_id  uuid NOT NULL REFERENCES tenant (id),
  role       text NOT NULL CHECK (role IN ('OWNER', 'ATTENDANT', 'PRODUCTION')),
  status     text NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'REVOKED')),
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, tenant_id)
);
CREATE INDEX membership_tenant ON membership (tenant_id);

-- Só o hash do token fica no banco.
CREATE TABLE staff_session (
  token_hash   bytea PRIMARY KEY,
  user_id      uuid NOT NULL,
  tenant_id    uuid NOT NULL,
  created_at   timestamptz NOT NULL DEFAULT now(),
  last_seen_at timestamptz NOT NULL DEFAULT now(),
  expires_at   timestamptz NOT NULL,
  FOREIGN KEY (user_id, tenant_id) REFERENCES membership (user_id, tenant_id) ON DELETE CASCADE
);
CREATE INDEX staff_session_member ON staff_session (user_id, tenant_id);

GRANT SELECT ON app_user, tenant, membership TO mc_app;
GRANT UPDATE (display_name) ON tenant TO mc_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON staff_session TO mc_app;
