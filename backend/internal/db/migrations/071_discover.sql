-- Descoberta entre lojas (decisão 0067): adesão própria de cada loja, separada de publicar a vitrine. Nada aqui
-- repete o cadastro: cidade, UF e bairro vêm do perfil da loja, regiões e taxas de entrega do cardápio, prazo e
-- vagas da agenda. Só acrescenta.

-- O que a loja declarou para a busca.
CREATE TABLE discovery_profile (
  tenant_id    uuid PRIMARY KEY REFERENCES tenant (id),
  opted_in     boolean NOT NULL DEFAULT false,
  pickup       boolean NOT NULL DEFAULT false,
  delivery     boolean NOT NULL DEFAULT false,
  radius_km    integer NOT NULL DEFAULT 0 CHECK (radius_km BETWEEN 0 AND 200),
  -- Duas casas decimais, cerca de um quilômetro: nunca o endereço de uma casa.
  latitude     numeric(5,2) CHECK (latitude BETWEEN -90 AND 90),
  longitude    numeric(5,2) CHECK (longitude BETWEEN -180 AND 180),
  ibge_code    text NOT NULL DEFAULT '' CHECK (ibge_code ~ '^([0-9]{7})?$'),
  updated_at   timestamptz NOT NULL DEFAULT now(),
  CHECK ((latitude IS NULL) = (longitude IS NULL))
);
ALTER TABLE discovery_profile ENABLE ROW LEVEL SECURITY;
ALTER TABLE discovery_profile FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON discovery_profile USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);
GRANT SELECT, INSERT, UPDATE ON discovery_profile TO mc_app;

-- Quem aderiu, mudou ou saiu, e quando. A aplicação só acrescenta.
CREATE TABLE discovery_event (
  id        bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  tenant_id uuid NOT NULL REFERENCES tenant (id),
  user_id   uuid NOT NULL,
  at        timestamptz NOT NULL DEFAULT now(),
  action    text NOT NULL CHECK (action IN ('OPTED_IN', 'UPDATED', 'OPTED_OUT'))
);
CREATE INDEX discovery_event_shop ON discovery_event (tenant_id, at DESC);
ALTER TABLE discovery_event ENABLE ROW LEVEL SECURITY;
ALTER TABLE discovery_event FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON discovery_event USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);
GRANT SELECT, INSERT ON discovery_event TO mc_app;

-- Índice da busca: só o identificador público e onde procurar. Todo o resto é lido da loja na hora, então um índice
-- atrasado não mostra o que a loja já tirou. Escrito só no papel da plataforma.
CREATE TABLE discovery_listing (
  public_id  text PRIMARY KEY CHECK (length(public_id) BETWEEN 20 AND 40),
  tenant_id  uuid NOT NULL UNIQUE REFERENCES tenant (id),
  city_key   text NOT NULL DEFAULT '' CHECK (length(city_key) <= 80),
  state      text NOT NULL DEFAULT '' CHECK (state ~ '^([A-Z]{2})?$'),
  listed     boolean NOT NULL DEFAULT false,
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX discovery_listing_place ON discovery_listing (city_key, state) WHERE listed;
GRANT SELECT ON discovery_listing TO mc_app;
GRANT SELECT, INSERT, UPDATE ON discovery_listing TO mc_platform;

-- Moderação da busca: a plataforma tira uma loja só da busca (a vitrine segue a sua própria regra).
CREATE TABLE discovery_hold (
  tenant_id  uuid PRIMARY KEY REFERENCES tenant (id),
  reason     text NOT NULL DEFAULT '' CHECK (length(reason) <= 200),
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON discovery_hold TO mc_app;
GRANT SELECT, INSERT, DELETE ON discovery_hold TO mc_platform;

-- Apagar a loja tira também o que ela declarou para a busca.
GRANT SELECT, DELETE ON discovery_profile, discovery_event, discovery_listing TO mc_eraser;
