-- The queue of the regulatory monitor (readiness round, E-V2-12). It only holds what was observed, for a person to
-- look at: nothing here is a rule and nothing here is shown to a shop. Only adds.

CREATE TABLE guide_monitor_item (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  url         text NOT NULL CHECK (url ~ '^https://' AND length(url) <= 500),
  title       text NOT NULL CHECK (length(title) BETWEEN 1 AND 200),
  digest      text NOT NULL CHECK (length(digest) = 64),
  version     integer NOT NULL CHECK (version >= 1),
  observed_at timestamptz NOT NULL DEFAULT now(),
  status      text NOT NULL DEFAULT 'NEW' CHECK (status IN ('NEW', 'REVIEWED', 'DISMISSED')),
  note        text NOT NULL DEFAULT '' CHECK (length(note) <= 300),
  reviewed_by uuid REFERENCES app_user (id),
  reviewed_at timestamptz,
  UNIQUE (url, digest)
);

-- One row per run, so that a source that stops answering is seen.
CREATE TABLE guide_monitor_run (
  id    bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  at    timestamptz NOT NULL DEFAULT now(),
  ok    boolean NOT NULL,
  found integer NOT NULL DEFAULT 0,
  note  text NOT NULL DEFAULT '' CHECK (length(note) <= 300)
);

GRANT SELECT, INSERT ON guide_monitor_item, guide_monitor_run TO mc_platform;
GRANT UPDATE (status, note, reviewed_by, reviewed_at) ON guide_monitor_item TO mc_platform;

ALTER TABLE platform_switch DROP CONSTRAINT platform_switch_feature_check;
ALTER TABLE platform_switch ADD CONSTRAINT platform_switch_feature_check
  CHECK (feature IN ('gifts', 'health', 'guide', 'space', 'platform_proof', 'number_change', 'guide_monitor'));
