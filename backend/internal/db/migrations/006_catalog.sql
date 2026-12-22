-- A shop's catalogue and price rules are one versioned document: published
-- together, read together and never changed afterwards (decision 0004).
CREATE TABLE catalog (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id    uuid NOT NULL REFERENCES tenant (id),
  version      integer NOT NULL CHECK (version > 0),
  status       text NOT NULL CHECK (status IN ('DRAFT', 'PUBLISHED', 'RETIRED')),
  revision     integer NOT NULL DEFAULT 1,
  document     jsonb NOT NULL,
  updated_at   timestamptz NOT NULL DEFAULT now(),
  published_at timestamptz,
  published_by uuid REFERENCES app_user (id),
  UNIQUE (tenant_id, id),
  UNIQUE (tenant_id, version)
);
CREATE UNIQUE INDEX catalog_one_draft ON catalog (tenant_id) WHERE status = 'DRAFT';
CREATE UNIQUE INDEX catalog_one_published ON catalog (tenant_id) WHERE status = 'PUBLISHED';

-- Orders will point at a version: after publication only its retirement may
-- change, whatever the application does.
CREATE FUNCTION catalog_keep_published() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF OLD.status = 'DRAFT' THEN
    RETURN NEW;
  END IF;
  IF OLD.status = 'PUBLISHED' AND NEW.status = 'RETIRED'
     AND (NEW.tenant_id, NEW.version, NEW.document, NEW.published_at, NEW.published_by)
         IS NOT DISTINCT FROM (OLD.tenant_id, OLD.version, OLD.document, OLD.published_at, OLD.published_by) THEN
    RETURN NEW;
  END IF;
  RAISE EXCEPTION 'a published catalogue cannot be changed';
END $$;
CREATE TRIGGER catalog_immutable BEFORE UPDATE ON catalog
  FOR EACH ROW EXECUTE FUNCTION catalog_keep_published();

ALTER TABLE catalog ENABLE ROW LEVEL SECURITY;
ALTER TABLE catalog FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON catalog
  USING (tenant_id = current_tenant_id()) WITH CHECK (tenant_id = current_tenant_id());

GRANT SELECT, INSERT, UPDATE ON catalog TO mc_app;
