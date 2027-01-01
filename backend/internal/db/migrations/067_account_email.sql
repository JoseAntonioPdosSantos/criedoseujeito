-- The customer's account is an e-mail and a password (decision 0063): the e-mail is confirmed by a link, and a
-- forgotten password is recovered only by a link sent to it. Only adds: the program from before runs over it.
-- Accounts that already have a password start as not confirmed and confirm at the next sign-in.
ALTER TABLE customer_account ADD COLUMN email_verified_at timestamptz;

-- One-time links sent by e-mail. Only the hash of the token is kept, with the address it was sent to: a link
-- stops working when the e-mail of the account changes.
CREATE TABLE account_email_token (
  token_hash bytea PRIMARY KEY,
  account_id uuid NOT NULL REFERENCES customer_account (id) ON DELETE CASCADE,
  purpose    text NOT NULL CHECK (purpose IN ('CONFIRM', 'RESET')),
  email      citext NOT NULL,
  expires_at timestamptz NOT NULL,
  used_at    timestamptz
);
CREATE INDEX account_email_token_account ON account_email_token (account_id, purpose);
GRANT SELECT, INSERT, UPDATE, DELETE ON account_email_token TO mc_app;
