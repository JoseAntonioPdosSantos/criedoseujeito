-- Pedidos de nova senha de quem trabalha numa loja. É global, como app_user: a senha é da pessoa, não da loja.
-- Só o hash do token fica no banco; cada um vale pouco tempo e uma vez. Aditiva.
CREATE TABLE password_reset (
  token_hash bytea PRIMARY KEY,
  user_id    uuid NOT NULL REFERENCES app_user (id) ON DELETE CASCADE,
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX password_reset_user ON password_reset (user_id);

GRANT SELECT, INSERT, DELETE ON password_reset TO mc_app;
GRANT UPDATE (password_hash) ON app_user TO mc_app;
