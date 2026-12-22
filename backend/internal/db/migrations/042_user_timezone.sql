-- O fuso de cada pessoa (decisão 0039): tudo é gravado em um só fuso (UTC) e mostrado no fuso de quem vê.
-- Vazio: ainda não informado; a tela usa o do aparelho. Aditiva.
ALTER TABLE app_user ADD COLUMN timezone text NOT NULL DEFAULT '' CHECK (length(timezone) <= 64);
ALTER TABLE customer_account ADD COLUMN timezone text NOT NULL DEFAULT '' CHECK (length(timezone) <= 64);
-- A API só lê app_user; o que ela pode escrever é esta coluna.
GRANT UPDATE (timezone) ON app_user TO mc_app;
