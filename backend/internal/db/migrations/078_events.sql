-- Planos de festa (decisão 0072): o que a pessoa quer reunir num dia. Não é pedido nem reserva: o estado de cada item
-- vem do pedido ou do orçamento a que ele está ligado. Desligado até MC_FEATURE_EVENTS=on. Só acrescenta.

CREATE TABLE event_plan (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  account_id   uuid NOT NULL REFERENCES customer_account (id) ON DELETE CASCADE,
  name         text NOT NULL CHECK (length(name) BETWEEN 1 AND 80),
  city         text NOT NULL CHECK (length(city) BETWEEN 1 AND 80),
  uf           text NOT NULL DEFAULT '' CHECK (uf ~ '^([A-Z]{2})?$'),
  day          date NOT NULL,
  budget_cents bigint CHECK (budget_cents > 0),
  items        jsonb NOT NULL,
  version      integer NOT NULL DEFAULT 1,
  created_at   timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX event_plan_of ON event_plan (account_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON event_plan TO mc_app;
