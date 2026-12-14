-- What each order makes, product by product, so that every production of the
-- agenda fills up on its own. Orders made before this count by their points.
ALTER TABLE customer_order ADD COLUMN load jsonb NOT NULL DEFAULT '{}';

-- What was ordered still cannot change, the load included.
CREATE OR REPLACE FUNCTION order_keep_snapshot() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF (NEW.tenant_id, NEW.link_id, NEW.protocol, NEW.day, NEW.time_window, NEW.points, NEW.load, NEW.total_cents,
      NEW.floor_cents, NEW.ceiling_cents, NEW.partial, NEW.snapshot, NEW.created_at)
     IS DISTINCT FROM
     (OLD.tenant_id, OLD.link_id, OLD.protocol, OLD.day, OLD.time_window, OLD.points, OLD.load, OLD.total_cents,
      OLD.floor_cents, OLD.ceiling_cents, OLD.partial, OLD.snapshot, OLD.created_at) THEN
    RAISE EXCEPTION 'what was ordered cannot be changed';
  END IF;
  RETURN NEW;
END $$;
