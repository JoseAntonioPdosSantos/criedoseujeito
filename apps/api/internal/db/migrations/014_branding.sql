-- Identidade visual de cada empresa (decisão 0014): rascunho, revisões imutáveis
-- e as imagens (logo e ícone). A revisão publicada é sempre a mais recente; voltar
-- a uma versão antiga cria uma revisão nova, e o histórico nunca muda.
-- Tudo isolado por empresa com RLS, como o resto do negócio.

CREATE TABLE brand_asset (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id    uuid NOT NULL REFERENCES tenant (id),
  kind         text NOT NULL CHECK (kind IN ('LOGO', 'ICON')),
  content_type text NOT NULL CHECK (content_type = 'image/png'),
  width        integer NOT NULL CHECK (width BETWEEN 1 AND 4096),
  height       integer NOT NULL CHECK (height BETWEEN 1 AND 4096),
  bytes        bytea NOT NULL CHECK (length(bytes) BETWEEN 1 AND 2000000),
  digest       text NOT NULL,
  created_at   timestamptz NOT NULL DEFAULT now(),
  created_by   uuid REFERENCES app_user (id),
  UNIQUE (tenant_id, id)
);

CREATE TABLE brand_draft (
  tenant_id  uuid PRIMARY KEY REFERENCES tenant (id),
  revision   integer NOT NULL CHECK (revision >= 1),
  config     jsonb NOT NULL CHECK (jsonb_typeof(config) = 'object'),
  updated_by uuid REFERENCES app_user (id),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE brand_revision (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id      uuid NOT NULL REFERENCES tenant (id),
  version        integer NOT NULL CHECK (version >= 1),
  schema_version integer NOT NULL CHECK (schema_version >= 1),
  config         jsonb NOT NULL CHECK (jsonb_typeof(config) = 'object'),
  source_version integer,
  created_by     uuid REFERENCES app_user (id),
  published_at   timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id, version)
);

CREATE FUNCTION brand_revision_is_final() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION 'uma revisão publicada da identidade visual não pode ser alterada';
END $$;
CREATE TRIGGER brand_revision_final BEFORE UPDATE OR DELETE ON brand_revision
  FOR EACH ROW EXECUTE FUNCTION brand_revision_is_final();

ALTER TABLE brand_asset ENABLE ROW LEVEL SECURITY;
ALTER TABLE brand_asset FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON brand_asset
  USING (tenant_id = current_tenant_id()) WITH CHECK (tenant_id = current_tenant_id());
ALTER TABLE brand_draft ENABLE ROW LEVEL SECURITY;
ALTER TABLE brand_draft FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON brand_draft
  USING (tenant_id = current_tenant_id()) WITH CHECK (tenant_id = current_tenant_id());
ALTER TABLE brand_revision ENABLE ROW LEVEL SECURITY;
ALTER TABLE brand_revision FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON brand_revision
  USING (tenant_id = current_tenant_id()) WITH CHECK (tenant_id = current_tenant_id());

GRANT SELECT, INSERT ON brand_asset TO mc_app;
GRANT SELECT, INSERT, UPDATE ON brand_draft TO mc_app;
GRANT SELECT, INSERT ON brand_revision TO mc_app;
