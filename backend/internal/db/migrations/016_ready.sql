-- Ready-made sales ("pronta entrega"): what the shop has made today, sold from
-- that stock. A reservation is an order of its own kind, so the shop answers it
-- where it answers every other order.
CREATE TABLE ready_item (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id   uuid NOT NULL REFERENCES tenant (id),
  name        text NOT NULL CHECK (length(name) BETWEEN 1 AND 80),
  price_cents bigint NOT NULL CHECK (price_cents BETWEEN 0 AND 100000000),
  contains    text[] NOT NULL DEFAULT '{}',
  may_contain text[] NOT NULL DEFAULT '{}',
  archived    boolean NOT NULL DEFAULT false,
  created_at  timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id, id)
);

-- Whether today's sales are open, until when, and how long a reservation waits.
CREATE TABLE ready_day (
  tenant_id    uuid NOT NULL REFERENCES tenant (id),
  day          date NOT NULL,
  open         boolean NOT NULL,
  closes       text NOT NULL CHECK (closes ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'),
  hold_minutes integer NOT NULL CHECK (hold_minutes BETWEEN 10 AND 720),
  PRIMARY KEY (tenant_id, day)
);

-- How many of each item the day has, reserved ones included.
CREATE TABLE ready_stock (
  tenant_id uuid NOT NULL,
  day       date NOT NULL,
  item_id   uuid NOT NULL,
  quantity  integer NOT NULL CHECK (quantity BETWEEN 0 AND 10000),
  PRIMARY KEY (tenant_id, day, item_id),
  FOREIGN KEY (tenant_id, item_id) REFERENCES ready_item (tenant_id, id)
);

ALTER TABLE ready_item ENABLE ROW LEVEL SECURITY;
ALTER TABLE ready_item FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON ready_item
  USING (tenant_id = current_tenant_id()) WITH CHECK (tenant_id = current_tenant_id());
ALTER TABLE ready_day ENABLE ROW LEVEL SECURITY;
ALTER TABLE ready_day FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON ready_day
  USING (tenant_id = current_tenant_id()) WITH CHECK (tenant_id = current_tenant_id());
ALTER TABLE ready_stock ENABLE ROW LEVEL SECURITY;
ALTER TABLE ready_stock FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON ready_stock
  USING (tenant_id = current_tenant_id()) WITH CHECK (tenant_id = current_tenant_id());

GRANT SELECT, INSERT, UPDATE ON ready_item, ready_day, ready_stock TO mc_app;

ALTER TABLE customer_order ADD COLUMN kind text NOT NULL DEFAULT 'ENCOMENDA' CHECK (kind IN ('ENCOMENDA', 'PRONTA'));

-- What was ordered still cannot change, its kind included.
CREATE OR REPLACE FUNCTION order_keep_snapshot() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF (NEW.tenant_id, NEW.link_id, NEW.protocol, NEW.day, NEW.time_window, NEW.points, NEW.load, NEW.kind, NEW.total_cents,
      NEW.floor_cents, NEW.ceiling_cents, NEW.partial, NEW.snapshot, NEW.created_at)
     IS DISTINCT FROM
     (OLD.tenant_id, OLD.link_id, OLD.protocol, OLD.day, OLD.time_window, OLD.points, OLD.load, OLD.kind, OLD.total_cents,
      OLD.floor_cents, OLD.ceiling_cents, OLD.partial, OLD.snapshot, OLD.created_at) THEN
    RAISE EXCEPTION 'what was ordered cannot be changed';
  END IF;
  RETURN NEW;
END $$;
