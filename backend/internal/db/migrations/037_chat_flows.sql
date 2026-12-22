-- Fluxos de atendimento por conexão de WhatsApp (decisão 0036). Aditiva: nada do que existe muda de lugar nem de
-- conteúdo. O menu da empresa (chat_menu) continua sendo o fluxo padrão; uma conexão sem fluxo atribuído (flow_id nulo)
-- segue usando o padrão e o estado de conversa de sempre (chat_contact). Nenhum fluxo personalizado é criado aqui.

-- Fluxos personalizados, nomeados e reutilizáveis: duas conexões podem usar o mesmo.
CREATE TABLE chat_flow (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id  uuid NOT NULL REFERENCES tenant (id),
  name       text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 60),
  enabled    boolean NOT NULL DEFAULT true,
  menu       jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id, id)
);
-- O nome é único por empresa, sem diferenciar maiúsculas.
CREATE UNIQUE INDEX chat_flow_name ON chat_flow (tenant_id, lower(name));

-- Qual fluxo cada conexão usa. Nulo é o padrão da empresa. A chave composta amarra o fluxo à mesma empresa da
-- conexão e impede apagar um fluxo em uso (sem ON DELETE: a aplicação responde 409 e pede a reatribuição).
ALTER TABLE chat_device ADD COLUMN flow_id uuid;
ALTER TABLE chat_device ADD CONSTRAINT chat_device_tenant_id_key UNIQUE (tenant_id, id);
ALTER TABLE chat_device ADD CONSTRAINT chat_device_flow FOREIGN KEY (tenant_id, flow_id) REFERENCES chat_flow (tenant_id, id);

-- Onde cada conversa está dentro de um fluxo personalizado: uma por conexão e telefone do cliente, para que o mesmo
-- cliente falando com dois números não misture pausa nem navegação. flow_id invalida o estado ao trocar de fluxo.
-- Nenhum texto de mensagem é guardado. Sai com a conexão (cascata) e entra na retenção como chat_contact.
CREATE TABLE chat_flow_contact (
  tenant_id     uuid NOT NULL REFERENCES tenant (id),
  connection_id uuid NOT NULL,
  phone         text NOT NULL,
  flow_id       uuid NOT NULL,
  state         jsonb NOT NULL DEFAULT '{}',
  updated_at    timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (tenant_id, connection_id, phone),
  FOREIGN KEY (tenant_id, connection_id) REFERENCES chat_device (tenant_id, id) ON DELETE CASCADE,
  FOREIGN KEY (tenant_id, flow_id) REFERENCES chat_flow (tenant_id, id) ON DELETE CASCADE
);
CREATE INDEX chat_flow_contact_phone ON chat_flow_contact (tenant_id, phone);
CREATE INDEX chat_flow_contact_age ON chat_flow_contact (updated_at);

ALTER TABLE chat_flow ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_flow FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON chat_flow
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);

ALTER TABLE chat_flow_contact ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_flow_contact FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON chat_flow_contact
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);

GRANT SELECT, INSERT, UPDATE, DELETE ON chat_flow, chat_flow_contact TO mc_app;
