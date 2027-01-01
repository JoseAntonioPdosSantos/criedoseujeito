-- The seven known errors of cost and margin (decision 0076). Everything here is additive or widens a check: no
-- kept order, snapshot or price is rewritten.

-- What a supply is, and how its cost behaves. Time (min, h) and length (cm, m) join weight, volume and units.
ALTER TABLE cost_ingredient
  ADD COLUMN category  text NOT NULL DEFAULT 'material' CHECK (category IN ('material', 'packaging', 'labor', 'energy', 'service', 'other')),
  ADD COLUMN behaviour text NOT NULL DEFAULT 'variable' CHECK (behaviour IN ('variable', 'fixed')),
  DROP CONSTRAINT cost_ingredient_kind_check,
  DROP CONSTRAINT cost_ingredient_purchase_unit_check,
  DROP CONSTRAINT cost_ingredient_check;
ALTER TABLE cost_ingredient
  ADD CONSTRAINT cost_ingredient_kind_check CHECK (kind IN ('mass', 'volume', 'unit', 'time', 'length')),
  ADD CONSTRAINT cost_ingredient_unit_check CHECK (
       (kind = 'mass' AND purchase_unit IN ('kg', 'g')) OR (kind = 'volume' AND purchase_unit IN ('L', 'ml'))
    OR (kind = 'unit' AND purchase_unit = 'un') OR (kind = 'time' AND purchase_unit IN ('h', 'min'))
    OR (kind = 'length' AND purchase_unit IN ('m', 'cm')));

-- How a sheet's cost enters a sale: nothing said (''), once per product, once per order, once per lot of per_units
-- pieces, or by the weight of the product.
ALTER TABLE cost_sheet
  ADD COLUMN incidence text NOT NULL DEFAULT '' CHECK (incidence IN ('', 'unit', 'order', 'lot', 'kg')),
  ADD COLUMN per_units integer CHECK (per_units BETWEEN 1 AND 1000000),
  ADD COLUMN note      text NOT NULL DEFAULT '' CHECK (char_length(note) <= 200),
  DROP CONSTRAINT cost_sheet_output_kind_check,
  DROP CONSTRAINT cost_sheet_output_unit_check,
  DROP CONSTRAINT cost_sheet_check;
ALTER TABLE cost_sheet
  ADD CONSTRAINT cost_sheet_output_kind_check CHECK (output_kind IN ('mass', 'volume', 'unit', 'time', 'length')),
  ADD CONSTRAINT cost_sheet_unit_check CHECK (
       (output_kind = 'mass' AND output_unit IN ('kg', 'g')) OR (output_kind = 'volume' AND output_unit IN ('L', 'ml'))
    OR (output_kind = 'unit' AND output_unit = 'un') OR (output_kind = 'time' AND output_unit IN ('h', 'min'))
    OR (output_kind = 'length' AND output_unit IN ('m', 'cm')));

-- The stage a line's correction belongs to, so the same loss is not counted twice (yield and correction).
ALTER TABLE cost_sheet_line
  ADD COLUMN loss_stage text NOT NULL DEFAULT '' CHECK (loss_stage IN ('', 'prep', 'cut', 'process', 'finish')),
  DROP CONSTRAINT cost_sheet_line_unit_check;
ALTER TABLE cost_sheet_line
  ADD CONSTRAINT cost_sheet_line_unit_check CHECK (unit IN ('kg', 'g', 'L', 'ml', 'un', 'h', 'min', 'm', 'cm'));
ALTER TABLE cost_consumption DROP CONSTRAINT cost_consumption_unit_check;
ALTER TABLE cost_consumption
  ADD CONSTRAINT cost_consumption_unit_check CHECK (unit IN ('', 'kg', 'g', 'L', 'ml', 'un', 'h', 'min', 'm', 'cm'));

