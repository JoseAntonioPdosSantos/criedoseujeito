-- What must hold in any copy of the database, before and after a migration or a restore. Each line is
-- "name|number of rows that break it": every number must be 0. Run as a superuser: it reads every shop.
SELECT 'pedido sem link da mesma loja', count(*) FROM customer_order o
  LEFT JOIN customer_link l ON l.tenant_id = o.tenant_id AND l.id = o.link_id WHERE l.id IS NULL;
SELECT 'pedido sem dados pessoais nem apagamento', count(*) FROM customer_order o
  LEFT JOIN order_pii p ON p.tenant_id = o.tenant_id AND p.order_id = o.id WHERE p.order_id IS NULL;
SELECT 'pedido sem retrato de preço', count(*) FROM customer_order WHERE snapshot IS NULL OR total_cents < 0;
SELECT 'chave de envio repetida no mesmo link', count(*) FROM
  (SELECT 1 FROM customer_order GROUP BY tenant_id, link_id, idempotency_key HAVING count(*) > 1) d;
SELECT 'vínculo conta-loja apontando para link de outra conta', count(*) FROM account_shop s
  JOIN customer_link l ON l.tenant_id = s.tenant_id AND l.id = s.link_id WHERE l.account_id IS DISTINCT FROM s.account_id;
SELECT 'telefone com duas contas', count(*) FROM (SELECT 1 FROM customer_account GROUP BY phone HAVING count(*) > 1) d;
SELECT 'e-mail com duas contas', count(*) FROM (SELECT 1 FROM customer_account WHERE email IS NOT NULL GROUP BY lower(email::text) HAVING count(*) > 1) d;
SELECT 'chave estrangeira não validada', count(*) FROM pg_constraint WHERE contype = 'f' AND NOT convalidated;
SELECT 'índice inválido', count(*) FROM pg_index WHERE NOT indisvalid;
SELECT 'RLS ligada mas não forçada', count(*) FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
  WHERE n.nspname = 'public' AND c.relkind = 'r' AND c.relrowsecurity AND NOT c.relforcerowsecurity;
SELECT 'mc_app dono de tabela', count(*) FROM pg_tables WHERE schemaname = 'public' AND tableowner = 'mc_app';
