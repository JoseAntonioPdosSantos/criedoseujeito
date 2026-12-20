# 0036 — Fluxos de atendimento por conexão de WhatsApp

Estado: implementada no backend (entrega 1 de 5 do redesign "Canais e atendimento"). Data: 2026-12-19.
Complementa a 0033: a regra "todas as conexões usam o mesmo menu" passa a valer só para quem não escolheu outro fluxo.

## Contexto

Pela 0033, uma loja podia ter vários números, mas um único menu de atendimento, e o estado da conversa (`chat_contact`)
era por telefone do cliente na loja: falar com dois números misturava pausa e navegação. A loja precisa de fluxos
diferentes por número (por exemplo Vendas, Pós-venda, Entregas) sem perder o comportamento atual.

## Decisão

- **O menu atual é o fluxo padrão e não muda.** `chat_menu`, `GET/PUT /shop/menu`, defaults, prontidão e o estado em
  `chat_contact` seguem como estavam. Toda conexão existente e nova usa o padrão (`flow_id` nulo). A migração não cria
  nenhum fluxo nem altera conteúdo ou habilitação de ninguém.
- **Fluxos personalizados** (`chat_flow`): nome único por loja (sem diferenciar maiúsculas, 1 a 60 letras), chave
  `enabled` própria e o mesmo documento de menu, com a mesma validação (`Menu.Validate`). Sempre nascem de **cópia
  explícita** do padrão ou de outro fluxo. Duas conexões podem usar o mesmo fluxo. Limite de segurança: 20 por loja
  (`chat.MaxFlows`), não é política comercial.
- **Atribuição** em `chat_device.flow_id`, com chave composta `(tenant_id, flow_id)`: o banco recusa fluxo de outra loja,
  e um fluxo em uso não pode ser apagado (sem `ON DELETE`). A atribuição só existe para conexão já pareada, que é quando a
  linha de `chat_device` nasce.
- **Resolução no servidor, a cada mensagem.** A sessão passa o id da conexão em `chat.Incoming.ConnectionID`; nunca vem
  do corpo da mensagem. Conexão ou fluxo que não se encontra, ou de outra loja, **não responde nada** (falha fechada).
  Fluxo personalizado desabilitado fica **em silêncio**, sem cair no padrão. Padrão desabilitado não desabilita
  personalizado habilitado, e o contrário também vale.
- **Estado só dos personalizados.** `chat_flow_contact`, com chave `(tenant_id, connection_id, phone)`, guarda pausa e
  navegação por conexão. Quem herda o padrão continua em `chat_contact` (conversas em andamento preservadas, pausa do
  padrão ainda compartilhada entre as conexões que o usam, como antes). O `flow_id` gravado no estado invalida
  navegação e pausa de outro fluxo. Trocar a atribuição apaga só o estado daquela conexão; voltar ao padrão não reutiliza o
  estado personalizado.
- **Mantido:** limitador anti-loop por loja e telefone, `status ATIVA`, deduplicação, o envio de pedidos pela conexão
  conectada mais antiga, a vitrine e o link de pedido (leem o padrão).
- **Privacidade:** nenhum texto de mensagem é guardado. `chat_flow_contact` sai com a conexão (cascata), expira em 30 dias
  como `chat_contact`, e é apagado quando se apaga um cliente (`eraseLink`).

## API (`/api/v1/shop`)

| Método e rota | Quem | O que faz |
|---|---|---|
| `GET /flows` | dono, atendente | padrão (habilitado, nº de conexões) e fluxos com contagem de conexões; `max` |
| `GET /flows/{id}` | dono, atendente | fluxo completo e as conexões que o usam |
| `POST /flows` | dono | `{name, copyFrom: "default"\|id, enabled?}`; 201, 400, 404 (origem), 409 nome repetido ou limite |
| `PUT /flows/{id}` | dono | `{name, enabled, menu}`; validação do menu; 400, 404, 409 |
| `DELETE /flows/{id}` | dono | 204; 409 `FLOW_IN_USE` listando as conexões que precisam trocar de fluxo antes |
| `PUT /whatsapp/connections/{id}/flow` | dono | `{flowId: null\|id}`; 404 para conexão ou fluxo de outra loja; `reset` informa se algo mudou |
| `GET /whatsapp` | dono | cada item ganha `flowId` (nulo: padrão) e `flowName`, de forma aditiva |

Auditoria: `FLOW_CREATED`, `FLOW_UPDATED`, `FLOW_DELETED`, `WHATSAPP_FLOW_ASSIGNED`. Não há controle de revisão
(as rotas de menu também não têm): quem salvar por último vence.

## Limites conhecidos

- O limite de 20 fluxos é conferido por contagem sem trava: duas criações simultâneas podem chegar a 21. É só uma
  proteção de armazenamento.
- Trocar a atribuição apaga o estado da conexão; a leitura do fluxo durante a resposta usa trava compartilhada para
  esperar uma troca em andamento. O estado também é invalidado por `flow_id` ao ser lido.

## Fora do escopo

Histórico/versões de fluxo, métricas, roteamento de notificações de pedido por conexão, atribuição antes do pareamento
e isolamento do estado dos números que seguem o padrão (decisão do dono do produto: só os personalizados).

## Rollback

A aplicação anterior continua funcionando com o banco migrado (as colunas e tabelas novas ficam sem uso), com duas
limitações enquanto ela estiver no ar: (1) ela ignora `flow_id`, então uma conexão com fluxo personalizado passa a
responder com o menu padrão; (2) a varredura de retenção e o apagar cliente dela não conhecem `chat_flow_contact`, então
esses estados não expiram em 30 dias nem saem ao apagar o cliente até a versão nova voltar (ou até o `DROP TABLE` abaixo).
Se for preciso ficar na versão antiga, desfaça também o banco. Para desfazer o
banco, **só se nenhuma loja tiver criado fluxos** (senão se perdem fluxos e atribuições):
`DROP TABLE chat_flow_contact; ALTER TABLE chat_device DROP CONSTRAINT chat_device_flow; ALTER TABLE chat_device DROP
COLUMN flow_id; ALTER TABLE chat_device DROP CONSTRAINT chat_device_tenant_id_key; DROP TABLE chat_flow;` e remover a
linha `037` de `schema_migration`.
