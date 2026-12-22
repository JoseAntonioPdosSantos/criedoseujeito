CREATE EXTENSION IF NOT EXISTS citext;

-- Tenant da transação atual. Sem valor definido devolve NULL, e as policies
-- passam a não enxergar nada (falha fechada).
CREATE FUNCTION current_tenant_id() RETURNS uuid
  LANGUAGE sql STABLE
  AS $$ SELECT NULLIF(current_setting('app.tenant_id', true), '')::uuid $$;

GRANT USAGE ON SCHEMA public TO mc_app;
