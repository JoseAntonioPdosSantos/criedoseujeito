-- The customer's own account, above the shops. It is global: one person, one
-- verified phone number, however many shops they ordered from. The phone comes
-- from the link the system sent to that number; a password is optional and, with
-- the e-mail, lets the person enter without a link.
CREATE TABLE customer_account (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  phone         text NOT NULL UNIQUE CHECK (phone ~ '^\+[1-9][0-9]{7,14}$'),
  name          text NOT NULL DEFAULT '' CHECK (length(name) <= 80),
  email         citext UNIQUE CHECK (length(email) <= 254),
  password_hash text,
  -- A square JPEG the system wrote itself from the picture sent.
  avatar        bytea,
  created_at    timestamptz NOT NULL DEFAULT now(),
  last_login_at timestamptz,
  CHECK ((email IS NULL) = (password_hash IS NULL))
);

-- Each shop's link to the person (see customer_link) points to the account.
-- phone_verified says the link was sent by the system to that very number (the
-- shop's WhatsApp answered the person who wrote). A link the shop's staff made by
-- typing a number proves nothing about who holds it: it opens the shop, never
-- the account. Links from before this are unverified until their owner asks again.
ALTER TABLE customer_link ADD COLUMN account_id uuid REFERENCES customer_account (id) ON DELETE SET NULL;
ALTER TABLE customer_link ADD COLUMN phone_verified boolean NOT NULL DEFAULT false;
CREATE INDEX customer_link_account ON customer_link (account_id) WHERE account_id IS NOT NULL;

-- Global, like link_route: which shops an account has a link in, found before
-- there is a tenant in the context. Only ids.
CREATE TABLE account_shop (
  account_id uuid NOT NULL REFERENCES customer_account (id) ON DELETE CASCADE,
  tenant_id  uuid NOT NULL REFERENCES tenant (id),
  link_id    uuid NOT NULL,
  PRIMARY KEY (account_id, tenant_id),
  FOREIGN KEY (tenant_id, link_id) REFERENCES customer_link (tenant_id, id) ON DELETE CASCADE
);

-- Only the hash of the token is kept. via says how the person came in: with a
-- link the system sent to their phone, or with e-mail and password.
CREATE TABLE account_session (
  token_hash bytea PRIMARY KEY,
  account_id uuid NOT NULL REFERENCES customer_account (id) ON DELETE CASCADE,
  via        text NOT NULL CHECK (via IN ('LINK', 'PASSWORD')),
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL
);
CREATE INDEX account_session_account ON account_session (account_id);

GRANT SELECT, INSERT, UPDATE, DELETE ON customer_account TO mc_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON account_shop, account_session TO mc_app;
