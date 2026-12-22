-- Nenhuma função nem gatilho no banco (decisão 0028): o banco guarda dados, as validações das
-- próprias tabelas (CHECK, chaves, RLS) e permissões. Toda regra fica na aplicação.

-- Imutabilidade antes garantida por gatilho: agora por permissão de coluna (o papel da API só
-- altera o que o código altera) e, no que depende de estado (catálogo publicado, dados pessoais
-- já apagados), pelo código da aplicação.
DROP TRIGGER catalog_immutable ON catalog;
DROP TRIGGER order_immutable ON customer_order;
DROP TRIGGER order_pii_guard ON order_pii;
DROP TRIGGER order_photo_guard ON order_photo;
DROP TRIGGER product_template_version_final ON product_template_version;
DROP TRIGGER brand_revision_final ON brand_revision;
DROP FUNCTION catalog_keep_published();
DROP FUNCTION order_keep_snapshot();
DROP FUNCTION order_pii_guard();
DROP FUNCTION order_photo_guard();
DROP FUNCTION template_version_is_final();
DROP FUNCTION brand_revision_is_final();

REVOKE UPDATE ON customer_order FROM mc_app;
GRANT UPDATE (status, decided_at, decided_by, decision_note) ON customer_order TO mc_app;
REVOKE UPDATE ON order_pii FROM mc_app;
GRANT UPDATE (contact_name, phone, address, cake_message, notes, erased_at) ON order_pii TO mc_app;
REVOKE UPDATE ON order_photo FROM mc_app;
GRANT UPDATE (order_id) ON order_photo TO mc_app;
REVOKE UPDATE ON catalog FROM mc_app;
GRANT UPDATE (document, revision, updated_at, status, published_at, published_by) ON catalog TO mc_app;

-- Situação de cobrança: calculada pelo código (billing.Source), não por visão com função.
DROP VIEW shop_billing;

-- O isolamento por loja não usa mais função: as políticas leem o ajuste da transação (falha
-- fechada: sem loja definida, a política não enxerga nada).
DO $$
DECLARE p record;
BEGIN
  FOR p IN SELECT polname, polrelid::regclass AS tbl FROM pg_policy LOOP
    EXECUTE format($f$ALTER POLICY %I ON %s USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
      WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)$f$, p.polname, p.tbl);
  END LOOP;
END $$;

DROP FUNCTION current_tenant_id();
DROP FUNCTION sp_today();
