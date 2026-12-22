-- Reference photos of a customer. The image itself is kept outside the
-- database, in a private folder; this table says whose it is and where it is
-- used. A photo is first sent alone (order_id empty) and joins the order when
-- the order is sent. After that it never changes.
CREATE TABLE order_photo (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id  uuid NOT NULL REFERENCES tenant (id),
  link_id    uuid NOT NULL,
  order_id   uuid,
  width      integer NOT NULL CHECK (width > 0),
  height     integer NOT NULL CHECK (height > 0),
  bytes      integer NOT NULL CHECK (bytes > 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id, id),
  FOREIGN KEY (tenant_id, link_id) REFERENCES customer_link (tenant_id, id),
  FOREIGN KEY (tenant_id, order_id) REFERENCES customer_order (tenant_id, id)
);
CREATE INDEX order_photo_order ON order_photo (tenant_id, order_id);
CREATE INDEX order_photo_loose ON order_photo (tenant_id, link_id) WHERE order_id IS NULL;

-- The only change allowed is joining an order; only a loose photo is deleted.
CREATE FUNCTION order_photo_guard() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    IF OLD.order_id IS NOT NULL THEN
      RAISE EXCEPTION 'a photo of an order cannot be deleted here';
    END IF;
    RETURN OLD;
  END IF;
  IF OLD.order_id IS NOT NULL
     OR (NEW.id, NEW.tenant_id, NEW.link_id, NEW.width, NEW.height, NEW.bytes, NEW.created_at)
        IS DISTINCT FROM (OLD.id, OLD.tenant_id, OLD.link_id, OLD.width, OLD.height, OLD.bytes, OLD.created_at) THEN
    RAISE EXCEPTION 'a photo cannot be changed';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER order_photo_guard BEFORE UPDATE OR DELETE ON order_photo
  FOR EACH ROW EXECUTE FUNCTION order_photo_guard();

ALTER TABLE order_photo ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_photo FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON order_photo
  USING (tenant_id = current_tenant_id()) WITH CHECK (tenant_id = current_tenant_id());
GRANT SELECT, INSERT, UPDATE, DELETE ON order_photo TO mc_app;
