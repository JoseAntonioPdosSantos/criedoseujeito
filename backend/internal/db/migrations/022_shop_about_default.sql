-- O texto "sobre" da loja (a frase do topo da vitrine) vem do molde: a loja
-- nova recebe uma cópia que a confeiteira edita no painel.
UPDATE platform_default
   SET value = value || '{"aboutText": "Bolos, doces e encomendas feitos sob medida."}'::jsonb, version = version + 1, updated_at = now()
 WHERE key = 'shop';

-- Lojas que ainda não escreveram o texto ficam com a cópia do molde (a política
-- de linhas vale também para o dono do esquema, por isso loja a loja).
DO $$
DECLARE t uuid;
BEGIN
  FOR t IN SELECT id FROM tenant LOOP
    PERFORM set_config('app.tenant_id', t::text, true);
    UPDATE store_profile
       SET about_text = (SELECT value->>'aboutText' FROM platform_default WHERE key = 'shop'), updated_at = now()
     WHERE btrim(about_text) = '';
  END LOOP;
  PERFORM set_config('app.tenant_id', '', true);
END $$;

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
  INSERT INTO store_profile (tenant_id, about_text)
    SELECT v_tenant, coalesce(value->>'aboutText', '') FROM platform_default WHERE key = 'shop';
  INSERT INTO chat_menu (tenant_id, enabled, menu) SELECT v_tenant, true, value FROM platform_default WHERE key = 'chat_menu';
  RETURN v_tenant;
END $$;
