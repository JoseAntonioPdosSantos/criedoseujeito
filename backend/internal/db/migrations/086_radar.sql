-- Radar Regulatório (decisão 0079): a cobertura por fonte, a versão observada com o seu texto e o dossiê que o
-- próprio sistema monta por regras, para uma pessoa decidir. Nada aqui é publicado nem chega a loja ou cliente.
-- Só acrescenta.

-- As fontes que se pretende acompanhar. Estar na lista não é estar coberta: a cobertura são as tentativas.
CREATE TABLE guide_monitor_source (
  code            text PRIMARY KEY CHECK (code ~ '^[A-Z0-9-]{2,20}$'),
  name            text NOT NULL CHECK (length(name) BETWEEN 1 AND 160),
  jurisdiction    text NOT NULL CHECK (jurisdiction IN ('FEDERAL', 'STATE_OR_MUNICIPAL')),
  url             text NOT NULL CHECK (url = '' OR (url ~ '^https://' AND length(url) <= 500)),
  last_attempt_at timestamptz,
  last_success_at timestamptz,
  last_error      text NOT NULL DEFAULT '' CHECK (length(last_error) <= 300)
);
INSERT INTO guide_monitor_source (code, name, jurisdiction, url) VALUES
  ('RF-01', 'Diário Oficial da União: base de dados abertos', 'FEDERAL', 'https://www.in.gov.br/acesso-a-informacao/dados-abertos/base-de-dados'),
  ('RF-02', 'Imprensa Nacional: edições e matérias', 'FEDERAL', 'https://www.gov.br/imprensanacional/pt-br'),
  ('RF-03', 'Anvisa: portal de legislação', 'FEDERAL', 'https://www.gov.br/anvisa/pt-br'),
  ('RF-04', 'Anvisa: agenda regulatória', 'FEDERAL', 'https://www.gov.br/anvisa/pt-br/assuntos/regulamentacao/agenda-regulatoria'),
  ('RF-05', 'Documentos em que o Guia se apoia', 'FEDERAL', ''),
  ('RF-06', 'Autoridades estaduais e municipais (nenhuma definida)', 'STATE_OR_MUNICIPAL', '');

ALTER TABLE guide_monitor_item
  ADD COLUMN source       text REFERENCES guide_monitor_source (code),
  ADD COLUMN body         text NOT NULL DEFAULT '' CHECK (length(body) <= 20000),
  ADD COLUMN kind         text NOT NULL DEFAULT 'NEW'
    CHECK (kind IN ('NEW', 'CHANGED', 'RECTIFICATION', 'CONSULTATION', 'REVOCATION_MENTIONED')),
  ADD COLUMN published_on date;

ALTER TABLE guide_monitor_run ADD COLUMN partial boolean NOT NULL DEFAULT false;

-- One dossier for each observed version.
CREATE TABLE guide_dossier (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  item_id    uuid NOT NULL UNIQUE REFERENCES guide_monitor_item (id),
  facts      jsonb NOT NULL,
  priority   text NOT NULL CHECK (priority IN ('HIGH', 'MEDIUM', 'LOW')),
  reasons    text[] NOT NULL,
  status     text NOT NULL DEFAULT 'DRAFT' CHECK (status IN ('DRAFT', 'RETURNED', 'CONFIRMED', 'DISMISSED')),
  note       text NOT NULL DEFAULT '' CHECK (length(note) <= 1000),
  version    integer NOT NULL DEFAULT 1,
  decided_by uuid REFERENCES app_user (id),
  decided_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (status = 'DRAFT' OR decided_by IS NOT NULL)
);

GRANT SELECT ON guide_monitor_source TO mc_platform;
GRANT UPDATE (last_attempt_at, last_success_at, last_error) ON guide_monitor_source TO mc_platform;
GRANT SELECT, INSERT ON guide_dossier TO mc_platform;
GRANT UPDATE (status, note, version, decided_by, decided_at) ON guide_dossier TO mc_platform;
