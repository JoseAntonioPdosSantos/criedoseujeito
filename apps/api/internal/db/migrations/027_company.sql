-- Dados da empresa, cadastrados pelo dono da loja (decisão 0029): quem é, como falar com a
-- loja e onde fica. Só as validações das próprias colunas; as regras (CPF/CNPJ, CEP, UF) ficam
-- na aplicação. O documento e o endereço são privados, salvo address_public.
ALTER TABLE store_profile
  ADD COLUMN legal_name        text NOT NULL DEFAULT '' CHECK (length(legal_name) <= 120),
  ADD COLUMN responsible_name  text NOT NULL DEFAULT '' CHECK (length(responsible_name) <= 80),
  ADD COLUMN document          text NOT NULL DEFAULT '' CHECK (document ~ '^([0-9]{11}|[0-9A-Z]{14})?$'),
  ADD COLUMN contact_email     text NOT NULL DEFAULT '' CHECK (length(contact_email) <= 254),
  ADD COLUMN contact_phone     text NOT NULL DEFAULT '' CHECK (contact_phone ~ '^(\+[0-9]{10,15})?$'),
  ADD COLUMN address_zip       text NOT NULL DEFAULT '' CHECK (address_zip ~ '^([0-9]{8})?$'),
  ADD COLUMN address_street    text NOT NULL DEFAULT '' CHECK (length(address_street) <= 120),
  ADD COLUMN address_number    text NOT NULL DEFAULT '' CHECK (length(address_number) <= 20),
  ADD COLUMN address_complement text NOT NULL DEFAULT '' CHECK (length(address_complement) <= 60),
  ADD COLUMN address_district  text NOT NULL DEFAULT '' CHECK (length(address_district) <= 80),
  ADD COLUMN address_state     text NOT NULL DEFAULT '' CHECK (address_state ~ '^([A-Z]{2})?$'),
  ADD COLUMN address_public    boolean NOT NULL DEFAULT false;
