-- O comprovante de um Pix feito à plataforma (decisão 0055). O acesso é liberado no envio; a plataforma
-- confirma depois, avisa que há um problema ou bloqueia os recursos pagos.
CREATE TABLE payment_receipt (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_id   uuid NOT NULL REFERENCES invoice (id),
  contract_id  uuid NOT NULL,
  tenant_id    uuid NOT NULL,
  content      bytea NOT NULL CHECK (length(content) <= 5 * 1024 * 1024),
  content_type text NOT NULL CHECK (content_type IN ('image/jpeg', 'application/pdf')),
  status       text NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'CONFIRMED', 'REFUSED', 'BLOCKED')),
  reason       text NOT NULL DEFAULT '' CHECK (length(reason) <= 200),
  -- Até quando o envio liberou o acesso.
  paid_until   date NOT NULL,
  sent_by      uuid NOT NULL,
  sent_at      timestamptz NOT NULL DEFAULT clock_timestamp(),
  decided_by   uuid,
  decided_at   timestamptz,
  FOREIGN KEY (contract_id, tenant_id) REFERENCES contract (id, tenant_id)
);
CREATE INDEX payment_receipt_of ON payment_receipt (tenant_id, invoice_id, sent_at DESC);
CREATE UNIQUE INDEX payment_receipt_waiting ON payment_receipt (invoice_id) WHERE status = 'PENDING';

ALTER TABLE payment_receipt ENABLE ROW LEVEL SECURITY;
ALTER TABLE payment_receipt FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON payment_receipt
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);
CREATE POLICY platform_all ON payment_receipt TO mc_platform USING (true) WITH CHECK (true);
-- A loja lê só a situação, nunca o arquivo de volta.
GRANT SELECT (id, invoice_id, contract_id, tenant_id, status, reason, paid_until, sent_at) ON payment_receipt TO mc_app;
GRANT SELECT, INSERT ON payment_receipt TO mc_platform;
GRANT UPDATE (status, reason, decided_by, decided_at) ON payment_receipt TO mc_platform;
-- O arquivo sai com a exclusão da loja.
GRANT SELECT, DELETE ON payment_receipt TO mc_eraser;
