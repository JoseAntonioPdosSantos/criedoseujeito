-- Review of what a price change touched, imports of supply costs, plans of fixed expenses and why a closing was
-- changed (decision 0078). Additive.
CREATE TABLE cost_review (
  tenant_id     uuid NOT NULL REFERENCES tenant (id),
  product_id    text NOT NULL CHECK (product_id <> '' AND char_length(product_id) <= 80),
  ingredient_id uuid NOT NULL,
  revision      integer NOT NULL,
  created_at    timestamptz NOT NULL DEFAULT now(),
  done_at       timestamptz,
  done_by       uuid REFERENCES app_user (id),
  done_note     text NOT NULL DEFAULT '' CHECK (char_length(done_note) <= 200),
  PRIMARY KEY (tenant_id, product_id, ingredient_id, revision),
  FOREIGN KEY (tenant_id, ingredient_id) REFERENCES cost_ingredient (tenant_id, id)
);

-- The same file is applied once.
CREATE TABLE cost_import (
  tenant_id  uuid NOT NULL REFERENCES tenant (id),
  file_hash  text NOT NULL CHECK (char_length(file_hash) = 64),
  created    integer NOT NULL,
  updated    integer NOT NULL,
  applied_by uuid REFERENCES app_user (id),
  applied_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (tenant_id, file_hash)
);

-- Fixed expenses expected in a period, kept by version. A planning reference, not accounts to pay.
CREATE TABLE cost_fixed_plan (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id   uuid NOT NULL REFERENCES tenant (id),
  period_from date NOT NULL,
  period_to   date NOT NULL CHECK (period_to >= period_from),
  driver      text NOT NULL CHECK (driver IN ('units', 'hours', 'orders')),
  volume      bigint NOT NULL CHECK (volume BETWEEN 0 AND 100000000),
  items       jsonb NOT NULL CHECK (jsonb_typeof(items) = 'array' AND jsonb_array_length(items) BETWEEN 1 AND 50),
  total_cents bigint NOT NULL CHECK (total_cents BETWEEN 0 AND 100000000000),
  created_by  uuid REFERENCES app_user (id),
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX cost_fixed_plan_of ON cost_fixed_plan (tenant_id, created_at DESC);

ALTER TABLE cost_closing_history ADD COLUMN reason text NOT NULL DEFAULT '' CHECK (char_length(reason) <= 200);

DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['cost_review', 'cost_import', 'cost_fixed_plan'] LOOP
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('ALTER TABLE %I FORCE ROW LEVEL SECURITY', t);
    EXECUTE format($p$CREATE POLICY tenant_isolation ON %I
      USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
      WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)$p$, t);
  END LOOP;
END $$;
GRANT SELECT, INSERT, UPDATE ON cost_review TO mc_app;
GRANT SELECT, INSERT ON cost_import, cost_fixed_plan TO mc_app;
