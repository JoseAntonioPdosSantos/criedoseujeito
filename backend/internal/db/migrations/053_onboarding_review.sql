-- Primeiros passos (decisão 0054): a revisão da loja pode ser dispensada, e isso fica registrado.
-- Só acrescenta.
ALTER TABLE tenant ADD COLUMN review_skipped_at timestamptz;
GRANT UPDATE (review_skipped_at) ON tenant TO mc_app;
