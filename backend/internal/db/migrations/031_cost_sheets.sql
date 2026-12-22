-- Fichas técnicas e receitas (decisão 0034, entrega 3A). Uma ficha é a composição de um
-- custo: linhas de insumos ou de outras receitas, com quantidade, unidade e fator de correção,
-- ou um custo manual (nunca os dois). Duas espécies:
--   recipe  receita reutilizável, com nome ("Brigadeiro de 1 kg"), que outras fichas podem usar;
--   target  ficha de um componente do catálogo (produto, atributo, opção e, se a opção tem preço por
--           tamanho, a coluna do tamanho). A opção é só um texto: o catálogo continua sendo dono dela.
-- O custo é calculado pelo Go (internal/costing), nunca guardado como verdade: o que se guarda no
-- histórico é uma fotografia da composição. Nada se apaga: inativa-se.
CREATE TABLE cost_sheet (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id        uuid NOT NULL REFERENCES tenant (id),
  kind             text NOT NULL CHECK (kind IN ('recipe', 'target')),
  name             text NOT NULL DEFAULT '' CHECK (char_length(name) <= 80 AND name = btrim(name)),
  product_id       text NOT NULL DEFAULT '' CHECK (char_length(product_id) <= 80),
  attr_id          text NOT NULL DEFAULT '' CHECK (char_length(attr_id) <= 80),
  option_id        text NOT NULL DEFAULT '' CHECK (char_length(option_id) <= 80),
  column_key       text NOT NULL DEFAULT '' CHECK (char_length(column_key) <= 80),
  output_kind      text NOT NULL CHECK (output_kind IN ('mass', 'volume', 'unit')),
  output_unit      text NOT NULL CHECK (output_unit IN ('kg', 'g', 'L', 'ml', 'un')),
  output_qty_milli bigint NOT NULL CHECK (output_qty_milli BETWEEN 1 AND 1000000000),
  manual_cost_cents bigint CHECK (manual_cost_cents BETWEEN 0 AND 100000000),
  active           boolean NOT NULL DEFAULT true,
  revision         integer NOT NULL DEFAULT 1,
  created_at       timestamptz NOT NULL DEFAULT now(),
  updated_at       timestamptz NOT NULL DEFAULT now(),
  updated_by       uuid REFERENCES app_user (id),
  UNIQUE (tenant_id, id),
  CHECK ((output_kind = 'mass' AND output_unit IN ('kg', 'g'))
      OR (output_kind = 'volume' AND output_unit IN ('L', 'ml'))
      OR (output_kind = 'unit' AND output_unit = 'un')),
  CHECK ((kind = 'recipe' AND char_length(name) >= 1 AND product_id = '' AND attr_id = '' AND option_id = '' AND column_key = '')
      OR (kind = 'target' AND name = '' AND product_id <> '' AND (attr_id <> '' OR option_id = ''))) -- sem atributo, só a base do produto
);
-- Receitas ativas não repetem o nome; um componente do catálogo tem uma ficha ativa só.
CREATE UNIQUE INDEX cost_sheet_recipe_name ON cost_sheet (tenant_id, lower(name)) WHERE kind = 'recipe' AND active;
CREATE UNIQUE INDEX cost_sheet_target ON cost_sheet (tenant_id, product_id, attr_id, option_id, column_key) WHERE kind = 'target' AND active;
CREATE INDEX cost_sheet_list ON cost_sheet (tenant_id, kind, active);

CREATE TABLE cost_sheet_line (
  tenant_id      uuid NOT NULL,
  sheet_id       uuid NOT NULL,
  position       integer NOT NULL CHECK (position BETWEEN 1 AND 50),
  ingredient_id  uuid,
  ref_sheet_id   uuid,
  qty_milli      bigint NOT NULL CHECK (qty_milli BETWEEN 1 AND 1000000000),
  unit           text NOT NULL CHECK (unit IN ('kg', 'g', 'L', 'ml', 'un')),
  correction_bps integer NOT NULL DEFAULT 10000 CHECK (correction_bps BETWEEN 10000 AND 100000),
  PRIMARY KEY (sheet_id, position),
  FOREIGN KEY (tenant_id, sheet_id) REFERENCES cost_sheet (tenant_id, id),
  FOREIGN KEY (tenant_id, ingredient_id) REFERENCES cost_ingredient (tenant_id, id),
  FOREIGN KEY (tenant_id, ref_sheet_id) REFERENCES cost_sheet (tenant_id, id),
  CHECK ((ingredient_id IS NOT NULL) <> (ref_sheet_id IS NOT NULL)),
  CHECK (ref_sheet_id IS NULL OR ref_sheet_id <> sheet_id)
);
CREATE INDEX cost_sheet_line_ingredient ON cost_sheet_line (tenant_id, ingredient_id) WHERE ingredient_id IS NOT NULL;
CREATE INDEX cost_sheet_line_ref ON cost_sheet_line (tenant_id, ref_sheet_id) WHERE ref_sheet_id IS NOT NULL;

-- Uma fotografia da ficha a cada revisão: só inclusão.
CREATE TABLE cost_sheet_history (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id     uuid NOT NULL,
  sheet_id      uuid NOT NULL,
  revision      integer NOT NULL,
  event         text NOT NULL CHECK (event IN ('created', 'edited', 'deactivated', 'reactivated')),
  snapshot      jsonb NOT NULL,
  unit_cost_micro bigint,
  state         text NOT NULL CHECK (state IN ('complete', 'partial', 'unavailable')),
  changed_by    uuid REFERENCES app_user (id),
  changed_at    timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (tenant_id, sheet_id) REFERENCES cost_sheet (tenant_id, id)
);
CREATE INDEX cost_sheet_history_of ON cost_sheet_history (tenant_id, sheet_id, changed_at DESC);

ALTER TABLE cost_sheet ENABLE ROW LEVEL SECURITY;
ALTER TABLE cost_sheet FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON cost_sheet
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);
ALTER TABLE cost_sheet_line ENABLE ROW LEVEL SECURITY;
ALTER TABLE cost_sheet_line FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON cost_sheet_line
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);
ALTER TABLE cost_sheet_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE cost_sheet_history FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON cost_sheet_history
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);

-- A ficha não se apaga. As linhas são trocadas inteiras a cada edição (o histórico guarda a anterior);
-- por isso só elas aceitam DELETE. O histórico não se altera.
GRANT SELECT, INSERT, UPDATE ON cost_sheet TO mc_app;
GRANT SELECT, INSERT, DELETE ON cost_sheet_line TO mc_app;
GRANT SELECT, INSERT ON cost_sheet_history TO mc_app;
