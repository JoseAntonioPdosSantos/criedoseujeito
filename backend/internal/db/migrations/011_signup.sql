-- Entrada de novas empresas (decisão 0011): cadastro pelo link público, pela
-- plataforma e pela linha de comando, e a área de quem administra a plataforma.

ALTER TABLE tenant
  ADD COLUMN owner_name    text NOT NULL DEFAULT '' CHECK (length(owner_name) <= 80),
  ADD COLUMN signup_source text NOT NULL DEFAULT 'CLI' CHECK (signup_source IN ('SELF', 'ADMIN', 'CLI'));
CREATE INDEX tenant_created ON tenant (created_at DESC);
CREATE INDEX tenant_status ON tenant (status);

-- Quem administra a plataforma. Não tem loja: entra por /admin, com sessão própria.
CREATE TABLE platform_admin (
  user_id    uuid PRIMARY KEY REFERENCES app_user (id),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE admin_session (
  token_hash   bytea PRIMARY KEY,
  user_id      uuid NOT NULL REFERENCES platform_admin (user_id) ON DELETE CASCADE,
  created_at   timestamptz NOT NULL DEFAULT now(),
  last_seen_at timestamptz NOT NULL DEFAULT now(),
  expires_at   timestamptz NOT NULL
);
CREATE INDEX admin_session_user ON admin_session (user_id);

-- O papel da API não cria lojas nem usuários por conta própria. Estas funções
-- fazem só isto, em uma transação, com os dados já validados pela API: criar a
-- loja com a dona e o perfil, e ativar ou suspender uma loja.
CREATE FUNCTION signup_shop(p_slug text, p_name text, p_owner_name text, p_email text, p_hash text, p_source text)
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
  PERFORM set_config('app.tenant_id', v_tenant::text, true);
  INSERT INTO store_profile (tenant_id) VALUES (v_tenant);
  RETURN v_tenant;
END $$;

CREATE FUNCTION admin_set_shop_status(p_id uuid, p_status text) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp
AS $$
BEGIN
  IF p_status NOT IN ('ATIVA', 'SUSPENSA') THEN
    RAISE EXCEPTION 'situação inválida' USING ERRCODE = '22023';
  END IF;
  UPDATE tenant SET status = p_status WHERE id = p_id AND status IN ('ATIVA', 'SUSPENSA', 'PENDENTE');
  RETURN FOUND;
END $$;

REVOKE ALL ON FUNCTION signup_shop(text, text, text, text, text, text) FROM PUBLIC;
REVOKE ALL ON FUNCTION admin_set_shop_status(uuid, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION signup_shop(text, text, text, text, text, text) TO mc_app;
GRANT EXECUTE ON FUNCTION admin_set_shop_status(uuid, text) TO mc_app;
GRANT SELECT ON platform_admin TO mc_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON admin_session TO mc_app;