-- What the shop declared about a product that the sheets cannot say: no base cost applies, and whether it takes
-- packaging ('included' means it is already inside a cost typed as a whole).
CREATE TABLE cost_product (
  tenant_id  uuid NOT NULL REFERENCES tenant (id),
  product_id text NOT NULL CHECK (product_id <> '' AND char_length(product_id) <= 80),
  base       text NOT NULL DEFAULT '' CHECK (base IN ('', 'not_applicable')),
  packaging  text NOT NULL DEFAULT '' CHECK (packaging IN ('', 'required', 'included', 'not_applicable')),
  revision   integer NOT NULL DEFAULT 1,
  updated_at timestamptz NOT NULL DEFAULT now(),
  updated_by uuid REFERENCES app_user (id),
  PRIMARY KEY (tenant_id, product_id)
);

-- The value settled with the customer when an order had items without a price. Written once, at confirmation.
CREATE TABLE order_agreement (
  tenant_id      uuid NOT NULL REFERENCES tenant (id),
  order_id       uuid NOT NULL,
  products_cents bigint NOT NULL CHECK (products_cents BETWEEN 0 AND 100000000000),
  delivery_cents bigint NOT NULL CHECK (delivery_cents BETWEEN 0 AND 100000000000),
  recorded_by    uuid REFERENCES app_user (id),
  recorded_at    timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (tenant_id, order_id),
  FOREIGN KEY (tenant_id, order_id) REFERENCES customer_order (tenant_id, id)
);

-- Which calculation wrote a kept cost. 1 is the one with the known errors; what it wrote stays as it was.
ALTER TABLE order_cost_snapshot ADD COLUMN calc_version smallint NOT NULL DEFAULT 1;
ALTER TABLE order_cost_snapshot ADD COLUMN fixed_direct_micro bigint NOT NULL DEFAULT 0 CHECK (fixed_direct_micro >= 0);

-- A contribution target of its own, and whether the "fees" rate was reviewed since it stopped meaning losses too.
ALTER TABLE cost_policy
  ADD COLUMN target_contribution_bps integer CHECK (target_contribution_bps BETWEEN 0 AND 9500),
  ADD COLUMN loss_reviewed boolean NOT NULL DEFAULT false;

-- Later facts about a confirmed order: a correction of a wrong calculation with its evidence, a discount, a refund,
-- rework, a gift, a cost incurred by a cancelled order. Append only; undoing one is another one that points at it.
CREATE TABLE order_adjustment (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id       uuid NOT NULL REFERENCES tenant (id),
  order_id        uuid NOT NULL,
  kind            text NOT NULL CHECK (kind IN ('cost_correction', 'incurred_cost', 'discount', 'refund', 'rework', 'gift', 'substitution', 'partial_delivery', 'reversal')),
  revenue_cents   bigint NOT NULL DEFAULT 0 CHECK (revenue_cents BETWEEN -100000000000 AND 100000000000),
  cost_micro      bigint NOT NULL DEFAULT 0 CHECK (cost_micro BETWEEN -1000000000000000 AND 1000000000000000),
  competence_date date NOT NULL,
  reason          text NOT NULL CHECK (char_length(reason) BETWEEN 3 AND 300),
  evidence        text NOT NULL CHECK (char_length(evidence) BETWEEN 3 AND 300),
  idempotency_key text NOT NULL CHECK (char_length(idempotency_key) BETWEEN 8 AND 80),
  reverses        uuid,
  created_by      uuid REFERENCES app_user (id),
  created_at      timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id, id),
  UNIQUE (tenant_id, idempotency_key),
  UNIQUE (tenant_id, reverses),
  FOREIGN KEY (tenant_id, order_id) REFERENCES customer_order (tenant_id, id),
  FOREIGN KEY (tenant_id, reverses) REFERENCES order_adjustment (tenant_id, id),
  CHECK ((kind = 'reversal') = (reverses IS NOT NULL))
);
CREATE INDEX order_adjustment_of ON order_adjustment (tenant_id, order_id, created_at);

DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['cost_product', 'order_agreement', 'order_adjustment'] LOOP
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('ALTER TABLE %I FORCE ROW LEVEL SECURITY', t);
    EXECUTE format($p$CREATE POLICY tenant_isolation ON %I
      USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
      WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)$p$, t);
  END LOOP;
END $$;
GRANT SELECT, INSERT, UPDATE ON cost_product TO mc_app;
GRANT SELECT, INSERT ON order_agreement, order_adjustment TO mc_app;
