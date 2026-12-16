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

-- Cadastro de uma loja: a função continua sendo a única que cria loja e dono pela API,
-- mas agora recebe a versão do plano, já escolhida pelo código. Só copia nome e valor dela.
DROP FUNCTION signup_shop(text, text, text, text, text, text);
CREATE FUNCTION signup_shop(p_slug text, p_name text, p_owner_name text, p_email text, p_hash text, p_source text, p_plan_version uuid)
RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp
AS $$
DECLARE
  v_tenant uuid;
  v_user   uuid;
BEGIN
  IF p_source NOT IN ('SELF', 'ADMIN') THEN
    RAISE EXCEPTION 'origem de cadastro inválida' USING ERRCODE = '22023';
  END IF;
  INSERT INTO tenant (slug, display_name, owner_name, status, signup_source)
    VALUES (p_slug, p_name, p_owner_name, 'ATIVA', p_source) RETURNING id INTO v_tenant;
  INSERT INTO app_user (email, password_hash) VALUES (p_email, p_hash) RETURNING id INTO v_user;
  INSERT INTO membership (user_id, tenant_id, role) VALUES (v_user, v_tenant, 'OWNER');
  INSERT INTO subscription (tenant_id, state, period_end, plan_version_id, plan, price_cents)
    SELECT v_tenant, 'TESTE', sp_today() + (SELECT (value->>'trialDays')::int FROM platform_default WHERE key = 'shop'),
           id, name, price_cents FROM plan_version WHERE id = p_plan_version;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'versão de plano inexistente' USING ERRCODE = '22023';
  END IF;
  PERFORM set_config('app.tenant_id', v_tenant::text, true);
  INSERT INTO store_profile (tenant_id, about_text)
    SELECT v_tenant, coalesce(value->>'aboutText', '') FROM platform_default WHERE key = 'shop';
  INSERT INTO chat_menu (tenant_id, enabled, menu) SELECT v_tenant, true, value FROM platform_default WHERE key = 'chat_menu';
  RETURN v_tenant;
END $$;
REVOKE ALL ON FUNCTION signup_shop(text, text, text, text, text, text, uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION signup_shop(text, text, text, text, text, text, uuid) TO mc_app;

-- A plataforma escreve os planos e a assinatura direto, pelo código (sem funções de regra).
-- A assinatura só pode mudar nestas colunas.
DROP FUNCTION admin_set_subscription(uuid, text, integer, text, date, integer);
GRANT SELECT ON plan, plan_version TO mc_app;
GRANT INSERT ON plan, plan_version TO mc_app;
GRANT UPDATE (active) ON plan TO mc_app;

-- A assinatura continua só gravável por função (o papel da API não escreve nela direto:
-- um erro numa tela da loja não pode mexer em cobrança). Esta função só grava o que o
-- código já decidiu; nenhuma regra mora aqui (ver internal/plans).
CREATE FUNCTION admin_write_subscription(p_tenant uuid, p_plan_version uuid, p_price integer, p_state text, p_period_end date, p_grace integer)
RETURNS boolean
LANGUAGE sql SECURITY DEFINER SET search_path = public, pg_temp
AS $$
  WITH done AS (
    UPDATE subscription s SET plan_version_id = v.id, plan = v.name, price_cents = p_price, state = p_state,
           period_end = p_period_end, grace_days = p_grace, updated_at = now()
      FROM plan_version v WHERE v.id = p_plan_version AND s.tenant_id = p_tenant RETURNING 1)
  SELECT EXISTS (SELECT 1 FROM done)
$$;
REVOKE ALL ON FUNCTION admin_write_subscription(uuid, uuid, integer, text, date, integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION admin_write_subscription(uuid, uuid, integer, text, date, integer) TO mc_app;
