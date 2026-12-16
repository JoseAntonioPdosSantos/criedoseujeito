-- Planos: o que cada empresa pode usar (limites), por quanto e até quando o plano
-- pode ser adotado. Tabelas globais, escritas só pela plataforma. Aqui há só
-- dados e permissões: as regras (versões, plano aberto ou fechado, limites)
-- ficam no código Go, pacote internal/plans (decisão 0027).
--   * "active" falso e starts_on / ends_on (fim opcional) guardam quando o plano aceita novos.

CREATE TABLE plan (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code       text NOT NULL UNIQUE CHECK (code ~ '^[a-z0-9]+(-[a-z0-9]+)*$' AND length(code) <= 40),
  active     boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE plan_version (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  plan_id     uuid NOT NULL REFERENCES plan (id),
  version     integer NOT NULL CHECK (version >= 1),
  name        text NOT NULL CHECK (length(name) BETWEEN 1 AND 40),
  description text NOT NULL DEFAULT '' CHECK (length(description) <= 300),
  price_cents integer NOT NULL CHECK (price_cents BETWEEN 0 AND 100000000),
  limits      jsonb NOT NULL,
  starts_on   date NOT NULL,
  ends_on     date,
  created_at  timestamptz NOT NULL DEFAULT now(),
  CHECK (ends_on IS NULL OR ends_on >= starts_on),
  UNIQUE (plan_id, version)
);

-- Plano inicial: o que existia de fato antes de haver planos.
INSERT INTO plan (code) VALUES ('inicial');
INSERT INTO plan_version (plan_id, version, name, price_cents, limits, starts_on)
  SELECT id, 1, 'Inicial', 0, '{"maxProducts": 100, "maxProductPhotos": 120}'::jsonb, date '2026-01-01' FROM plan WHERE code = 'inicial';

ALTER TABLE subscription ADD COLUMN plan_version_id uuid REFERENCES plan_version (id);
UPDATE subscription SET plan_version_id = (SELECT v.id FROM plan_version v JOIN plan p ON p.id = v.plan_id WHERE p.code = 'inicial'),
                        plan = 'Inicial';
ALTER TABLE subscription ALTER COLUMN plan_version_id SET NOT NULL;
CREATE INDEX subscription_plan_version ON subscription (plan_version_id);

-- Plano de quem se cadastra: o do molde da plataforma (decisão 0025).
UPDATE platform_default SET value = value || '{"defaultPlan": "inicial"}'::jsonb, version = version + 1, updated_at = now() WHERE key = 'shop';

-- Saem as funções de cobrança por plano antigas: a regra passa para o código (decisão 0028).
DROP FUNCTION admin_set_subscription(uuid, text, integer, text, date, integer);
GRANT SELECT ON plan, plan_version TO mc_app;
GRANT SELECT, INSERT ON plan, plan_version TO mc_platform;
GRANT UPDATE (active) ON plan TO mc_platform;
GRANT SELECT, UPDATE ON subscription TO mc_platform;
