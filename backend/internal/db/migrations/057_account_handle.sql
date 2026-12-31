-- The @ of a consumer account: a nickname by which the person can be recognised later. It is not a way in and
-- gives access to nothing. handle_key is what is kept unique: the handle without separators and with the
-- characters that look alike made equal, so two that read the same cannot both exist.
ALTER TABLE customer_account
  ADD COLUMN handle text CHECK (handle ~ '^[a-z][a-z0-9._]{1,18}[a-z0-9]$'),
  ADD COLUMN handle_key text UNIQUE,
  ADD COLUMN handle_changed_at timestamptz,
  ADD CONSTRAINT customer_account_handle_whole CHECK ((handle IS NULL) = (handle_key IS NULL));

-- A handle that was left, by a change or with the account, is never given to someone else. Only the hash of its
-- key stays. account_id lets the same person take it back, and empties when the account is deleted.
CREATE TABLE account_handle_retired (
  key_hash   bytea PRIMARY KEY,
  account_id uuid REFERENCES customer_account (id) ON DELETE SET NULL,
  retired_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX account_handle_retired_of ON account_handle_retired (account_id) WHERE account_id IS NOT NULL;

GRANT SELECT, INSERT, UPDATE ON account_handle_retired TO mc_app;
