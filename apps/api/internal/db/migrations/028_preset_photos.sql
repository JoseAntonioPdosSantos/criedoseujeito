-- Fotos dos modelos predefinidos de um produto (decisão 0031). A chave da foto continua em
-- product_id: "produto" (como sempre), "produto.modelo" (foto principal do modelo) e
-- "produto.modelo.N" (fotos extras, N de 2 a 5). Mesmo rascunho/publicação, mesma RLS.
ALTER TABLE product_image DROP CONSTRAINT product_image_product_id_check;
ALTER TABLE product_image ADD CONSTRAINT product_image_product_id_check
  CHECK (product_id ~ '^[a-z0-9-]{1,40}(\.[a-z0-9-]{1,40}(\.[2-5])?)?$');
