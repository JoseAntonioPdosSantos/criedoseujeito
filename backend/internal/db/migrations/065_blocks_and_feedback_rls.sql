-- Blocking a person from choosing presents, and row security for what shops report about the guide (readiness round,
-- E-V2-09 and E-V2-11). Everything here only adds: the program from before runs over it.

-- Who the owner no longer wants invitations accepted by. It goes with either account.
CREATE TABLE gift_block (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id   uuid NOT NULL REFERENCES customer_account (id) ON DELETE CASCADE,
  blocked_id uuid NOT NULL REFERENCES customer_account (id) ON DELETE CASCADE,
  label      text NOT NULL DEFAULT '' CHECK (length(label) <= 40),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (owner_id, blocked_id)
);
GRANT SELECT, INSERT, DELETE ON gift_block TO mc_app;

-- What a shop reports was kept apart by permissions only. Now the database also refuses a row of another shop.
ALTER TABLE guide_feedback ENABLE ROW LEVEL SECURITY;
ALTER TABLE guide_feedback FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON guide_feedback
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);
-- The curation reads and triages the reports of every shop, without being told which.
CREATE POLICY curation ON guide_feedback TO mc_platform USING (true) WITH CHECK (true);
