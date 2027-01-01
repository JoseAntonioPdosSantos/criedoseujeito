-- Espaço pessoal (decisão 0068): preferências, favoritos e datas com lembrete, da conta do cliente, acima das lojas.
-- Desligado até MC_FEATURE_PERSONAL=on. Nada de saúde aqui. Tudo sai junto com a conta. Só acrescenta.

ALTER TABLE platform_switch DROP CONSTRAINT platform_switch_feature_check;
ALTER TABLE platform_switch ADD CONSTRAINT platform_switch_feature_check CHECK (feature IN ('gifts', 'health', 'guide',
  'space', 'platform_proof', 'number_change', 'guide_monitor', 'personal', 'protect', 'growth', 'rfq', 'events'));

ALTER TABLE account_consent DROP CONSTRAINT account_consent_purpose_check;
ALTER TABLE account_consent ADD CONSTRAINT account_consent_purpose_check
  CHECK (purpose IN ('GIFT', 'GIFT_TASTES', 'HEALTH_SELF', 'HEALTH_GIFT', 'HEALTH_KITCHEN', 'PERSONAL', 'REMINDERS'));

CREATE TABLE account_preference (
  account_id    uuid PRIMARY KEY REFERENCES customer_account (id) ON DELETE CASCADE,
  flavors       text[] NOT NULL DEFAULT '{}' CHECK (cardinality(flavors) <= 10),
  styles        text[] NOT NULL DEFAULT '{}' CHECK (cardinality(styles) <= 10),
  colors        text[] NOT NULL DEFAULT '{}' CHECK (cardinality(colors) <= 10),
  product_types text[] NOT NULL DEFAULT '{}' CHECK (cardinality(product_types) <= 10),
  budget_cents  bigint CHECK (budget_cents BETWEEN 1 AND 100000000),
  updated_at    timestamptz NOT NULL DEFAULT now()
);

-- A shop is named as the public knows it (lj_..., decision 0067) or by the address of a shop the person already
-- ordered from: never by its internal id.
CREATE TABLE account_favorite (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  account_id uuid NOT NULL REFERENCES customer_account (id) ON DELETE CASCADE,
  list       text NOT NULL CHECK (list IN ('FAVORITE', 'WISH')),
  shop       text NOT NULL CHECK (length(shop) BETWEEN 1 AND 60),
  product_id text NOT NULL DEFAULT '' CHECK (length(product_id) <= 80),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (account_id, list, shop, product_id)
);

CREATE TABLE account_occasion (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  account_id   uuid NOT NULL REFERENCES customer_account (id) ON DELETE CASCADE,
  label        text NOT NULL CHECK (length(label) BETWEEN 1 AND 60),
  month        integer NOT NULL CHECK (month BETWEEN 1 AND 12),
  day          integer NOT NULL CHECK (day BETWEEN 1 AND 31),
  -- Set for a date that happens once; empty repeats every year.
  year         integer CHECK (year BETWEEN 2000 AND 2100),
  budget_cents bigint CHECK (budget_cents BETWEEN 1 AND 100000000),
  lead_days    integer NOT NULL DEFAULT 14 CHECK (lead_days BETWEEN 1 AND 90),
  remind       boolean NOT NULL DEFAULT false,
  paused       boolean NOT NULL DEFAULT false,
  version      integer NOT NULL DEFAULT 1,
  created_at   timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX account_occasion_of ON account_occasion (account_id);

-- One reminder for each date of each occasion, whatever runs again.
CREATE TABLE occasion_reminder (
  occasion_id uuid NOT NULL REFERENCES account_occasion (id) ON DELETE CASCADE,
  due         date NOT NULL,
  sent_at     timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (occasion_id, due)
);

GRANT SELECT, INSERT, UPDATE, DELETE ON account_preference, account_favorite, account_occasion, occasion_reminder TO mc_app;
