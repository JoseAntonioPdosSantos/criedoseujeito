-- Um cadastro de loja esperando o código enviado ao e-mail. Nada é criado antes de o código voltar. É global:
-- ainda não existe loja. Só o hash do código e da senha é guardado. Aditiva.
CREATE TABLE signup_pending (
  email         text PRIMARY KEY CHECK (length(email) <= 254),
  shop_name     text NOT NULL,
  owner_name    text NOT NULL DEFAULT '',
  password_hash text NOT NULL,
  code_hash     bytea NOT NULL,
  attempts      integer NOT NULL DEFAULT 0,
  created_at    timestamptz NOT NULL DEFAULT now(),
  expires_at    timestamptz NOT NULL
);

GRANT SELECT, INSERT, UPDATE, DELETE ON signup_pending TO mc_app;
