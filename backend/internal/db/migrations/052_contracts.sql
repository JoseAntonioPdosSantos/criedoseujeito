-- Contratos, vigências e assinaturas (decisão 0051). Só acrescenta: subscription e payment continuam e passam a ser a
-- situação financeira do contrato. Nenhuma linha existente é alterada aqui; o contrato de quem já existe é criado
-- pela aplicação (contracts.Backfill), que se pode repetir e simular.
CREATE EXTENSION IF NOT EXISTS btree_gist;

-- Disponibilidade comercial do plano. "active" continua: falso é fora de comercialização.
ALTER TABLE plan
  ADD COLUMN draft boolean NOT NULL DEFAULT false,
  ADD COLUMN archived_at timestamptz,
  ADD COLUMN substitute_id uuid REFERENCES plan (id) CHECK (substitute_id <> id);
GRANT UPDATE (draft, archived_at, substitute_id) ON plan TO mc_platform;

-- O preço de venda por periodicidade. A oferta publicada não muda: só sai de venda.
CREATE TABLE plan_offer (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  plan_id     uuid NOT NULL REFERENCES plan (id),
  cycle       text NOT NULL CHECK (cycle IN ('MONTHLY', 'ANNUAL')),
  price_cents integer NOT NULL CHECK (price_cents BETWEEN 0 AND 100000000),
  starts_on   date NOT NULL,
  off_sale_at timestamptz,
  created_at  timestamptz NOT NULL DEFAULT now()
);
-- Uma oferta por plano, periodicidade e dia: a vigente nunca é ambígua.
CREATE UNIQUE INDEX plan_offer_one ON plan_offer (plan_id, cycle, starts_on) WHERE off_sale_at IS NULL;
GRANT SELECT ON plan_offer TO mc_app;
GRANT SELECT, INSERT ON plan_offer TO mc_platform;
GRANT UPDATE (off_sale_at) ON plan_offer TO mc_platform;

ALTER TABLE subscription
  ADD COLUMN cycle text NOT NULL DEFAULT 'MONTHLY' CHECK (cycle IN ('NONE', 'MONTHLY', 'ANNUAL')),
  -- Os direitos em vigor quando não são os da versão: condições contratadas, benefícios ou restrição. Nulo: os da versão.
  ADD COLUMN limits jsonb,
  ADD COLUMN restricted boolean NOT NULL DEFAULT false;

-- A relação permanente entre quem contrata e a loja.
CREATE TABLE contract (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id  uuid NOT NULL REFERENCES tenant (id),
  status     text NOT NULL DEFAULT 'AWAITING' CHECK (status IN ('AWAITING', 'ACTIVE', 'SUSPENDED', 'ENDED')),
  origin     text NOT NULL CHECK (origin IN ('SIGNUP', 'PLATFORM', 'OWNER', 'MIGRATION')),
  anchor_on  date NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  ended_at   timestamptz,
  UNIQUE (id, tenant_id)
);
CREATE UNIQUE INDEX contract_current ON contract (tenant_id) WHERE status <> 'ENDED';

-- As condições que valem num intervalo (fim exclusivo; sem fim no plano gratuito).
CREATE TABLE contract_term (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  contract_id     uuid NOT NULL,
  tenant_id       uuid NOT NULL,
  plan_version_id uuid NOT NULL REFERENCES plan_version (id),
  offer_id        uuid REFERENCES plan_offer (id),
  plan_name       text NOT NULL,
  cycle           text NOT NULL CHECK (cycle IN ('NONE', 'MONTHLY', 'ANNUAL')),
  price_cents     integer NOT NULL CHECK (price_cents BETWEEN 0 AND 100000000),
  limits          jsonb NOT NULL,
  starts_on       date NOT NULL,
  ends_on         date,
  closed_on       date, -- encerrada antes do fim combinado, que continua registrado
  protected_until date,
  auto_renew      boolean NOT NULL DEFAULT true,
  reason          text NOT NULL,
  created_at      timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (contract_id, tenant_id) REFERENCES contract (id, tenant_id),
  CHECK (ends_on IS NULL OR ends_on >= starts_on),
  CHECK (closed_on IS NULL OR closed_on >= starts_on),
  EXCLUDE USING gist (contract_id WITH =, daterange(starts_on, coalesce(closed_on, ends_on)) WITH &&)
);
CREATE INDEX contract_term_current ON contract_term (contract_id, starts_on DESC);
CREATE INDEX contract_term_due ON contract_term (ends_on) WHERE closed_on IS NULL;

