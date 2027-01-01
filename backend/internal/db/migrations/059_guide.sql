-- The shop's guide and its curation (decision 0059). Off by default. Numbered in the slot reserved for it: 060 may
-- already be applied, and the two touch nothing of each other.
--
-- The content belongs to the platform and is written only in the platform role. A published version is a row of
-- its own that the application may read and nobody may rewrite: only its state moves.

ALTER TABLE platform_switch DROP CONSTRAINT platform_switch_feature_check;
ALTER TABLE platform_switch ADD CONSTRAINT platform_switch_feature_check CHECK (feature IN ('gifts', 'health', 'guide'));

-- Official sources. What identifies the document is never edited (a new edition is a new record): only what the
-- human check says about it.
CREATE TABLE guide_source (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  authority    text NOT NULL CHECK (length(authority) BETWEEN 1 AND 120),
  title        text NOT NULL CHECK (length(title) BETWEEN 1 AND 200),
  doc_ref      text NOT NULL DEFAULT '' CHECK (length(doc_ref) <= 80),
  url          text NOT NULL CHECK (url ~ '^https://' AND length(url) <= 500),
  sphere       text NOT NULL CHECK (sphere IN ('FEDERAL', 'STATE', 'MUNICIPAL')),
  uf           text NOT NULL DEFAULT '' CHECK (length(uf) IN (0, 2)),
  city         text NOT NULL DEFAULT '' CHECK (length(city) <= 80),
  nature       text NOT NULL CHECK (nature IN ('NORMA', 'ORIENTACAO_OFICIAL', 'EM_ELABORACAO')),
  published_on date,
  edition      text NOT NULL DEFAULT '' CHECK (length(edition) <= 80),
  verification text NOT NULL DEFAULT 'PENDING' CHECK (verification IN ('PENDING', 'VERIFIED', 'UNCERTAIN')),
  status       text NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'BROKEN', 'SUPERSEDED')),
  checked_on   date,
  checked_by   uuid REFERENCES app_user (id),
  evidence     text NOT NULL DEFAULT '' CHECK (length(evidence) <= 500),
  created_by   uuid REFERENCES app_user (id),
  created_at   timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE guide_topic (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug       text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' AND length(slug) <= 60),
  created_by uuid REFERENCES app_user (id),
  created_at timestamptz NOT NULL DEFAULT now()
);

-- What is being written now. authors gathers everyone who ever edited the topic: none of them reviews or publishes it.
CREATE TABLE guide_draft (
  topic_id   uuid PRIMARY KEY REFERENCES guide_topic (id),
  revision   integer NOT NULL DEFAULT 1,
  content    jsonb NOT NULL,
  authors    uuid[] NOT NULL DEFAULT '{}',
  updated_by uuid REFERENCES app_user (id),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE guide_version (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  topic_id     uuid NOT NULL REFERENCES guide_topic (id),
  version      integer NOT NULL CHECK (version >= 1),
  content      jsonb NOT NULL,
  authors      uuid[] NOT NULL,
  restored_from integer,
  submitted_by uuid NOT NULL REFERENCES app_user (id),
  submitted_at timestamptz NOT NULL DEFAULT now(),
  state        text NOT NULL CHECK (state IN ('IN_REVIEW', 'CHANGES_REQUESTED', 'APPROVED', 'PUBLISHED', 'SUPERSEDED', 'WITHDRAWN', 'ARCHIVED')),
  published_at timestamptz,
  published_by uuid REFERENCES app_user (id),
  closed_at    timestamptz,
  closed_by    uuid REFERENCES app_user (id),
  close_reason text NOT NULL DEFAULT '' CHECK (length(close_reason) <= 300),
  UNIQUE (topic_id, version),
  CHECK (state <> 'PUBLISHED' OR published_by IS NOT NULL)
);
CREATE UNIQUE INDEX guide_version_live ON guide_version (topic_id) WHERE state = 'PUBLISHED';
CREATE UNIQUE INDEX guide_version_open ON guide_version (topic_id) WHERE state IN ('IN_REVIEW', 'APPROVED');

CREATE TABLE guide_review (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  version_id  uuid NOT NULL REFERENCES guide_version (id),
  reviewer_id uuid NOT NULL REFERENCES app_user (id),
  kind        text NOT NULL CHECK (kind IN ('LEGAL', 'TECHNICAL')),
  decision    text NOT NULL CHECK (decision IN ('APPROVED', 'CHANGES')),
  note        text NOT NULL DEFAULT '' CHECK (length(note) <= 500),
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX guide_review_of ON guide_review (version_id);

-- Editorial permissions, apart from the platform's profiles.
CREATE TABLE guide_role (
  user_id    uuid NOT NULL REFERENCES app_user (id) ON DELETE CASCADE,
  role       text NOT NULL CHECK (role IN ('AUTHOR', 'REVIEWER_LEGAL', 'REVIEWER_TECHNICAL', 'PUBLISHER')),
  granted_by uuid REFERENCES app_user (id),
  granted_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, role)
);

-- What is known to be missing: a place or an activity nobody has looked into.
CREATE TABLE guide_gap (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  scope      text NOT NULL CHECK (length(scope) BETWEEN 1 AND 120),
  note       text NOT NULL CHECK (length(note) BETWEEN 1 AND 500),
  created_by uuid REFERENCES app_user (id),
  created_at timestamptz NOT NULL DEFAULT now(),
  closed_at  timestamptz
);

-- What the shop said about its operation, only to choose what to show it.
CREATE TABLE guide_profile (
  tenant_id  uuid PRIMARY KEY REFERENCES tenant (id),
  activity   text NOT NULL DEFAULT 'NAO_SEI' CHECK (activity IN ('NAO_SEI', 'ALIMENTO_PREPARADO', 'ALIMENTO_REVENDA', 'NAO_ALIMENTO')),
  packaging  text NOT NULL DEFAULT 'NAO_SEI' CHECK (packaging IN ('NAO_SEI', 'EMBALADO_ANTES', 'EMBALADO_NA_HORA', 'SEM_EMBALAGEM', 'VARIA')),
  uf         text NOT NULL DEFAULT '' CHECK (length(uf) IN (0, 2)),
  city       text NOT NULL DEFAULT '' CHECK (length(city) <= 80),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- What each person of a shop read or put aside. Educational only: it says nothing about the shop's food.
CREATE TABLE guide_progress (
  tenant_id       uuid NOT NULL REFERENCES tenant (id),
  user_id         uuid NOT NULL REFERENCES app_user (id) ON DELETE CASCADE,
  item            text NOT NULL CHECK (length(item) BETWEEN 1 AND 60),
  read_version    integer,
  read_at         timestamptz,
  dismissed       integer,
  snoozed_version integer,
  snoozed_until   timestamptz,
  PRIMARY KEY (tenant_id, user_id, item)
);

DO $$ BEGIN
  EXECUTE 'ALTER TABLE guide_profile ENABLE ROW LEVEL SECURITY';
  EXECUTE 'ALTER TABLE guide_profile FORCE ROW LEVEL SECURITY';
  EXECUTE 'ALTER TABLE guide_progress ENABLE ROW LEVEL SECURITY';
  EXECUTE 'ALTER TABLE guide_progress FORCE ROW LEVEL SECURITY';
END $$;
CREATE POLICY tenant_isolation ON guide_profile
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);
CREATE POLICY tenant_isolation ON guide_progress
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);

