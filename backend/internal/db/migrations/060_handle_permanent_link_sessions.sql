-- Two decisions of the owner over the account (0057). The number 059 is reserved for another phase.
--
-- 1. A session of the account opened by a shop's link sees the orders of that shop only, until the code sent to
--    the phone is confirmed. opened_by is the shop whose link opened it; without it nothing of any shop is shown.
ALTER TABLE account_session
  ADD COLUMN opened_by uuid REFERENCES tenant (id) ON DELETE SET NULL,
  ADD COLUMN confirmed_at timestamptz;

-- 2. The @ is chosen once and stays: never changed, never removed, never somebody else's. It is kept apart from
--    the account so that the application can only add and read it. It goes only with the whole account, by the
--    cascade, and what stays then is the hash that keeps it from being given again.
CREATE TABLE account_handle (
  account_id uuid PRIMARY KEY REFERENCES customer_account (id) ON DELETE CASCADE,
  handle     text NOT NULL CHECK (handle ~ '^[a-z][a-z0-9._]{1,18}[a-z0-9]$'),
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON account_handle TO mc_app;

INSERT INTO account_handle (account_id, handle) SELECT id, handle FROM customer_account WHERE handle IS NOT NULL;
INSERT INTO account_handle_retired (key_hash, account_id)
  SELECT sha256(convert_to(handle_key, 'UTF8')), id FROM customer_account WHERE handle_key IS NOT NULL
  ON CONFLICT (key_hash) DO NOTHING;

-- Every key ever taken, by its hash, tied to nobody.
ALTER TABLE account_handle_retired DROP COLUMN account_id, DROP COLUMN retired_at;
ALTER TABLE account_handle_retired RENAME TO account_handle_claimed;
REVOKE UPDATE ON account_handle_claimed FROM mc_app;

ALTER TABLE customer_account
  DROP CONSTRAINT customer_account_handle_whole,
  DROP COLUMN handle, DROP COLUMN handle_key, DROP COLUMN handle_changed_at;
