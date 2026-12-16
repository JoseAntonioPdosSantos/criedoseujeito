-- Planos: o que cada empresa pode usar (limites), por quanto e até quando o plano
-- pode ser adotado. Tabelas globais, escritas só pela plataforma (funções abaixo).
--   * Um plano tem versões: editar cria uma versão nova; quem já está no plano
--     continua na versão que assinou, e só quem entra depois recebe a nova.
--   * "active" falso fecha o plano para novos; quem já está nele continua.
--   * starts_on / ends_on dizem quando a versão pode ser adotada (fim é opcional).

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
  name        text NOT NULL CHECK (length(name) BETWEEN 1 AND 60),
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

-- A assinatura nova de uma loja: período de teste e plano padrão, do molde.
CREATE FUNCTION new_subscription(p_tenant uuid) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp
AS $$
DECLARE v plan_version;
BEGIN
  SELECT pv.* INTO v FROM platform_default d
    JOIN plan p ON p.code = d.value->>'defaultPlan'
    JOIN plan_version pv ON pv.plan_id = p.id
   WHERE d.key = 'shop' ORDER BY pv.version DESC LIMIT 1;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'plano padrão não configurado' USING ERRCODE = '22023';
  END IF;
  INSERT INTO subscription (tenant_id, state, period_end, plan, price_cents, plan_version_id)
    VALUES (p_tenant, 'TESTE', sp_today() + (SELECT (value->>'trialDays')::int FROM platform_default WHERE key = 'shop'),
            v.name, v.price_cents, v.id);
END $$;
REVOKE ALL ON FUNCTION new_subscription(uuid) FROM PUBLIC;

CREATE OR REPLACE FUNCTION signup_shop(p_slug text, p_name text, p_owner_name text, p_email text, p_hash text, p_source text)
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
  PERFORM new_subscription(v_tenant);
  PERFORM set_config('app.tenant_id', v_tenant::text, true);
  INSERT INTO store_profile (tenant_id, about_text)
    SELECT v_tenant, coalesce(value->>'aboutText', '') FROM platform_default WHERE key = 'shop';
  INSERT INTO chat_menu (tenant_id, enabled, menu) SELECT v_tenant, true, value FROM platform_default WHERE key = 'chat_menu';
  RETURN v_tenant;
END $$;

-- ---- escrita dos planos: só a plataforma, por estas funções ----

CREATE FUNCTION admin_create_plan(p_code text, p_name text, p_description text, p_price integer, p_limits jsonb, p_starts date, p_ends date)
RETURNS integer
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp
AS $$
DECLARE v_plan uuid;
BEGIN
  INSERT INTO plan (code) VALUES (p_code) RETURNING id INTO v_plan;
  INSERT INTO plan_version (plan_id, version, name, description, price_cents, limits, starts_on, ends_on)
    VALUES (v_plan, 1, p_name, p_description, p_price, p_limits, p_starts, p_ends);
  RETURN 1;
END $$;

-- Editar um plano é criar a versão seguinte; as assinaturas existentes não mudam.
CREATE FUNCTION admin_new_plan_version(p_code text, p_name text, p_description text, p_price integer, p_limits jsonb, p_starts date, p_ends date)
RETURNS integer
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp
AS $$
DECLARE v_plan uuid; v_next integer;
BEGIN
  SELECT id INTO v_plan FROM plan WHERE code = p_code FOR UPDATE;
  IF NOT FOUND THEN RETURN 0; END IF;
  SELECT coalesce(max(version), 0) + 1 INTO v_next FROM plan_version WHERE plan_id = v_plan;
  INSERT INTO plan_version (plan_id, version, name, description, price_cents, limits, starts_on, ends_on)
    VALUES (v_plan, v_next, p_name, p_description, p_price, p_limits, p_starts, p_ends);
  RETURN v_next;
END $$;

CREATE FUNCTION admin_set_plan_active(p_code text, p_active boolean) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp
AS $$
BEGIN
  UPDATE plan SET active = p_active WHERE code = p_code;
  RETURN FOUND;
END $$;

-- Assinatura de uma empresa: plano, valor, situação e vencimento. Entrar em OUTRO
-- plano exige que ele esteja aberto (ativo e dentro da vigência); quem já está num
-- plano fechado pode ficar nele. Mudar de versão dentro do mesmo plano é pedido (p_move).
-- Responde: ok, sem_loja, plano_inexistente ou plano_fechado.
DROP FUNCTION admin_set_subscription(uuid, text, integer, text, date, integer);
CREATE FUNCTION admin_set_subscription(p_tenant uuid, p_code text, p_move boolean, p_price integer, p_state text, p_period_end date, p_grace integer)
RETURNS text
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp
AS $$
DECLARE
  v_plan plan; v_latest plan_version; v_current plan_version; v_target plan_version;
BEGIN
  SELECT pv.* INTO v_current FROM subscription s JOIN plan_version pv ON pv.id = s.plan_version_id WHERE s.tenant_id = p_tenant;
  IF NOT FOUND THEN RETURN 'sem_loja'; END IF;
  SELECT * INTO v_plan FROM plan WHERE code = p_code;
  IF NOT FOUND THEN RETURN 'plano_inexistente'; END IF;
  SELECT * INTO v_latest FROM plan_version WHERE plan_id = v_plan.id ORDER BY version DESC LIMIT 1;
  IF v_current.plan_id = v_plan.id THEN
    v_target := CASE WHEN p_move THEN v_latest ELSE v_current END;
  ELSE
    IF NOT (v_plan.active AND v_latest.starts_on <= sp_today() AND (v_latest.ends_on IS NULL OR v_latest.ends_on >= sp_today())) THEN
      RETURN 'plano_fechado';
    END IF;
    v_target := v_latest;
  END IF;
  UPDATE subscription SET plan_version_id = v_target.id, plan = v_target.name, price_cents = p_price, state = p_state,
         period_end = p_period_end, grace_days = p_grace, updated_at = now()
   WHERE tenant_id = p_tenant;
  RETURN 'ok';
END $$;

REVOKE ALL ON FUNCTION admin_create_plan(text, text, text, integer, jsonb, date, date) FROM PUBLIC;
REVOKE ALL ON FUNCTION admin_new_plan_version(text, text, text, integer, jsonb, date, date) FROM PUBLIC;
REVOKE ALL ON FUNCTION admin_set_plan_active(text, boolean) FROM PUBLIC;
REVOKE ALL ON FUNCTION admin_set_subscription(uuid, text, boolean, integer, text, date, integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION admin_create_plan(text, text, text, integer, jsonb, date, date) TO mc_app;
GRANT EXECUTE ON FUNCTION admin_new_plan_version(text, text, text, integer, jsonb, date, date) TO mc_app;
GRANT EXECUTE ON FUNCTION admin_set_plan_active(text, boolean) TO mc_app;
GRANT EXECUTE ON FUNCTION admin_set_subscription(uuid, text, boolean, integer, text, date, integer) TO mc_app;
GRANT SELECT ON plan, plan_version TO mc_app;
