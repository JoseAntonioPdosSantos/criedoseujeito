-- Cadastro progressivo, entrega confirmada, avaliações e confiança (decisão 0042). Só acrescenta: lojas que já
-- existem continuam publicadas, com tipo desconhecido e sem nenhuma verificação inventada.

-- Publicação é separada da conta. published: a loja pediu e pode aparecer; blocked: a plataforma tirou do ar.
ALTER TABLE tenant
  ADD COLUMN kind      text NOT NULL DEFAULT '' CHECK (kind IN ('', 'PF', 'PJ')),
  ADD COLUMN published boolean NOT NULL DEFAULT true,
  ADD COLUMN blocked   boolean NOT NULL DEFAULT false,
  ADD COLUMN blocked_reason text NOT NULL DEFAULT '' CHECK (length(blocked_reason) <= 300);
GRANT UPDATE (kind, published) ON tenant TO mc_app;
GRANT UPDATE (kind, published, blocked, blocked_reason) ON tenant TO mc_platform;

-- Da pessoa (não da loja): contatos confirmados, identificação e aceite. O CPF fica cifrado; a marca (HMAC) só
-- serve para achar a mesma pessoa.
CREATE TABLE account_identity (
  user_id           uuid PRIMARY KEY REFERENCES app_user (id) ON DELETE CASCADE,
  full_name         text NOT NULL DEFAULT '' CHECK (length(full_name) <= 120),
  email_verified_at timestamptz,
  phone             text NOT NULL DEFAULT '' CHECK (phone ~ '^(\+[0-9]{10,15})?$'),
  phone_verified_at timestamptz,
  cpf_cipher        bytea,
  cpf_mac           bytea,
  terms_version     text NOT NULL DEFAULT '',
  terms_accepted_at timestamptz,
  updated_at        timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX account_identity_cpf ON account_identity (cpf_mac) WHERE cpf_mac IS NOT NULL;
CREATE INDEX account_identity_phone ON account_identity (phone) WHERE phone <> '';
GRANT SELECT, INSERT, UPDATE ON account_identity TO mc_app;
GRANT SELECT, INSERT, UPDATE ON account_identity TO mc_platform;

-- Códigos de confirmação de um contato, para uma finalidade e um assunto. Só o hash.
CREATE TABLE contact_challenge (
  purpose         text NOT NULL CHECK (purpose IN ('STAFF_PHONE', 'REVIEW', 'DELIVERY')),
  subject         text NOT NULL CHECK (length(subject) <= 100),
  destination_mac bytea NOT NULL,
  code_hash       bytea NOT NULL,
  attempts        integer NOT NULL DEFAULT 0,
  created_at      timestamptz NOT NULL DEFAULT now(),
  expires_at      timestamptz NOT NULL,
  PRIMARY KEY (purpose, subject)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON contact_challenge TO mc_app;

-- Consultas do CNPJ, com histórico do que mudou.
CREATE TABLE company_snapshot (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id  uuid NOT NULL REFERENCES tenant (id),
  cnpj       text NOT NULL CHECK (cnpj ~ '^[0-9A-Z]{14}$'),
  status     text NOT NULL,
  data       jsonb NOT NULL,
  source     text NOT NULL,
  official   boolean NOT NULL,
  fetched_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX company_snapshot_latest ON company_snapshot (tenant_id, fetched_at DESC);
-- O CNPJ de cada loja, sem nada da consulta: serve para achar repetições (que pedem análise, sem recusa) e para
-- saber de quem a consulta venceu.
CREATE TABLE company_claim (
  tenant_id  uuid PRIMARY KEY REFERENCES tenant (id),
  cnpj       text NOT NULL CHECK (cnpj ~ '^[0-9A-Z]{14}$'),
  checked_at timestamptz
);
CREATE INDEX company_claim_cnpj ON company_claim (cnpj);
GRANT SELECT, INSERT, UPDATE ON company_claim TO mc_app, mc_platform;

-- Ajustes da equipe da plataforma à relação entre CNAE e categoria comercial.
CREATE TABLE cnae_override (
  code       text NOT NULL CHECK (code ~ '^[0-9]{7}$'),
  category   text NOT NULL,
  allow      boolean NOT NULL,
  updated_by uuid NOT NULL REFERENCES app_user (id),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (code, category)
);
GRANT SELECT ON cnae_override TO mc_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON cnae_override TO mc_platform;

-- O que a loja declarou e o que o cliente respondeu são coisas separadas.
CREATE TABLE order_delivery (
  tenant_id   uuid NOT NULL,
  order_id    uuid NOT NULL,
  declared_at timestamptz,
  declared_by uuid REFERENCES app_user (id),
  answer      text NOT NULL DEFAULT '' CHECK (answer IN ('', 'RECEIVED', 'PROBLEM', 'NOT_RECEIVED')),
  answered_at timestamptz,
  -- LINK: só o endereço do pedido, que a loja também pode ter; EMAIL e PHONE: código recebido por um canal
  -- da plataforma, em um contato que não é o da loja.
  evidence    text NOT NULL DEFAULT '' CHECK (evidence IN ('', 'LINK', 'EMAIL', 'PHONE')),
  contact_mac bytea,
  comment     text NOT NULL DEFAULT '' CHECK (length(comment) <= 500),
  PRIMARY KEY (tenant_id, order_id),
  FOREIGN KEY (tenant_id, order_id) REFERENCES customer_order (tenant_id, id) ON DELETE CASCADE
);

CREATE TABLE review (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id    uuid NOT NULL REFERENCES tenant (id),
  scope        text NOT NULL CHECK (scope IN ('SHOP', 'PRODUCT')),
  origin       text NOT NULL CHECK (origin IN ('ORDER', 'EXTERNAL')),
  order_id     uuid,
  item         integer NOT NULL DEFAULT 0 CHECK (item >= 0),
  product_id   text NOT NULL DEFAULT '',
  product_name text NOT NULL DEFAULT '' CHECK (length(product_name) <= 120),
  options      jsonb NOT NULL DEFAULT '[]',
  rating       integer NOT NULL CHECK (rating BETWEEN 1 AND 5),
  aspects      jsonb NOT NULL DEFAULT '{}',
  comment      text NOT NULL DEFAULT '' CHECK (length(comment) <= 1000),
  display_name text NOT NULL CHECK (length(display_name) BETWEEN 1 AND 40),
  channel      text NOT NULL DEFAULT '' CHECK (channel IN ('', 'PRESENCIAL', 'WHATSAPP', 'REDES', 'OUTRO')),
  contact_mac  bytea,
  status       text NOT NULL CHECK (status IN ('PENDING', 'PUBLISHED', 'HIDDEN', 'REJECTED')),
  verified     boolean NOT NULL DEFAULT false,
  moderation_note text NOT NULL DEFAULT '' CHECK (length(moderation_note) <= 300),
  reply        text NOT NULL DEFAULT '' CHECK (length(reply) <= 1000),
  replied_at   timestamptz,
  replied_by   uuid REFERENCES app_user (id),
  edits        integer NOT NULL DEFAULT 0,
  created_at   timestamptz NOT NULL DEFAULT now(),
  updated_at   timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id, id),
  -- A avaliação externa não tem pedido nem produto.
  CHECK (origin = 'ORDER' AND order_id IS NOT NULL OR origin = 'EXTERNAL' AND order_id IS NULL AND scope = 'SHOP')
);
CREATE UNIQUE INDEX review_of_order ON review (tenant_id, order_id, scope, item) WHERE origin = 'ORDER';
CREATE INDEX review_recent ON review (tenant_id, created_at DESC);
CREATE INDEX review_product ON review (tenant_id, product_id) WHERE scope = 'PRODUCT';

CREATE TABLE review_report (
  tenant_id    uuid NOT NULL,
  review_id    uuid NOT NULL,
  reporter_mac bytea NOT NULL,
  reason       text NOT NULL,
  detail       text NOT NULL DEFAULT '' CHECK (length(detail) <= 500),
  from_shop    boolean NOT NULL DEFAULT false,
  created_at   timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (tenant_id, review_id, reporter_mac),
  FOREIGN KEY (tenant_id, review_id) REFERENCES review (tenant_id, id) ON DELETE CASCADE
);

-- Denúncia de uma loja. O contato é opcional e fica cifrado; quem denunciou acompanha por um código.
CREATE TABLE shop_complaint (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id      uuid NOT NULL REFERENCES tenant (id),
  order_id       uuid,
  reason         text NOT NULL,
  detail         text NOT NULL DEFAULT '' CHECK (length(detail) <= 1000),
  contact_cipher bytea,
  reporter_mac   bytea NOT NULL,
  follow_hash    bytea NOT NULL UNIQUE,
  status         text NOT NULL DEFAULT 'OPEN' CHECK (status IN ('OPEN', 'IN_REVIEW', 'RESOLVED', 'DISMISSED', 'CONTESTED')),
  resolution     text NOT NULL DEFAULT '' CHECK (length(resolution) <= 500),
  created_at     timestamptz NOT NULL DEFAULT now(),
  updated_at     timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX shop_complaint_open ON shop_complaint (tenant_id, status);

-- Movimento agregado por dia. A marca do visitante muda a cada dia e não identifica ninguém depois dele.
CREATE TABLE shop_visitor (
  tenant_id  uuid NOT NULL REFERENCES tenant (id),
  day        date NOT NULL,
  mac        bytea NOT NULL,
  visits     integer NOT NULL DEFAULT 1,
  customized boolean NOT NULL DEFAULT false,
  PRIMARY KEY (tenant_id, day, mac)
);

DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['company_snapshot', 'order_delivery', 'review', 'review_report', 'shop_complaint', 'shop_visitor'] LOOP
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('ALTER TABLE %I FORCE ROW LEVEL SECURITY', t);
    EXECUTE format($p$CREATE POLICY tenant_isolation ON %I
      USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
      WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)$p$, t);
  END LOOP;
END $$;
GRANT SELECT, INSERT ON company_snapshot, review_report TO mc_app;
GRANT SELECT, INSERT, UPDATE ON order_delivery, review, shop_complaint TO mc_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON shop_visitor TO mc_app;
-- A plataforma não ganha leitura de encomendas: o que ela precisa de uma loja é calculado dentro da loja.

-- O cadastro em andamento guarda também o tipo, o CNPJ, o celular e o aceite.
ALTER TABLE signup_pending ADD COLUMN details jsonb NOT NULL DEFAULT '{}';

-- Daqui em diante, só a plataforma: nenhuma requisição de loja ou de cliente lê.
CREATE TABLE trust_event (
  id           bigserial PRIMARY KEY,
  key          text NOT NULL UNIQUE,
  tenant_id    uuid NOT NULL REFERENCES tenant (id),
  type         text NOT NULL,
  version      integer NOT NULL DEFAULT 1,
  origin       text NOT NULL,
  correlation  text NOT NULL DEFAULT '',
  payload      jsonb NOT NULL DEFAULT '{}',
  created_at   timestamptz NOT NULL DEFAULT now(),
  processed_at timestamptz,
  attempts     integer NOT NULL DEFAULT 0,
  dead         boolean NOT NULL DEFAULT false
);
CREATE INDEX trust_event_pending ON trust_event (id) WHERE processed_at IS NULL AND NOT dead;
CREATE INDEX trust_event_shop ON trust_event (tenant_id, id DESC);

CREATE TABLE trust_snapshot (
  id        bigserial PRIMARY KEY,
  tenant_id uuid NOT NULL REFERENCES tenant (id),
  at        timestamptz NOT NULL DEFAULT now(),
  policy    integer NOT NULL,
  trust     integer NOT NULL CHECK (trust BETWEEN 0 AND 100),
  risk      integer NOT NULL CHECK (risk BETWEEN 0 AND 100),
  band      text NOT NULL,
  profile   text NOT NULL,
  data      jsonb NOT NULL
);
CREATE INDEX trust_snapshot_latest ON trust_snapshot (tenant_id, id DESC);

CREATE TABLE trust_case (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id  uuid NOT NULL REFERENCES tenant (id),
  kind       text NOT NULL,
  status     text NOT NULL DEFAULT 'OPEN' CHECK (status IN ('OPEN', 'IN_REVIEW', 'WAITING', 'RESOLVED', 'DISMISSED', 'CONTESTED')),
  priority   integer NOT NULL DEFAULT 2 CHECK (priority BETWEEN 1 AND 3),
  assignee   uuid REFERENCES app_user (id),
  reason     text NOT NULL CHECK (length(reason) <= 300),
  evidence   jsonb NOT NULL DEFAULT '{}',
  notes      jsonb NOT NULL DEFAULT '[]',
  dedupe     text NOT NULL,
  version    integer NOT NULL DEFAULT 1,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX trust_case_open ON trust_case (tenant_id, dedupe) WHERE status NOT IN ('RESOLVED', 'DISMISSED');
CREATE INDEX trust_case_queue ON trust_case (status, priority, updated_at DESC);

-- Só acrescenta: nem a plataforma altera ou apaga.
CREATE TABLE trust_audit (
  id         bigserial PRIMARY KEY,
  actor_id   uuid REFERENCES app_user (id),
  tenant_id  uuid REFERENCES tenant (id),
  action     text NOT NULL,
  object     text NOT NULL DEFAULT '',
  detail     jsonb NOT NULL DEFAULT '{}',
  reason     text NOT NULL DEFAULT '' CHECK (length(reason) <= 300),
  request_id text NOT NULL DEFAULT '',
  at         timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX trust_audit_shop ON trust_audit (tenant_id, id DESC);

GRANT SELECT, INSERT, UPDATE, DELETE ON trust_event, trust_snapshot TO mc_platform;
GRANT SELECT, INSERT, UPDATE ON trust_case TO mc_platform;
GRANT SELECT, INSERT ON trust_audit TO mc_platform;
GRANT USAGE ON SEQUENCE trust_event_id_seq, trust_snapshot_id_seq, trust_audit_id_seq TO mc_platform;

-- Papéis da equipe da plataforma na central de confiança: VIEWER lê, ANALYST trata casos e modera, ADMIN também
-- publica, bloqueia e ajusta regras. Quem já era administrador continua com tudo.
ALTER TABLE platform_admin ADD COLUMN role text NOT NULL DEFAULT 'ADMIN' CHECK (role IN ('ADMIN', 'ANALYST', 'VIEWER'));
GRANT SELECT ON platform_admin TO mc_platform;

-- O que a plataforma pede que a loja confira antes de (voltar a) aparecer. A loja lê no painel.
ALTER TABLE tenant ADD COLUMN review_note text NOT NULL DEFAULT '' CHECK (length(review_note) <= 300);
GRANT UPDATE (review_note) ON tenant TO mc_platform;

-- Comprovações feitas por uma pessoa da plataforma (identidade do responsável e representação da empresa). A loja
-- só pode desfazê-las, ao trocar o documento.
ALTER TABLE tenant ADD COLUMN identity_proved_at timestamptz, ADD COLUMN representation_proved_at timestamptz;
GRANT UPDATE (identity_proved_at, representation_proved_at) ON tenant TO mc_app, mc_platform;
