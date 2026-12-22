-- Configuração padrão da plataforma, em dados e não em código (decisão 0025).
-- É o molde que cada loja nova recebe uma cópia: depois disso a loja é dona da
-- sua e muda como quiser. O administrador da plataforma edita o molde; mudar o
-- molde nunca altera lojas que já têm a sua cópia.
CREATE TABLE platform_default (
  key        text PRIMARY KEY CHECK (key ~ '^[a-z_]{1,40}$'),
  value      jsonb NOT NULL,
  version    integer NOT NULL DEFAULT 1,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON platform_default TO mc_app;

-- Menu do robô do WhatsApp, com as mensagens que o sistema envia em nome da loja.
-- Em {loja}, {codigo} e {minutos} entram o nome da loja, o código e a validade.
INSERT INTO platform_default (key, value) VALUES ('chat_menu', $json$
{
  "triggers": ["menu", "oi", "olá", "ola", "pedido", "bom dia", "boa tarde", "boa noite"],
  "pauseHours": 4,
  "footer": "Digite *menu* a qualquer momento para ver as opções.",
  "messages": {
    "orderLinkNote": "O link é só seu: não compartilhe.",
    "noInstagram": "Ainda não temos um perfil para mostrar. Digite *menu* para ver outras opções.",
    "orderCode": "Seu código para pedir na {loja}: *{codigo}*\nVale por {minutos} minutos. Se não foi você, ignore esta mensagem."
  },
  "nodes": [{
    "id": "inicio",
    "text": "Olá! 🎂 Que bom ter você aqui. Como podemos ajudar?",
    "options": [
      {"label": "Montar meu bolo", "action": "order_link"},
      {"label": "Como funcionam os preços", "action": "text",
       "text": "O valor depende do tamanho, dos sabores e da decoração. Escolha *Montar meu bolo* para ver a estimativa."},
      {"label": "Ver nosso Instagram", "action": "instagram"},
      {"label": "Falar com a confeiteira", "action": "human"}
    ]
  }]
}
$json$::jsonb);

-- Ponto de partida do catálogo de uma loja nova: o modelo de preço.
INSERT INTO platform_default (key, value) VALUES ('catalog', '{"policy": {"mode": "by_weight", "toleranceBps": 1000}}'::jsonb);

-- Parâmetros de uma loja nova.
INSERT INTO platform_default (key, value) VALUES ('shop', '{"trialDays": 14}'::jsonb);

-- Lojas que já existiam e nunca salvaram o menu passam a ter a cópia do molde;
-- as que salvaram antes das mensagens existirem ganham as mensagens padrão.
DO $$
DECLARE t uuid;
BEGIN
  FOR t IN SELECT id FROM tenant LOOP
    PERFORM set_config('app.tenant_id', t::text, true);
    INSERT INTO chat_menu (tenant_id, enabled, menu)
      SELECT t, true, value FROM platform_default WHERE key = 'chat_menu'
      ON CONFLICT (tenant_id) DO NOTHING;
    UPDATE chat_menu SET menu = menu || jsonb_build_object('messages', (SELECT value->'messages' FROM platform_default WHERE key = 'chat_menu'))
      WHERE NOT (menu ? 'messages');
  END LOOP;
  PERFORM set_config('app.tenant_id', '', true);
END $$;

-- O período de teste de uma loja nova vem do molde.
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
  INSERT INTO subscription (tenant_id, state, period_end)
    VALUES (v_tenant, 'TESTE', sp_today() + (SELECT (value->>'trialDays')::int FROM platform_default WHERE key = 'shop'));
  PERFORM set_config('app.tenant_id', v_tenant::text, true);
  INSERT INTO store_profile (tenant_id) VALUES (v_tenant);
  INSERT INTO chat_menu (tenant_id, enabled, menu) SELECT v_tenant, true, value FROM platform_default WHERE key = 'chat_menu';
  RETURN v_tenant;
END $$;

-- O administrador da plataforma grava o molde (versão sobe a cada gravação).
CREATE FUNCTION admin_save_default(p_key text, p_value jsonb)
RETURNS integer
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp
AS $$
DECLARE v integer;
BEGIN
  INSERT INTO platform_default (key, value) VALUES (p_key, p_value)
    ON CONFLICT (key) DO UPDATE SET value = excluded.value, version = platform_default.version + 1, updated_at = now()
    RETURNING version INTO v;
  RETURN v;
END $$;
REVOKE ALL ON FUNCTION admin_save_default(text, jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION admin_save_default(text, jsonb) TO mc_app;
