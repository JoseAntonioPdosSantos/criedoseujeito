-- Demanda agregada de uma cidade (decisão 0074). A busca pública guarda só contagem: dia, cidade que já tem loja
-- listada, categoria de um vocabulário fixo, faixa de preço e se houve resultado, sem texto, endereço nem pessoa. Só
-- meses fechados são compilados, uma vez, e só ficam as células que passam dos mínimos; os sinais são apagados.
-- Pedidos entram só das lojas que aceitaram participar. Desligado até MC_FEATURE_INTELLIGENCE=on. Só acrescenta.

CREATE TABLE search_signal (
  seen     bytea PRIMARY KEY CHECK (length(seen) = 32), -- the same search of the same address on a day counts once
  day      date NOT NULL,
  city_key text NOT NULL,
  uf       text NOT NULL CHECK (uf ~ '^[A-Z]{2}$'),
  category text NOT NULL,
  band     text NOT NULL,
  offered  boolean NOT NULL
);
CREATE INDEX search_signal_day ON search_signal (day);
GRANT SELECT, INSERT, DELETE ON search_signal TO mc_app;

CREATE TABLE intelligence_month (
  month       date PRIMARY KEY,
  compiled_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON intelligence_month TO mc_app;

CREATE TABLE intelligence_cell (
  month    date NOT NULL REFERENCES intelligence_month (month),
  city_key text NOT NULL,
  uf       text NOT NULL,
  kind     text NOT NULL CHECK (kind IN ('SEARCH', 'GAP', 'BUDGET', 'ORDERS')),
  category text NOT NULL, -- the price band for BUDGET
  count    integer NOT NULL CHECK (count > 0 AND count % 10 = 0),
  PRIMARY KEY (month, city_key, uf, kind, category)
);
GRANT SELECT, INSERT ON intelligence_cell TO mc_app;

CREATE TABLE intelligence_optin (
  tenant_id uuid PRIMARY KEY REFERENCES tenant (id),
  joined_by uuid NOT NULL,
  joined_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE intelligence_optin ENABLE ROW LEVEL SECURITY;
ALTER TABLE intelligence_optin FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON intelligence_optin
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);
GRANT SELECT, INSERT, DELETE ON intelligence_optin TO mc_app;
GRANT SELECT, DELETE ON intelligence_optin TO mc_eraser;
