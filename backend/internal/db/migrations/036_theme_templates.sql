-- Biblioteca global de temas de identidade visual (decisão 0035). Um tema é um ponto de partida de quatro cores:
-- a loja recebe uma cópia dos valores ao escolher, nunca uma dependência. Só a administração da plataforma escreve
-- (papel mc_platform); as lojas só leem os publicados. Nada aqui altera a identidade de nenhuma loja.
--
-- theme_template      o tema: identificador estável e estado (rascunho, publicado, arquivado).
-- theme_template_draft  o que está sendo editado agora (uma linha por tema; `revision` evita sobrescrita silenciosa).
-- theme_template_revision  cada versão publicada, para sempre como foi (só inclusão: sem UPDATE nem DELETE).
CREATE TABLE theme_template (
  id                    uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug                  text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' AND length(slug) <= 40),
  status                text NOT NULL CHECK (status IN ('DRAFT', 'PUBLISHED', 'ARCHIVED')),
  published_revision_id uuid,
  created_at            timestamptz NOT NULL DEFAULT now(),
  created_by            uuid REFERENCES app_user (id),
  updated_at            timestamptz NOT NULL DEFAULT now(),
  updated_by            uuid REFERENCES app_user (id),
  CHECK (status = 'DRAFT' OR published_revision_id IS NOT NULL OR status = 'ARCHIVED')
);

CREATE TABLE theme_template_revision (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  template_id  uuid NOT NULL REFERENCES theme_template (id),
  version      integer NOT NULL CHECK (version >= 1),
  name         text NOT NULL CHECK (length(name) BETWEEN 1 AND 60),
  description  text NOT NULL DEFAULT '' CHECK (length(description) <= 300),
  primary_color    text NOT NULL CHECK (primary_color ~ '^#[0-9A-F]{6}$'),
  secondary_color  text NOT NULL CHECK (secondary_color ~ '^#[0-9A-F]{6}$'),
  accent_color     text NOT NULL CHECK (accent_color ~ '^#[0-9A-F]{6}$'),
  background_color text NOT NULL CHECK (background_color ~ '^#[0-9A-F]{6}$'),
  created_at   timestamptz NOT NULL DEFAULT now(),
  published_by uuid REFERENCES app_user (id),
  UNIQUE (template_id, version),
  UNIQUE (template_id, id)
);
ALTER TABLE theme_template ADD FOREIGN KEY (id, published_revision_id) REFERENCES theme_template_revision (template_id, id);

CREATE TABLE theme_template_draft (
  template_id      uuid PRIMARY KEY REFERENCES theme_template (id),
  revision         integer NOT NULL DEFAULT 1,
  name             text NOT NULL CHECK (length(name) BETWEEN 1 AND 60),
  description      text NOT NULL DEFAULT '' CHECK (length(description) <= 300),
  primary_color    text NOT NULL CHECK (primary_color ~ '^#[0-9A-F]{6}$'),
  secondary_color  text NOT NULL CHECK (secondary_color ~ '^#[0-9A-F]{6}$'),
  accent_color     text NOT NULL CHECK (accent_color ~ '^#[0-9A-F]{6}$'),
  background_color text NOT NULL CHECK (background_color ~ '^#[0-9A-F]{6}$'),
  updated_at       timestamptz NOT NULL DEFAULT now(),
  updated_by       uuid REFERENCES app_user (id)
);

-- O que a administração da plataforma faz fica registrado: quem, o quê, em qual item e em qual requisição.
-- Ao contrário de audit_log, não pertence a nenhuma loja.
CREATE TABLE platform_audit_log (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id   uuid REFERENCES app_user (id),
  action     text NOT NULL,
  subject    text NOT NULL DEFAULT '',
  detail     jsonb NOT NULL DEFAULT '{}',
  request_id text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX platform_audit_log_when ON platform_audit_log (created_at DESC);

GRANT SELECT ON theme_template, theme_template_draft, theme_template_revision TO mc_app;
GRANT SELECT, INSERT ON theme_template, theme_template_draft, theme_template_revision TO mc_platform;
GRANT UPDATE (status, published_revision_id, updated_at, updated_by) ON theme_template TO mc_platform;
GRANT UPDATE (revision, name, description, primary_color, secondary_color, accent_color, background_color, updated_at, updated_by) ON theme_template_draft TO mc_platform;
GRANT SELECT, INSERT ON platform_audit_log TO mc_platform;

-- Os quatro temas iniciais, publicados como versão 1, com as cores exatas. Determinístico: se o tema já existir
-- (mesmo identificador), nada é duplicado nem alterado.
WITH seed AS MATERIALIZED (
  SELECT v.*, gen_random_uuid() AS revision_id FROM (VALUES
    ('terrosa-e-clara', 'Terrosa e clara', 'Tons de terra e dourado sobre fundo creme.', '#624026', '#855A38', '#D6A455', '#FFF9EE'),
    ('verde',           'Verde',           'Verdes profundos com destaque dourado.',     '#285B45', '#396852', '#D6A455', '#F6FAF7'),
    ('violeta',         'Violeta',         'Roxos suaves com destaque lilás.',           '#4B2A7B', '#6B3FA0', '#C9A8F0', '#F7F2FC'),
    ('ametista',        'Ametista',        'Ametista com destaque âmbar.',               '#624478', '#7451B5', '#B68B49', '#F6F5F8')
  ) AS v(slug, name, description, p, s, a, bg)
), new_template AS (
  INSERT INTO theme_template (slug, status, published_revision_id)
  SELECT slug, 'PUBLISHED', revision_id FROM seed ON CONFLICT (slug) DO NOTHING RETURNING id, slug
), rev AS (
  INSERT INTO theme_template_revision (id, template_id, version, name, description, primary_color, secondary_color, accent_color, background_color)
  SELECT s.revision_id, n.id, 1, s.name, s.description, s.p, s.s, s.a, s.bg FROM new_template n JOIN seed s USING (slug)
)
INSERT INTO theme_template_draft (template_id, name, description, primary_color, secondary_color, accent_color, background_color)
SELECT n.id, s.name, s.description, s.p, s.s, s.a, s.bg FROM new_template n JOIN seed s USING (slug);
