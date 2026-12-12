-- Biblioteca global de modelos de produto (decisão 0013). Cada modelo é o ponto de
-- partida que uma empresa nova copia para o seu catálogo; depois a cópia é dela.
-- Tabelas globais: só a administração da plataforma escreve, por função.

CREATE TABLE product_template (
  key        text PRIMARY KEY CHECK (key ~ '^[a-z0-9-]{1,40}$'),
  name       text NOT NULL CHECK (length(name) BETWEEN 1 AND 80),
  summary    text NOT NULL DEFAULT '' CHECK (length(summary) <= 300),
  commercial text NOT NULL DEFAULT '' CHECK (length(commercial) <= 1000),
  position   integer NOT NULL DEFAULT 0 CHECK (position BETWEEN 0 AND 1000),
  active     boolean NOT NULL DEFAULT true,
  version    integer NOT NULL CHECK (version >= 1),
  definition jsonb NOT NULL CHECK (jsonb_typeof(definition) = 'object'),
  updated_at timestamptz NOT NULL DEFAULT now(),
  updated_by uuid REFERENCES app_user (id)
);

-- Cada versão fica guardada como foi, e nunca muda.
CREATE TABLE product_template_version (
  key        text NOT NULL REFERENCES product_template (key),
  version    integer NOT NULL CHECK (version >= 1),
  name       text NOT NULL,
  summary    text NOT NULL,
  commercial text NOT NULL,
  position   integer NOT NULL,
  active     boolean NOT NULL,
  definition jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid REFERENCES app_user (id),
  PRIMARY KEY (key, version)
);

CREATE FUNCTION template_version_is_final() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION 'uma versão do modelo não pode ser alterada';
END $$;
CREATE TRIGGER product_template_version_final BEFORE UPDATE OR DELETE ON product_template_version
  FOR EACH ROW EXECUTE FUNCTION template_version_is_final();

-- Salvar um modelo. p_expected é a versão que quem edita viu (0 para um modelo novo);
-- se outra pessoa salvou antes, devolve -1 e nada muda. Devolve a versão nova.
CREATE FUNCTION admin_save_template(p_key text, p_name text, p_summary text, p_commercial text, p_position integer,
                                    p_active boolean, p_definition jsonb, p_expected integer, p_admin uuid)
RETURNS integer
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp
AS $$
DECLARE v_current integer; v_next integer;
BEGIN
  SELECT version INTO v_current FROM product_template WHERE key = p_key FOR UPDATE;
  IF NOT FOUND THEN
    IF p_expected <> 0 THEN RETURN -1; END IF;
    v_next := 1;
    INSERT INTO product_template (key, name, summary, commercial, position, active, version, definition, updated_by)
      VALUES (p_key, p_name, p_summary, p_commercial, p_position, p_active, 1, p_definition, p_admin);
  ELSE
    IF v_current <> p_expected THEN RETURN -1; END IF;
    v_next := v_current + 1;
    UPDATE product_template SET name = p_name, summary = p_summary, commercial = p_commercial, position = p_position,
           active = p_active, version = v_next, definition = p_definition, updated_at = now(), updated_by = p_admin
      WHERE key = p_key;
  END IF;
  INSERT INTO product_template_version (key, version, name, summary, commercial, position, active, definition, created_by)
    VALUES (p_key, v_next, p_name, p_summary, p_commercial, p_position, p_active, p_definition, p_admin);
  RETURN v_next;
END $$;

REVOKE ALL ON FUNCTION admin_save_template(text, text, text, text, integer, boolean, jsonb, integer, uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION admin_save_template(text, text, text, text, integer, boolean, jsonb, integer, uuid) TO mc_app;
GRANT SELECT ON product_template, product_template_version TO mc_app;
