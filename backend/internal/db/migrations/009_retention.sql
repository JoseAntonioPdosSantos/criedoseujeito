-- Retention and erasure of personal data. What a person gave (name, number,
-- address, texts, pictures) is emptied or deleted; the order itself stays as
-- history, without anyone's data.

ALTER TABLE order_pii ADD COLUMN erased_at timestamptz;
GRANT UPDATE ON order_pii TO mc_app;

-- The only change allowed to personal data is to erase all of it, once.
CREATE FUNCTION order_pii_guard() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF OLD.erased_at IS NOT NULL OR NEW.erased_at IS NULL
     OR (NEW.tenant_id, NEW.order_id) IS DISTINCT FROM (OLD.tenant_id, OLD.order_id)
     OR NEW.contact_name <> '' OR NEW.phone <> '' OR NEW.address <> '' OR NEW.cake_message <> '' OR NEW.notes <> '' THEN
    RAISE EXCEPTION 'personal data can only be erased';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER order_pii_guard BEFORE UPDATE ON order_pii
  FOR EACH ROW EXECUTE FUNCTION order_pii_guard();

-- A link whose person asked to be erased keeps its row (orders point to it)
-- but no number, name or token.
ALTER TABLE customer_link ADD COLUMN erased_at timestamptz;
ALTER TABLE customer_link DROP CONSTRAINT customer_link_phone_check;
ALTER TABLE customer_link ADD CONSTRAINT customer_link_phone_check CHECK (
  phone ~ '^\+[1-9][0-9]{7,14}$' OR (erased_at IS NOT NULL AND phone = 'apagado:' || id::text));

-- A picture of an order is deleted only by erasure, which says so first.
CREATE OR REPLACE FUNCTION order_photo_guard() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    IF OLD.order_id IS NOT NULL AND current_setting('app.erasing', true) IS DISTINCT FROM 'on' THEN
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
