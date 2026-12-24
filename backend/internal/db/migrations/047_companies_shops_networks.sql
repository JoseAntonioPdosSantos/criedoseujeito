-- Uma pessoa, várias lojas; empresas, equipe, convites, limites e redes de franquia (decisão 0043). Só acrescenta:
-- a loja (tenant) continua sendo a fronteira de isolamento, e nenhuma linha de operação muda.

-- A empresa que opera lojas: agrupa, não isola e não dá acesso à operação.
CREATE TABLE company (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kind       text NOT NULL DEFAULT '' CHECK (kind IN ('', 'PF', 'PJ')),
  name       text NOT NULL CHECK (length(name) BETWEEN 1 AND 120),
  -- Os 8 primeiros caracteres do CNPJ. Informativo: nunca autoriza nada.
  root_cnpj  text NOT NULL DEFAULT '' CHECK (root_cnpj ~ '^([0-9A-Z]{8})?$'),
  -- A representação comprovada por uma pessoa da plataforma.
  representation_proved_at timestamptz,
  created_by uuid REFERENCES app_user (id),
  created_at timestamptz NOT NULL DEFAULT now()
);

-- O estabelecimento (CNPJ completo) de uma empresa. O mesmo CNPJ pode aparecer em empresas diferentes, porque o que
-- a pessoa digita não prova nada: a repetição vai para análise, sem juntar ninguém.
CREATE TABLE company_establishment (
  company_id uuid NOT NULL REFERENCES company (id),
  cnpj       text NOT NULL CHECK (cnpj ~ '^[0-9A-Z]{14}$'),
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (company_id, cnpj)
);

-- OWNER administra a empresa e abre lojas nela; MANAGER vê a lista e o resumo. Nenhum dos dois entra na operação de
-- uma loja: para isso é preciso um vínculo da própria loja (membership).
CREATE TABLE company_member (
  company_id uuid NOT NULL REFERENCES company (id),
  user_id    uuid NOT NULL REFERENCES app_user (id),
  role       text NOT NULL CHECK (role IN ('OWNER', 'MANAGER')),
  status     text NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'REVOKED')),
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (company_id, user_id)
);
CREATE INDEX company_member_user ON company_member (user_id);

ALTER TABLE tenant
  ADD COLUMN company_id uuid,
  -- Como a pessoa distingue unidades de mesmo nome ("Centro", "Norte").
  ADD COLUMN unit_label text NOT NULL DEFAULT '' CHECK (length(unit_label) <= 60);

-- Cada loja que já existe fica na própria empresa: sem prova de vínculo, nada é agrupado.
UPDATE tenant SET company_id = gen_random_uuid();
INSERT INTO company (id, kind, name, root_cnpj, representation_proved_at, created_at)
SELECT t.company_id, t.kind, left(t.display_name, 120), coalesce(left(c.cnpj, 8), ''), t.representation_proved_at, t.created_at
FROM tenant t LEFT JOIN company_claim c ON c.tenant_id = t.id;
ALTER TABLE tenant ADD CONSTRAINT tenant_company FOREIGN KEY (company_id) REFERENCES company (id);
CREATE INDEX tenant_company_id ON tenant (company_id);
INSERT INTO company_establishment (company_id, cnpj)
SELECT t.company_id, c.cnpj FROM company_claim c JOIN tenant t ON t.id = c.tenant_id;
INSERT INTO company_member (company_id, user_id, role)
SELECT t.company_id, m.user_id, 'OWNER' FROM membership m JOIN tenant t ON t.id = m.tenant_id
WHERE m.role = 'OWNER' AND m.status = 'ACTIVE';
UPDATE company c SET created_by = (SELECT user_id FROM company_member m WHERE m.company_id = c.id ORDER BY m.created_at, m.user_id LIMIT 1);

