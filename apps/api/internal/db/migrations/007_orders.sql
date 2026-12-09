-- Days, times and capacity of a shop. Without a row the shop takes no orders.
CREATE TABLE schedule (
  tenant_id  uuid PRIMARY KEY REFERENCES tenant (id),
  settings   jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- An order keeps what was chosen, priced and shown at the time (snapshot).
-- Personal data stays apart, so it can be erased without losing the history.
CREATE TABLE customer_order (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id       uuid NOT NULL REFERENCES tenant (id),
  link_id         uuid NOT NULL,
  protocol        text NOT NULL,
  status          text NOT NULL CHECK (status IN ('ENVIADO', 'CONFIRMADO', 'RECUSADO', 'EXPIRADO', 'CANCELADO')),
  day             date NOT NULL,
  time_window     text NOT NULL,
  points          integer NOT NULL CHECK (points >= 0),
  total_cents     bigint NOT NULL CHECK (total_cents >= 0),
  floor_cents     bigint NOT NULL CHECK (floor_cents >= 0),
  ceiling_cents   bigint NOT NULL CHECK (ceiling_cents >= 0),
  partial         boolean NOT NULL,
  snapshot        jsonb NOT NULL,
  hold_expires_at timestamptz NOT NULL,
  idempotency_key text NOT NULL CHECK (length(idempotency_key) BETWEEN 16 AND 64),
  request_hash    bytea NOT NULL,
  created_at      timestamptz NOT NULL DEFAULT now(),
  decided_at      timestamptz,
  decided_by      uuid REFERENCES app_user (id),
  decision_note   text NOT NULL DEFAULT '' CHECK (length(decision_note) <= 300),
  UNIQUE (tenant_id, id),
  UNIQUE (tenant_id, protocol),
  UNIQUE (tenant_id, link_id, idempotency_key),
  FOREIGN KEY (tenant_id, link_id) REFERENCES customer_link (tenant_id, id)
);
CREATE INDEX customer_order_day ON customer_order (tenant_id, day);
CREATE INDEX customer_order_recent ON customer_order (tenant_id, created_at DESC);

CREATE TABLE order_pii (
  tenant_id    uuid NOT NULL,
  order_id     uuid NOT NULL,
  contact_name text NOT NULL CHECK (length(contact_name) <= 80),
  phone        text NOT NULL,
  address      text NOT NULL DEFAULT '' CHECK (length(address) <= 300),
  cake_message text NOT NULL DEFAULT '' CHECK (length(cake_message) <= 60),
  notes        text NOT NULL DEFAULT '' CHECK (length(notes) <= 500),
  PRIMARY KEY (tenant_id, order_id),
  FOREIGN KEY (tenant_id, order_id) REFERENCES customer_order (tenant_id, id) ON DELETE CASCADE
);

-- Only the course of an order may change, whatever the application does.
CREATE FUNCTION order_keep_snapshot() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF (NEW.tenant_id, NEW.link_id, NEW.protocol, NEW.day, NEW.time_window, NEW.points, NEW.total_cents,
      NEW.floor_cents, NEW.ceiling_cents, NEW.partial, NEW.snapshot, NEW.created_at)
     IS DISTINCT FROM
     (OLD.tenant_id, OLD.link_id, OLD.protocol, OLD.day, OLD.time_window, OLD.points, OLD.total_cents,
      OLD.floor_cents, OLD.ceiling_cents, OLD.partial, OLD.snapshot, OLD.created_at) THEN
    RAISE EXCEPTION 'what was ordered cannot be changed';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER order_immutable BEFORE UPDATE ON customer_order
  FOR EACH ROW EXECUTE FUNCTION order_keep_snapshot();

ALTER TABLE schedule ENABLE ROW LEVEL SECURITY;
ALTER TABLE schedule FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON schedule
  USING (tenant_id = current_tenant_id()) WITH CHECK (tenant_id = current_tenant_id());
ALTER TABLE customer_order ENABLE ROW LEVEL SECURITY;
ALTER TABLE customer_order FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON customer_order
  USING (tenant_id = current_tenant_id()) WITH CHECK (tenant_id = current_tenant_id());
ALTER TABLE order_pii ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_pii FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON order_pii
  USING (tenant_id = current_tenant_id()) WITH CHECK (tenant_id = current_tenant_id());

GRANT SELECT, INSERT, UPDATE ON schedule, customer_order TO mc_app;
GRANT SELECT, INSERT ON order_pii TO mc_app;
