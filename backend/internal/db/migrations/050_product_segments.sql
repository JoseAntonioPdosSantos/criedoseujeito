-- Segments of the model library (decision 0048): a model belongs to one, and a shop only sees and receives the models
-- of its own. Everything that exists today is confectionery and bakery.
CREATE TABLE product_segment (
  key      text PRIMARY KEY CHECK (key ~ '^[a-z0-9-]{1,40}$'),
  name     text NOT NULL UNIQUE CHECK (length(name) BETWEEN 1 AND 80),
  position integer NOT NULL DEFAULT 0 CHECK (position BETWEEN 0 AND 1000)
);
INSERT INTO product_segment (key, name) VALUES ('confeitaria', 'Confeitaria e padaria');

ALTER TABLE product_template ADD COLUMN segment_key text NOT NULL DEFAULT 'confeitaria' REFERENCES product_segment (key);
ALTER TABLE tenant ADD COLUMN segment_key text NOT NULL DEFAULT 'confeitaria' REFERENCES product_segment (key);

GRANT SELECT ON product_segment TO mc_app, mc_platform;
GRANT INSERT, UPDATE ON product_segment TO mc_platform;
