-- Gifts, private tastes and declared food allergies of a consumer account (decision 0058). The functions are off
-- by default. All of it belongs to the person, above the shops, and leaves with the account.

-- One row per act of consent, by purpose and by the version of the notice that was shown. Revoking keeps the row
-- as the proof; it holds nothing about what was consented to.
CREATE TABLE account_consent (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  account_id     uuid NOT NULL REFERENCES customer_account (id) ON DELETE CASCADE,
  purpose        text NOT NULL CHECK (purpose IN ('GIFT', 'GIFT_TASTES', 'HEALTH_SELF', 'HEALTH_GIFT')),
  notice_version text NOT NULL CHECK (length(notice_version) BETWEEN 1 AND 40),
  granted_at     timestamptz NOT NULL DEFAULT now(),
  revoked_at     timestamptz
);
CREATE INDEX account_consent_of ON account_consent (account_id);
CREATE UNIQUE INDEX account_consent_live ON account_consent (account_id, purpose) WHERE revoked_at IS NULL;

CREATE TABLE account_taste (
  account_id uuid PRIMARY KEY REFERENCES customer_account (id) ON DELETE CASCADE,
  likes      text[] NOT NULL DEFAULT '{}',
  avoids     text[] NOT NULL DEFAULT '{}'
);

-- What the person declared about food allergies: health data, encrypted by the program and bound to the account.
CREATE TABLE account_restriction (
  account_id uuid PRIMARY KEY REFERENCES customer_account (id) ON DELETE CASCADE,
  sealed     bytea NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- "Not now" to the invitation, so it is not asked again.
ALTER TABLE customer_account ADD COLUMN gift_later_at timestamptz;

-- A private invitation to give a present to its author. Only the hash of the token is kept.
CREATE TABLE gift_invite (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  token_hash bytea NOT NULL UNIQUE,
  owner_id   uuid NOT NULL REFERENCES customer_account (id) ON DELETE CASCADE,
  label      text NOT NULL DEFAULT '' CHECK (length(label) <= 40),
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL,
  used_at    timestamptz,
  revoked_at timestamptz
);
CREATE INDEX gift_invite_of ON gift_invite (owner_id);

-- Who may choose a present for whom, until when.
CREATE TABLE gift_grant (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id   uuid NOT NULL REFERENCES customer_account (id) ON DELETE CASCADE,
  giver_id   uuid NOT NULL REFERENCES customer_account (id) ON DELETE CASCADE,
  label      text NOT NULL DEFAULT '' CHECK (length(label) <= 40),
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL,
  revoked_at timestamptz,
  CHECK (owner_id <> giver_id)
);
CREATE UNIQUE INDEX gift_grant_live ON gift_grant (owner_id, giver_id) WHERE revoked_at IS NULL;
CREATE INDEX gift_grant_to ON gift_grant (giver_id);

-- Turns a function off at once, without restarting: a row with off = true wins over the environment.
CREATE TABLE platform_switch (
  feature    text PRIMARY KEY CHECK (feature IN ('gifts', 'health')),
  off        boolean NOT NULL,
  changed_at timestamptz NOT NULL DEFAULT now()
);

-- An order chosen as a present: the shop confirms it by looking at composition and preparation. It names the
-- grant only, never the person or anything about them.
CREATE TABLE order_gift (
  tenant_id  uuid NOT NULL REFERENCES tenant (id),
  order_id   uuid NOT NULL,
  grant_id   uuid REFERENCES gift_grant (id) ON DELETE SET NULL,
  checked_at timestamptz,
  checked_by uuid,
  PRIMARY KEY (tenant_id, order_id),
  FOREIGN KEY (tenant_id, order_id) REFERENCES customer_order (tenant_id, id) ON DELETE CASCADE
);
ALTER TABLE order_gift ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_gift FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON order_gift
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);

GRANT SELECT, INSERT, UPDATE, DELETE ON account_consent, account_taste, account_restriction, gift_invite, gift_grant,
  platform_switch TO mc_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON order_gift TO mc_app;
-- Removing a shop takes it too, and clearing the data of a shop must not reach beyond it (decision 0047).
GRANT SELECT, DELETE ON order_gift TO mc_eraser;
