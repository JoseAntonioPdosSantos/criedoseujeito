-- Durable limits, the trail of sensitive actions, what stays of a joined account and the containment switches
-- (decision 0061). Everything here only adds: the program from before runs over it.

-- Limits of tries, shared by every instance and kept through restarts. The key is a keyed hash.
CREATE TABLE rate_limit (
  bucket     text NOT NULL CHECK (length(bucket) <= 40),
  key        bytea NOT NULL,
  hits       integer NOT NULL,
  expires_at timestamptz NOT NULL,
  PRIMARY KEY (bucket, key)
);
CREATE INDEX rate_limit_expires ON rate_limit (expires_at);

-- Sensitive actions: what and whether it worked, never a code, a number, a name or an e-mail. The application only
-- adds, and removes what is past its time.
CREATE TABLE security_event (
  id         bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  at         timestamptz NOT NULL DEFAULT now(),
  account_id uuid,
  event      text NOT NULL CHECK (length(event) <= 60),
  ok         boolean NOT NULL,
  request_id text NOT NULL DEFAULT '' CHECK (length(request_id) <= 60)
);
CREATE INDEX security_event_at ON security_event (at);

-- What stays of an account joined into another: only the two ids and when.
CREATE TABLE account_tombstone (
  account_id  uuid PRIMARY KEY,
  merged_into uuid NOT NULL,
  at          timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE platform_switch DROP CONSTRAINT platform_switch_feature_check;
ALTER TABLE platform_switch ADD CONSTRAINT platform_switch_feature_check
  CHECK (feature IN ('gifts', 'health', 'guide', 'space', 'platform_proof', 'number_change'));

GRANT SELECT, INSERT, UPDATE, DELETE ON rate_limit TO mc_app;
GRANT SELECT, INSERT ON account_tombstone TO mc_app;
GRANT SELECT (at), INSERT, DELETE ON security_event TO mc_app;
