-- Pedido de orçamento entre lojas (decisão 0071). A pessoa descreve sem se identificar; a loja que quis participar
-- propõe; o contato só chega à proposta que a pessoa aceitar. Nada aqui é pedido, reserva ou pagamento. Desligado até
-- MC_FEATURE_RFQ=on. Só acrescenta.

CREATE TABLE rfq_request (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  account_id   uuid NOT NULL REFERENCES customer_account (id) ON DELETE CASCADE,
  category     text NOT NULL CHECK (length(category) BETWEEN 1 AND 60),
  description  text NOT NULL CHECK (length(description) BETWEEN 1 AND 500),
  city         text NOT NULL CHECK (length(city) BETWEEN 1 AND 80),
  city_key     text NOT NULL,
  uf           text NOT NULL CHECK (uf ~ '^[A-Z]{2}$'),
  day          date NOT NULL,
  quantity     integer NOT NULL CHECK (quantity BETWEEN 1 AND 10000),
  budget_cents bigint CHECK (budget_cents > 0),
  delivery     boolean NOT NULL,
  status       text NOT NULL DEFAULT 'DRAFT' CHECK (status IN ('DRAFT', 'OPEN', 'ACCEPTED', 'CLOSED', 'HELD')),
  published_at timestamptz,
  expires_at   timestamptz,
  created_at   timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX rfq_request_open ON rfq_request (city_key, uf) WHERE status = 'OPEN';
CREATE INDEX rfq_request_of ON rfq_request (account_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON rfq_request TO mc_app;

-- A shop takes part only if it says so.
CREATE TABLE rfq_shop (
  tenant_id  uuid PRIMARY KEY REFERENCES tenant (id),
  opted_in   boolean NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE rfq_offer (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id      uuid NOT NULL REFERENCES tenant (id),
  request_id     uuid NOT NULL REFERENCES rfq_request (id) ON DELETE CASCADE,
  price_cents    bigint NOT NULL CHECK (price_cents BETWEEN 1 AND 100000000),
  delivery_cents bigint CHECK (delivery_cents >= 0),
  description    text NOT NULL CHECK (length(description) BETWEEN 1 AND 500),
  status         text NOT NULL DEFAULT 'SENT' CHECK (status IN ('SENT', 'WITHDRAWN', 'ACCEPTED', 'NOT_CHOSEN', 'CONFIRMED', 'DECLINED')),
  contact_name   text NOT NULL DEFAULT '',
  contact_phone  text NOT NULL DEFAULT '',
  created_by     uuid NOT NULL,
  created_at     timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id, request_id)
);

DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['rfq_shop', 'rfq_offer'] LOOP
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('ALTER TABLE %I FORCE ROW LEVEL SECURITY', t);
    EXECUTE format($p$CREATE POLICY tenant_isolation ON %I
      USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
      WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)$p$, t);
    EXECUTE format('GRANT SELECT, INSERT, UPDATE ON %I TO mc_app', t);
    EXECUTE format('GRANT SELECT, DELETE ON %I TO mc_eraser', t);
  END LOOP;
END $$;

-- Where the offers of a request are, so that whoever asked can read them shop by shop.
CREATE TABLE rfq_offer_ref (
  request_id uuid NOT NULL REFERENCES rfq_request (id) ON DELETE CASCADE,
  tenant_id  uuid NOT NULL REFERENCES tenant (id),
  PRIMARY KEY (request_id, tenant_id)
);
GRANT SELECT, INSERT ON rfq_offer_ref TO mc_app;
