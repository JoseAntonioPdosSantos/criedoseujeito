-- Gestão comercial das empresas (decisão 0012): assinatura da plataforma, pagamentos
-- registrados à mão e totais diários de pedidos por empresa. Nada disto é pagamento do
-- cliente final: o pedido do cliente continua sem pagamento online.

-- Uma assinatura por empresa. "state" é o que foi combinado; a situação de cobrança
-- ("em dia", "em atraso", "inadimplente") é calculada pela data, na visão shop_billing.
CREATE TABLE subscription (
  tenant_id    uuid PRIMARY KEY REFERENCES tenant (id),
  plan         text NOT NULL DEFAULT 'inicial' CHECK (length(plan) BETWEEN 1 AND 40),
  price_cents  integer NOT NULL DEFAULT 0 CHECK (price_cents BETWEEN 0 AND 100000000),
  state        text NOT NULL DEFAULT 'TESTE' CHECK (state IN ('TESTE', 'PAGA', 'CANCELADA')),
  period_end   date NOT NULL,
  grace_days   integer NOT NULL DEFAULT 7 CHECK (grace_days BETWEEN 0 AND 90),
  updated_at   timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX subscription_period_end ON subscription (period_end);

-- Pagamentos da mensalidade, lançados por quem administra a plataforma.
CREATE TABLE payment (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id    uuid NOT NULL REFERENCES tenant (id),
  amount_cents bigint NOT NULL CHECK (amount_cents BETWEEN 0 AND 100000000),
  months       integer NOT NULL CHECK (months BETWEEN 1 AND 24),
  note         text NOT NULL DEFAULT '' CHECK (length(note) <= 200),
  paid_until   date NOT NULL,
  recorded_by  uuid REFERENCES app_user (id),
  created_at   timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX payment_tenant ON payment (tenant_id, created_at DESC);

-- Totais por empresa e por dia do pedido (fuso de São Paulo). Não guarda dado pessoal.
-- Quem administra a plataforma lê só isto, nunca os pedidos.
CREATE TABLE shop_daily (
  tenant_id       uuid NOT NULL REFERENCES tenant (id),
  day             date NOT NULL,
  orders          integer NOT NULL DEFAULT 0,
  confirmed       integer NOT NULL DEFAULT 0,
  confirmed_cents bigint NOT NULL DEFAULT 0,
  PRIMARY KEY (tenant_id, day)
);
CREATE INDEX shop_daily_day ON shop_daily (day);

CREATE FUNCTION sp_today() RETURNS date LANGUAGE sql STABLE AS
  $$ SELECT (now() AT TIME ZONE 'America/Sao_Paulo')::date $$;

CREATE VIEW shop_billing AS
SELECT s.tenant_id, s.plan, s.price_cents, s.state, s.period_end, s.grace_days, s.updated_at,
  CASE
    WHEN s.state = 'CANCELADA' THEN 'CANCELADA'
    WHEN s.period_end >= sp_today() THEN CASE s.state WHEN 'TESTE' THEN 'TESTE' ELSE 'EM_DIA' END
    WHEN s.period_end + s.grace_days >= sp_today() THEN 'EM_ATRASO'
    ELSE 'INADIMPLENTE'
  END AS billing
FROM subscription s;

-- Cada pedido novo ou mudança de situação atualiza o total do dia em que o pedido foi feito.
CREATE FUNCTION shop_daily_track() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE
  d_orders int := CASE WHEN TG_OP = 'INSERT' THEN 1 ELSE 0 END;
  d_conf   int := (NEW.status = 'CONFIRMADO')::int - (TG_OP = 'UPDATE' AND OLD.status = 'CONFIRMADO')::int;
BEGIN
  IF d_orders = 0 AND d_conf = 0 THEN
    RETURN NEW;
  END IF;
  INSERT INTO shop_daily AS t (tenant_id, day, orders, confirmed, confirmed_cents)
    VALUES (NEW.tenant_id, (NEW.created_at AT TIME ZONE 'America/Sao_Paulo')::date, d_orders, d_conf, d_conf * NEW.total_cents)
  ON CONFLICT (tenant_id, day) DO UPDATE SET
    orders = t.orders + EXCLUDED.orders,
    confirmed = t.confirmed + EXCLUDED.confirmed,
    confirmed_cents = t.confirmed_cents + EXCLUDED.confirmed_cents;
  RETURN NEW;
END $$;
CREATE TRIGGER customer_order_daily AFTER INSERT OR UPDATE OF status ON customer_order
  FOR EACH ROW EXECUTE FUNCTION shop_daily_track();

-- Empresas e pedidos que já existem.
DO $$
DECLARE t uuid;
BEGIN
  FOR t IN SELECT id FROM tenant LOOP
    PERFORM set_config('app.tenant_id', t::text, true);
    INSERT INTO shop_daily (tenant_id, day, orders, confirmed, confirmed_cents)
      SELECT t, (created_at AT TIME ZONE 'America/Sao_Paulo')::date, count(*),
             count(*) FILTER (WHERE status = 'CONFIRMADO'),
             coalesce(sum(total_cents) FILTER (WHERE status = 'CONFIRMADO'), 0)
      FROM customer_order GROUP BY 2
    ON CONFLICT (tenant_id, day) DO NOTHING;
  END LOOP;
  PERFORM set_config('app.tenant_id', '', true);
END $$;
INSERT INTO subscription (tenant_id, state, period_end)
  SELECT id, 'TESTE', sp_today() + 14 FROM tenant ON CONFLICT DO NOTHING;

-- Toda empresa nova começa com 14 dias de teste.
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
  INSERT INTO subscription (tenant_id, state, period_end) VALUES (v_tenant, 'TESTE', sp_today() + 14);
  PERFORM set_config('app.tenant_id', v_tenant::text, true);
  INSERT INTO store_profile (tenant_id) VALUES (v_tenant);
  RETURN v_tenant;
END $$;

-- Lançar um pagamento: soma os meses a partir do vencimento (ou de hoje, se já venceu).
CREATE FUNCTION admin_record_payment(p_tenant uuid, p_amount bigint, p_months integer, p_note text, p_admin uuid)
RETURNS date
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp
AS $$
DECLARE v_end date;
BEGIN
  UPDATE subscription
    SET state = 'PAGA', updated_at = now(),
        period_end = (greatest(period_end, sp_today()) + make_interval(months => p_months))::date
    WHERE tenant_id = p_tenant RETURNING period_end INTO v_end;
  IF v_end IS NULL THEN
    RETURN NULL;
  END IF;
  INSERT INTO payment (tenant_id, amount_cents, months, note, paid_until, recorded_by)
    VALUES (p_tenant, p_amount, p_months, p_note, v_end, p_admin);
  RETURN v_end;
END $$;

-- Combinar plano, valor, situação e vencimento de uma empresa.
CREATE FUNCTION admin_set_subscription(p_tenant uuid, p_plan text, p_price integer, p_state text, p_period_end date, p_grace integer)
RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp
AS $$
BEGIN
  UPDATE subscription SET plan = p_plan, price_cents = p_price, state = p_state, period_end = p_period_end,
         grace_days = p_grace, updated_at = now()
    WHERE tenant_id = p_tenant;
  RETURN FOUND;
END $$;

REVOKE ALL ON FUNCTION admin_record_payment(uuid, bigint, integer, text, uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION admin_set_subscription(uuid, text, integer, text, date, integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION admin_record_payment(uuid, bigint, integer, text, uuid) TO mc_app;
GRANT EXECUTE ON FUNCTION admin_set_subscription(uuid, text, integer, text, date, integer) TO mc_app;
GRANT EXECUTE ON FUNCTION sp_today() TO mc_app;
GRANT SELECT ON subscription, payment, shop_daily, shop_billing TO mc_app;
