-- Estrutura configurável dos planos (decisão 0065): ordem e recomendação na vitrine, preço de fundadora, extras,
-- premissas da conta por loja e as lotações recusadas. Só acrescenta: o programa anterior roda sobre isto.

ALTER TABLE plan
  ADD COLUMN position integer NOT NULL DEFAULT 0 CHECK (position BETWEEN 0 AND 1000),
  ADD COLUMN recommended boolean NOT NULL DEFAULT false;
CREATE UNIQUE INDEX plan_one_recommended ON plan ((true)) WHERE recommended;
GRANT UPDATE (position, recommended) ON plan TO mc_platform;

-- O pedido com preço de fundadora guarda por quantos meses vale e a quanto volta: é o que foi aceito.
ALTER TABLE contract_change
  ADD COLUMN founder_months integer CHECK (founder_months BETWEEN 1 AND 60),
  ADD COLUMN founder_list_cents integer CHECK (founder_list_cents BETWEEN 0 AND 100000000);

-- Quem entrou como fundadora. Só se acrescenta: sair do plano não devolve a vaga.
CREATE TABLE founder_seat (
  contract_id uuid PRIMARY KEY,
  tenant_id   uuid NOT NULL,
  price_cents integer NOT NULL CHECK (price_cents BETWEEN 0 AND 100000000),
  months      integer NOT NULL CHECK (months BETWEEN 1 AND 60),
  granted_on  date NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (contract_id, tenant_id) REFERENCES contract (id, tenant_id)
);
ALTER TABLE founder_seat ENABLE ROW LEVEL SECURITY;
ALTER TABLE founder_seat FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON founder_seat
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);
CREATE POLICY platform_all ON founder_seat TO mc_platform USING (true) WITH CHECK (true);
GRANT SELECT ON founder_seat TO mc_app;
GRANT SELECT, INSERT ON founder_seat TO mc_platform;

-- Um envio recusado porque o dia lotou: só o dia e o resumo da chave de envio, nenhum dado de quem pediu.
CREATE TABLE capacity_refusal (
  tenant_id  uuid NOT NULL REFERENCES tenant (id),
  ref        bytea NOT NULL CHECK (length(ref) = 32),
  day        date NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (tenant_id, ref)
);
ALTER TABLE capacity_refusal ENABLE ROW LEVEL SECURITY;
ALTER TABLE capacity_refusal FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON capacity_refusal
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);
GRANT SELECT, INSERT ON capacity_refusal TO mc_app;
GRANT SELECT, DELETE ON capacity_refusal TO mc_eraser;

-- Hipóteses iniciais, editáveis no admin. A oferta de fundadora começa desligada e sem preço; o desconto anual só
-- existe quando alguém publica um preço anual; os extras são registrados e ainda não são cobrados.
INSERT INTO platform_default (key, value) VALUES
  ('plan_extras', '{"annualMonths":10,"founder":{"enabled":false,"seats":100,"months":12,"until":"","prices":{}},"addons":{"extraUserCents":990,"extraWhatsAppCents":1990,"whatsAppProviderCents":0}}'),
  ('unit_economics', '{"taxBps":null,"defaultBps":null,"churnBps":null,"plans":{}}');

-- A sugestão de três planos entra EM PREPARAÇÃO: nada é vendido até alguém publicar, e os planos que já existem não
-- mudam. Nomes, preços e limites são editáveis no admin.
WITH s(code, position, recommended, name, description, price, limits) AS (VALUES
  ('sugestao-entrada', 1, false, 'Entrada', 'Para começar e provar: sua vitrine, a montagem, a agenda e o custo de cada produto.', 0,
   '{"maxProducts":1000,"maxProductPhotos":1000,"maxMonthlyOrders":20,"maxUsers":1,"maxWhatsApp":1,"maxReportDays":31,"features":{"costControl":true,"sheets":true,"supplies":true,"simulation":false,"permissions":false,"export":false,"automations":false}}'),
  ('sugestao-loja', 2, true, 'Loja', 'Para quem vive de encomenda: mais espaço para pedidos, simulação de preço e equipe.', 5990,
   '{"maxProducts":1000,"maxProductPhotos":1000,"maxUsers":3,"maxWhatsApp":3,"features":{"costControl":true,"sheets":true,"supplies":true,"simulation":true,"permissions":false,"export":false,"automations":false}}'),
  ('sugestao-operacao', 3, false, 'Operação', 'Para quem cresceu: mais gente atendendo e mais números de WhatsApp.', 14990,
   '{"maxProducts":1000,"maxProductPhotos":1000,"maxUsers":10,"maxWhatsApp":10,"features":{"costControl":true,"sheets":true,"supplies":true,"simulation":true,"permissions":false,"export":false,"automations":false}}')
), made AS (
  INSERT INTO plan (code, draft, position, recommended)
  SELECT code, true, position, recommended AND NOT EXISTS (SELECT 1 FROM plan WHERE plan.recommended) FROM s
  ON CONFLICT (code) DO NOTHING
  RETURNING id, code
), versions AS (
  INSERT INTO plan_version (plan_id, version, name, description, price_cents, limits, starts_on)
  SELECT m.id, 1, s.name, s.description, s.price, s.limits::jsonb, date '2026-01-01' FROM made m JOIN s ON s.code = m.code
  RETURNING plan_id, price_cents, starts_on
)
INSERT INTO plan_offer (plan_id, cycle, price_cents, starts_on)
  SELECT plan_id, 'MONTHLY', price_cents, starts_on FROM versions WHERE price_cents > 0;
