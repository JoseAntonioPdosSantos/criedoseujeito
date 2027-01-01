-- O que cada revisão da cozinha olhou, em palavras (decisão 0079): versão da lista de alergênicos, do cardápio e a
-- orientação aplicada. Só acrescenta.
ALTER TABLE order_protection_review ADD COLUMN versions text NOT NULL DEFAULT '' CHECK (length(versions) <= 300);
