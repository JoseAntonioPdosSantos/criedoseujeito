-- The public shop (decision 0022): a visitor proves the phone with a code the
-- shop's WhatsApp sends, and each product can carry a photo.

-- One code at a time per (shop, phone). Only a hash is kept, and a code dies
-- after a few wrong tries, so six digits cannot be guessed.
CREATE TABLE phone_code (
  tenant_id  uuid NOT NULL REFERENCES tenant (id),
  phone      text NOT NULL CHECK (phone ~ '^\+[1-9][0-9]{7,14}$'),
  code_hash  bytea NOT NULL,
  attempts   integer NOT NULL DEFAULT 0 CHECK (attempts >= 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL,
  PRIMARY KEY (tenant_id, phone)
);

-- The photo of a product, written again by the system (see package photos).
CREATE TABLE product_image (
  tenant_id  uuid NOT NULL REFERENCES tenant (id),
  product_id text NOT NULL CHECK (product_id ~ '^[a-z0-9-]{1,40}$'),
  content    bytea NOT NULL CHECK (octet_length(content) <= 3145728),
  width      integer NOT NULL CHECK (width > 0),
  height     integer NOT NULL CHECK (height > 0),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (tenant_id, product_id)
);

ALTER TABLE phone_code ENABLE ROW LEVEL SECURITY;
ALTER TABLE phone_code FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON phone_code
  USING (tenant_id = current_tenant_id()) WITH CHECK (tenant_id = current_tenant_id());

ALTER TABLE product_image ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_image FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON product_image
  USING (tenant_id = current_tenant_id()) WITH CHECK (tenant_id = current_tenant_id());

GRANT SELECT, INSERT, UPDATE, DELETE ON phone_code, product_image TO mc_app;
