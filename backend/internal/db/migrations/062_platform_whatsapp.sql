-- The platform's own WhatsApp and the proof of a phone by a message the person sends to it (decision 0060).

-- The one linked device of the platform. It is apart from the shops' connections: it has no menu and no flow.
CREATE TABLE platform_wa_device (
  id         uuid PRIMARY KEY,
  jid        text NOT NULL UNIQUE,
  phone      text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX platform_wa_device_only_one ON platform_wa_device ((true));
-- A number answers in one place, a shop or the platform: the worker checks it as it saves the pairing (decision 0028).
GRANT SELECT, INSERT, UPDATE, DELETE ON platform_wa_device TO mc_app;

-- One proof at a time per browser (or account session) and purpose. Only a keyed hash of the code is kept; the
-- number that wrote is kept as a keyed hash, and encrypted until the proof is used. Gone in minutes. A proof made
-- by a code sent to a number (the change of number without the platform connection) has no code here.
CREATE TABLE phone_proof (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  purpose       text NOT NULL CHECK (purpose IN ('ENTRY', 'CONFIRM', 'NUMBER')),
  binding       bytea NOT NULL,
  code_mac      bytea UNIQUE,
  account_id    uuid REFERENCES customer_account (id) ON DELETE CASCADE,
  tenant_id     uuid REFERENCES tenant (id) ON DELETE CASCADE,
  device        text NOT NULL DEFAULT 'computador' CHECK (device IN ('celular', 'tablet', 'computador')),
  sender_mac    bytea,
  sender_sealed bytea,
  attempts      integer NOT NULL DEFAULT 0 CHECK (attempts >= 0),
  received_at   timestamptz,
  confirmed_at  timestamptz,
  created_at    timestamptz NOT NULL DEFAULT now(),
  expires_at    timestamptz NOT NULL,
  UNIQUE (binding, purpose)
);
CREATE INDEX phone_proof_sender ON phone_proof (sender_mac) WHERE sender_mac IS NOT NULL;
GRANT SELECT, INSERT, UPDATE, DELETE ON phone_proof TO mc_app;