-- A identidade comprovada é da pessoa, não de uma loja.
ALTER TABLE account_identity ADD COLUMN identity_proved_at timestamptz;
INSERT INTO account_identity (user_id, identity_proved_at)
SELECT m.user_id, min(t.identity_proved_at) FROM membership m JOIN tenant t ON t.id = m.tenant_id
WHERE m.role = 'OWNER' AND m.status = 'ACTIVE' AND t.identity_proved_at IS NOT NULL GROUP BY m.user_id
ON CONFLICT (user_id) DO UPDATE SET identity_proved_at = excluded.identity_proved_at;

-- A sessão passa a ser da pessoa. tenant_id fica só como a loja em que ela entra quando não pede outra; o acesso a
-- cada loja é conferido no vínculo, a cada requisição.
ALTER TABLE staff_session DROP CONSTRAINT staff_session_user_id_tenant_id_fkey;
ALTER TABLE staff_session ALTER COLUMN tenant_id DROP NOT NULL;
ALTER TABLE staff_session ADD CONSTRAINT staff_session_user FOREIGN KEY (user_id) REFERENCES app_user (id) ON DELETE CASCADE;
-- A última loja escolhida, só como conveniência de entrada.
ALTER TABLE app_user ADD COLUMN last_tenant_id uuid REFERENCES tenant (id) ON DELETE SET NULL;

-- Convites: para a equipe de uma loja ou empresa, para entrar numa rede e para receber a propriedade de uma loja.
-- Só o hash do código fica no banco; uso único, com prazo e revogável.
CREATE TABLE invitation (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  token_hash  bytea NOT NULL UNIQUE,
  kind        text NOT NULL CHECK (kind IN ('SHOP', 'COMPANY', 'NETWORK', 'TRANSFER')),
  tenant_id   uuid REFERENCES tenant (id),
  company_id  uuid REFERENCES company (id),
  network_id  uuid,
  email       citext NOT NULL,
  role        text NOT NULL DEFAULT '',
  created_by  uuid NOT NULL REFERENCES app_user (id),
  created_at  timestamptz NOT NULL DEFAULT now(),
  expires_at  timestamptz NOT NULL,
  -- Enviado pelo sistema ao e-mail: só então o convite serve para criar uma conta nova.
  mailed      boolean NOT NULL DEFAULT false,
  accepted_at timestamptz,
  accepted_by uuid REFERENCES app_user (id),
  declined_at timestamptz,
  revoked_at  timestamptz
);
CREATE INDEX invitation_email ON invitation (email) WHERE accepted_at IS NULL AND declined_at IS NULL AND revoked_at IS NULL;

-- Uma repetição do pedido de criar loja (rede instável, duplo toque) devolve a mesma loja.
CREATE TABLE shop_creation (
  user_id    uuid NOT NULL REFERENCES app_user (id),
  key        text NOT NULL CHECK (length(key) BETWEEN 8 AND 64),
  tenant_id  uuid NOT NULL REFERENCES tenant (id),
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, key)
);

-- Regras comerciais ajustáveis pela administração, sempre com versão: nada é reescrito.
CREATE TABLE org_policy (
  kind       text NOT NULL CHECK (kind IN ('LIMITS', 'DISCOUNT')),
  version    integer NOT NULL,
  value      jsonb NOT NULL,
  created_by uuid REFERENCES app_user (id),
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (kind, version)
);
-- Quantas lojas uma pessoa pode ter, sendo responsável. Sugestão inicial, editável.
INSERT INTO org_policy (kind, version, value) VALUES ('LIMITS', 1, '{"unverified":1,"person":2,"company":5}');