-- What a shop reports. The application may only add: no shop reads what another said.
CREATE TABLE guide_feedback (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id   uuid NOT NULL REFERENCES tenant (id),
  topic_id    uuid NOT NULL REFERENCES guide_topic (id),
  version     integer NOT NULL,
  kind        text NOT NULL CHECK (kind IN ('USEFUL', 'NOT_USEFUL', 'OUTDATED')),
  comment     text NOT NULL DEFAULT '' CHECK (length(comment) <= 500),
  status      text NOT NULL DEFAULT 'NEW' CHECK (status IN ('NEW', 'TRIAGED')),
  triage_note text NOT NULL DEFAULT '' CHECK (length(triage_note) <= 300),
  triaged_by  uuid REFERENCES app_user (id),
  triaged_at  timestamptz,
  created_at  timestamptz NOT NULL DEFAULT now()
);

-- Counts by day, tied to no shop and no person.
CREATE TABLE guide_stat (
  topic_id uuid NOT NULL REFERENCES guide_topic (id),
  day      date NOT NULL,
  event    text NOT NULL CHECK (event IN ('OPENED', 'FOLLOWED', 'READ', 'DISMISSED', 'SNOOZED')),
  n        integer NOT NULL DEFAULT 1,
  PRIMARY KEY (topic_id, day, event)
);

GRANT SELECT ON guide_topic, guide_version TO mc_app;
GRANT SELECT (id, verification, status) ON guide_source TO mc_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON guide_profile, guide_progress TO mc_app;
GRANT INSERT ON guide_feedback TO mc_app;
GRANT SELECT, INSERT, UPDATE ON guide_stat TO mc_app;

GRANT SELECT, INSERT ON guide_source, guide_topic, guide_draft, guide_version, guide_review, guide_gap TO mc_platform;
GRANT UPDATE (verification, status, checked_on, checked_by, evidence) ON guide_source TO mc_platform;
GRANT UPDATE (revision, content, authors, updated_by, updated_at) ON guide_draft TO mc_platform;
GRANT UPDATE (state, published_at, published_by, closed_at, closed_by, close_reason) ON guide_version TO mc_platform;
GRANT UPDATE (closed_at) ON guide_gap TO mc_platform;
GRANT SELECT, INSERT, DELETE ON guide_role TO mc_platform;
GRANT SELECT ON guide_feedback, guide_stat TO mc_platform;
GRANT UPDATE (status, triage_note, triaged_by, triaged_at) ON guide_feedback TO mc_platform;
GRANT SELECT ON platform_audit_log TO mc_platform;

-- Removing a shop takes what is its own (decision 0047).
GRANT SELECT, DELETE ON guide_profile, guide_progress, guide_feedback TO mc_eraser;
