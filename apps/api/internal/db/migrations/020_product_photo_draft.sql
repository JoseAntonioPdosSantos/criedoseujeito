-- A photo sent from the shop's own page is a draft until the catalogue is
-- published, like the rest of the shop's changes (decision 0024). A product can
-- have a published photo and a draft one at once; a draft with no content means
-- "remove the photo when publishing".
ALTER TABLE product_image ADD COLUMN state text NOT NULL DEFAULT 'published'
  CHECK (state IN ('published', 'draft'));
ALTER TABLE product_image DROP CONSTRAINT product_image_pkey;
ALTER TABLE product_image ADD PRIMARY KEY (tenant_id, product_id, state);
ALTER TABLE product_image DROP CONSTRAINT product_image_width_check;
ALTER TABLE product_image DROP CONSTRAINT product_image_height_check;
ALTER TABLE product_image ADD CONSTRAINT product_image_size_check CHECK (
  (octet_length(content) = 0 AND width = 0 AND height = 0 AND state = 'draft')
  OR (octet_length(content) > 0 AND width > 0 AND height > 0));