-- Limite autorizado para uma pessoa, acima (ou abaixo) do padrão.
CREATE TABLE shop_limit_grant (
  user_id    uuid PRIMARY KEY REFERENCES app_user (id),
  max_shops  integer NOT NULL CHECK (max_shops BETWEEN 0 AND 1000),
  note       text NOT NULL CHECK (length(note) <= 300),
  granted_by uuid NOT NULL REFERENCES app_user (id),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE shop_limit_request (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    uuid NOT NULL REFERENCES app_user (id),
  reason     text NOT NULL CHECK (length(reason) BETWEEN 5 AND 500),
  status     text NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED')),
  answer     text NOT NULL DEFAULT '' CHECK (length(answer) <= 300),
  decided_by uuid REFERENCES app_user (id),
  created_at timestamptz NOT NULL DEFAULT now(),
  decided_at timestamptz
);
CREATE UNIQUE INDEX shop_limit_request_pending ON shop_limit_request (user_id) WHERE status = 'PENDING';

-- Rede de franquia: vínculo comercial entre quem tem a marca e lojas de outros operadores. Não é empresa, não é
-- tenant e não dá acesso a nada da operação.
CREATE TABLE franchise_network (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id   uuid NOT NULL REFERENCES company (id),
  name         text NOT NULL CHECK (length(name) BETWEEN 2 AND 80),
  status       text NOT NULL DEFAULT 'REQUESTED' CHECK (status IN ('REQUESTED', 'ACTIVE', 'REJECTED', 'REVOKED')),
  evidence     text NOT NULL DEFAULT '' CHECK (length(evidence) <= 1000),
  answer       text NOT NULL DEFAULT '' CHECK (length(answer) <= 300),
  requested_by uuid NOT NULL REFERENCES app_user (id),
  decided_by   uuid REFERENCES app_user (id),
  created_at   timestamptz NOT NULL DEFAULT now(),
  decided_at   timestamptz
);
ALTER TABLE invitation ADD CONSTRAINT invitation_network FOREIGN KEY (network_id) REFERENCES franchise_network (id);

CREATE TABLE franchise_link (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  network_id  uuid NOT NULL REFERENCES franchise_network (id),
  tenant_id   uuid NOT NULL REFERENCES tenant (id),
  status      text NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'REVOKED')),
  accepted_by uuid NOT NULL REFERENCES app_user (id),
  created_at  timestamptz NOT NULL DEFAULT now(),
  ended_at    timestamptz,
  ended_by    uuid REFERENCES app_user (id),
  end_reason  text NOT NULL DEFAULT '' CHECK (length(end_reason) <= 300)
);
CREATE UNIQUE INDEX franchise_link_active ON franchise_link (network_id, tenant_id) WHERE status = 'ACTIVE';
CREATE INDEX franchise_link_shop ON franchise_link (tenant_id);

-- Só o papel da plataforma escreve estas tabelas, depois de o servidor conferir quem pede. A API de uma loja ou de um
-- cliente, no papel comum, não as lê.
GRANT SELECT, INSERT, UPDATE ON company, company_establishment, company_member, invitation, shop_limit_grant,
  shop_limit_request, franchise_network, franchise_link, account_identity TO mc_platform;
GRANT SELECT, INSERT ON shop_creation, org_policy TO mc_platform;
GRANT UPDATE (company_id, unit_label, identity_proved_at, representation_proved_at, review_note) ON tenant TO mc_platform;
GRANT UPDATE (role, status) ON membership TO mc_platform;
-- A transferência de uma loja tira do cadastro o que identificava o responsável anterior.
GRANT UPDATE (document, legal_name, responsible_name, contact_email, contact_phone, whatsapp_e164, instagram_username,
  instagram_enabled, address_zip, address_street, address_number, address_complement, address_district, address_public,
  updated_at) ON store_profile TO mc_platform;
GRANT SELECT, UPDATE (revoked_at) ON import_key TO mc_platform;
GRANT UPDATE (last_tenant_id) ON app_user TO mc_app, mc_platform;
GRANT SELECT, DELETE ON staff_session TO mc_platform;
-- Numa transferência de propriedade o CNPJ do antigo responsável deixa de valer para a loja; as consultas ficam.
GRANT DELETE ON company_claim TO mc_platform;