-- Uma mudança pedida ou programada, até ser aplicada ou desistida.
CREATE TABLE contract_batch (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  description text NOT NULL CHECK (length(description) BETWEEN 3 AND 300),
  scope       jsonb NOT NULL,
  created_by  uuid NOT NULL REFERENCES app_user (id),
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE contract_change (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  contract_id     uuid NOT NULL,
  tenant_id       uuid NOT NULL,
  batch_id        uuid REFERENCES contract_batch (id),
  origin          text NOT NULL CHECK (origin IN ('PLATFORM', 'OWNER')),
  kind            text NOT NULL CHECK (kind IN ('PRICE', 'VERSION', 'PLAN', 'UPGRADE', 'CANCEL', 'NO_RENEW')),
  plan_version_id uuid REFERENCES plan_version (id),
  offer_id        uuid REFERENCES plan_offer (id),
  cycle           text CHECK (cycle IN ('NONE', 'MONTHLY', 'ANNUAL')),
  price_cents     integer CHECK (price_cents BETWEEN 0 AND 100000000),
  effective_on    date NOT NULL,
  status          text NOT NULL CHECK (status IN ('SCHEDULED', 'AWAITING_ACCEPTANCE', 'AWAITING_PAYMENT', 'APPLIED', 'CANCELLED', 'NOT_APPLIED')),
  needs_acceptance boolean NOT NULL DEFAULT false,
  accepted_at     timestamptz,
  note            text NOT NULL DEFAULT '' CHECK (length(note) <= 300),
  result          text NOT NULL DEFAULT '',
  created_by      uuid REFERENCES app_user (id),
  created_at      timestamptz NOT NULL DEFAULT now(),
  decided_at      timestamptz,
  FOREIGN KEY (contract_id, tenant_id) REFERENCES contract (id, tenant_id)
);
-- Um pedido em aberto de cada lado por contrato: o de quem contrata prevalece.
CREATE UNIQUE INDEX contract_change_open ON contract_change (contract_id, origin)
  WHERE status IN ('SCHEDULED', 'AWAITING_ACCEPTANCE', 'AWAITING_PAYMENT');

CREATE TABLE commercial_group (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name       text NOT NULL UNIQUE CHECK (length(name) BETWEEN 2 AND 60),
  note       text NOT NULL DEFAULT '' CHECK (length(note) <= 300),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE commercial_group_member (
  group_id    uuid NOT NULL REFERENCES commercial_group (id),
  contract_id uuid NOT NULL REFERENCES contract (id),
  created_at  timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (group_id, contract_id)
);
-- O benefício concedido é do contrato: sair do grupo não o tira.
CREATE TABLE contract_benefit (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  contract_id uuid NOT NULL,
  tenant_id   uuid NOT NULL,
  group_id    uuid REFERENCES commercial_group (id),
  kind        text NOT NULL CHECK (kind IN ('PRICE_LOCK', 'LIMITS')),
  limits      jsonb,
  starts_on   date NOT NULL,
  ends_on     date,
  reason      text NOT NULL CHECK (length(reason) BETWEEN 3 AND 300),
  revoked_at  timestamptz,
  created_by  uuid REFERENCES app_user (id),
  created_at  timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (contract_id, tenant_id) REFERENCES contract (id, tenant_id)
);
CREATE INDEX contract_benefit_of ON contract_benefit (contract_id);

-- Documentos e evidências de aceite: só se acrescenta.
CREATE TABLE contract_document (
  version        text PRIMARY KEY CHECK (length(version) BETWEEN 1 AND 40),
  title          text NOT NULL,
  body           text NOT NULL,
  legal_reviewed boolean NOT NULL DEFAULT false,
  published_at   timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE contract_acceptance (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  contract_id   uuid NOT NULL,
  tenant_id     uuid NOT NULL,
  change_id     uuid REFERENCES contract_change (id),
  user_id       uuid NOT NULL REFERENCES app_user (id),
  role          text NOT NULL,
  document      text NOT NULL REFERENCES contract_document (version),
  conditions    jsonb NOT NULL,
  conditions_hash text NOT NULL,
  user_agent    text NOT NULL DEFAULT '' CHECK (length(user_agent) <= 300),
  accepted_at   timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (contract_id, tenant_id) REFERENCES contract (id, tenant_id)
);
CREATE INDEX contract_acceptance_of ON contract_acceptance (contract_id);

CREATE TABLE contract_event (
  id          bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  contract_id uuid NOT NULL,
  tenant_id   uuid NOT NULL,
  actor_id    uuid REFERENCES app_user (id), -- nulo: o sistema
  action      text NOT NULL,
  detail      jsonb NOT NULL DEFAULT '{}',
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX contract_event_of ON contract_event (contract_id, id DESC);

CREATE TABLE invoice (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  contract_id  uuid NOT NULL,
  tenant_id    uuid NOT NULL,
  change_id    uuid REFERENCES contract_change (id),
  kind         text NOT NULL CHECK (kind IN ('RENEWAL', 'UPGRADE')),
  amount_cents bigint NOT NULL CHECK (amount_cents >= 0),
  credit_cents bigint NOT NULL DEFAULT 0,
  due_on       date NOT NULL,
  months       integer NOT NULL CHECK (months BETWEEN 1 AND 12),
  status       text NOT NULL DEFAULT 'OPEN' CHECK (status IN ('OPEN', 'PAID', 'VOID')),
  dedupe       text NOT NULL UNIQUE,
  paid_at      timestamptz,
  created_at   timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (contract_id, tenant_id) REFERENCES contract (id, tenant_id)
);
CREATE INDEX invoice_of ON invoice (tenant_id, created_at DESC);

-- O que o provedor de pagamento avisou, para não processar duas vezes.
CREATE TABLE gateway_event (
  id          text PRIMARY KEY CHECK (length(id) BETWEEN 1 AND 100),
  invoice_id  uuid REFERENCES invoice (id),
  result      text NOT NULL,
  received_at timestamptz NOT NULL DEFAULT now()
);

-- Avisos a quem contrata: aparecem no painel e, havendo e-mail configurado, são enviados uma vez.
CREATE TABLE contract_notice (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  contract_id uuid NOT NULL,
  tenant_id   uuid NOT NULL,
  kind        text NOT NULL,
  dedupe      text NOT NULL UNIQUE,
  body        text NOT NULL,
  status      text NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'SENT', 'FAILED')),
  attempts    integer NOT NULL DEFAULT 0,
  sent_at     timestamptz,
  created_at  timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (contract_id, tenant_id) REFERENCES contract (id, tenant_id)
);

-- A loja lê o que é dela; só a plataforma escreve (a API confere quem pede).
DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['contract','contract_term','contract_change','contract_benefit','contract_acceptance','contract_event','invoice','contract_notice'] LOOP
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('ALTER TABLE %I FORCE ROW LEVEL SECURITY', t);
    EXECUTE format($p$CREATE POLICY tenant_isolation ON %I
      USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
      WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)$p$, t);
    EXECUTE format('CREATE POLICY platform_all ON %I TO mc_platform USING (true) WITH CHECK (true)', t);
    EXECUTE format('GRANT SELECT ON %I TO mc_app', t);
    EXECUTE format('GRANT SELECT, INSERT ON %I TO mc_platform', t);
  END LOOP;
END $$;
GRANT UPDATE (status, ended_at, anchor_on) ON contract TO mc_platform;
GRANT UPDATE (closed_on, auto_renew) ON contract_term TO mc_platform;
GRANT UPDATE (status, accepted_at, effective_on, result, decided_at) ON contract_change TO mc_platform;
GRANT UPDATE (revoked_at, ends_on) ON contract_benefit TO mc_platform;
GRANT UPDATE (status, paid_at) ON invoice TO mc_platform;
GRANT UPDATE (status, attempts, sent_at) ON contract_notice TO mc_platform;
GRANT SELECT, INSERT ON contract_batch, commercial_group, gateway_event TO mc_platform;
GRANT SELECT, INSERT, DELETE ON commercial_group_member TO mc_platform;
GRANT SELECT ON contract_document TO mc_app, mc_platform;

-- Configuração comercial. O que cobra ou restringe começa desligado.
INSERT INTO platform_default (key, value) VALUES ('commercial', '{"graceDays":7,"closeAfterDays":30,"noticeDays":30,"protectionMonths":12,
  "freePlan":"essential","paidContracting":false,"issueInvoices":false,"restrictLate":false,"disableExcess":false}');

-- Minuta, marcada como não revisada: serve para registrar o que foi apresentado, não substitui texto jurídico.
INSERT INTO contract_document (version, title, body) VALUES ('minuta-2026-12-30', 'Condições da assinatura (minuta sem revisão jurídica)',
'Minuta em revisão. A assinatura vale para uma loja, pelo plano, preço e periodicidade apresentados. O plano mensal renova a cada mês e o anual a cada 12 meses, nas mesmas condições, salvo cancelamento. O preço do plano mensal fica protegido pelo período indicado, sem fidelidade. O cancelamento e a mudança para um plano menor valem ao fim do período contratado. Nada é apagado por mudança de plano.');

-- O catálogo inicial entra em preparação: não é vendido até a plataforma publicar. Os limites seguem a proposta do
-- produto e podem ser editados antes.
INSERT INTO plan (code, draft) VALUES ('essential', true), ('pro', true), ('business', true) ON CONFLICT (code) DO NOTHING;
INSERT INTO plan_version (plan_id, version, name, price_cents, limits, starts_on)
  SELECT p.id, 1, v.name, v.price, v.limits::jsonb, date '2026-01-01' FROM plan p JOIN (VALUES
    ('essential', 'Essential', 0, '{"maxProducts":3,"maxProductPhotos":3,"maxCategories":1,"maxMonthlyOrders":30,"maxUsers":1,"maxWhatsApp":1,"features":{"branding":"BASIC","reports":"BASIC","support":"AUTO","costControl":false,"sheets":false,"supplies":false,"permissions":false,"export":false,"automations":false}}'),
    ('pro', 'Pro', 1490, '{"maxProducts":20,"maxProductPhotos":20,"maxCategories":2,"maxMonthlyOrders":300,"maxUsers":2,"maxWhatsApp":3,"features":{"branding":"FULL","reports":"FULL","support":"STANDARD","costControl":true,"sheets":true,"supplies":true,"permissions":false,"export":true,"automations":false}}'),
    ('business', 'Business', 2990, '{"maxProducts":1000,"maxProductPhotos":1000,"maxCategories":100,"maxMonthlyOrders":5000,"maxUsers":5,"maxWhatsApp":10,"features":{"branding":"FULL","reports":"ADVANCED","support":"PRIORITY","costControl":true,"sheets":true,"supplies":true,"permissions":true,"export":true,"automations":true}}')
  ) AS v(code, name, price, limits) ON v.code = p.code
  WHERE NOT EXISTS (SELECT 1 FROM plan_version x WHERE x.plan_id = p.id);
INSERT INTO plan_offer (plan_id, cycle, price_cents, starts_on)
  SELECT p.id, o.cycle, o.price, date '2026-01-01' FROM plan p JOIN (VALUES
    ('pro', 'MONTHLY', 1490), ('pro', 'ANNUAL', 14290), ('business', 'MONTHLY', 2990), ('business', 'ANNUAL', 28690)
  ) AS o(code, cycle, price) ON o.code = p.code
  -- Só os planos criados aqui: um que já existisse com o mesmo código continua com o preço dele.
  WHERE p.draft;
-- O preço mensal dos planos que já existiam passa a ser uma oferta.
INSERT INTO plan_offer (plan_id, cycle, price_cents, starts_on)
  SELECT DISTINCT ON (v.plan_id) v.plan_id, 'MONTHLY', v.price_cents, v.starts_on FROM plan_version v JOIN plan p ON p.id = v.plan_id
  WHERE v.price_cents > 0 AND NOT EXISTS (SELECT 1 FROM plan_offer o WHERE o.plan_id = v.plan_id)
  ORDER BY v.plan_id, v.version DESC;
