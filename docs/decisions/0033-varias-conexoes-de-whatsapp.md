# ADR 0033 — Várias conexões de WhatsApp por empresa

Status: Aceito (2026-12-18). Complementa o ADR 0003.

## Contexto

Cada empresa tinha exatamente uma conexão de WhatsApp (`chat_device` com `tenant_id` como chave). Uma empresa pode ter de zero a várias, e precisa gerenciar cada uma.

## Decisão (esta etapa: só permitir mais conexões)

- **Banco (migração 029):** cada linha de `chat_device` é uma conexão, com `id` próprio, `label` (nome dado pela loja, até 40 letras) e `created_at`. `jid` e `phone` continuam únicos: o mesmo número não atende duas lojas nem duas vezes a mesma.
- **Gerenciador:** as sessões do `whatsmeow` são indexadas pela conexão, não pela loja. O limite é `MaxConnections = 10` por loja (cada uma mantém uma conexão aberta neste servidor); não é limite de plano.
- **API (dono da loja):** `GET /shop/whatsapp` (lista e limite), `POST /shop/whatsapp/connections` (adiciona; devolve o QR a escanear), `PATCH …/connections/{id}` (renomeia), `DELETE …/connections/{id}` (remove). A loja vem sempre da sessão, nunca do navegador. As rotas antigas `pair` e `logout` saíram.
- **Painel:** a seção "Conexões de WhatsApp" lista cada conexão (nome, número, estado, QR enquanto pareia), com renomear e remover (com confirmação). Um número repetido é recusado com o motivo na própria linha.

## Regras desta etapa (a revisar)

- Todas as conexões respondem com o **mesmo menu** da loja; o estado da conversa (`chat_contact`) continua por loja e telefone do cliente.
- Mensagens sobre pedidos (`Send`) saem pela **conexão conectada mais antiga**. A página pública usa o número da mais antiga.
- A loja é "online" quando **qualquer** conexão está conectada.

## Fora desta etapa

Menu por conexão, escolha de qual número envia o quê, atendentes por conexão, limite por plano e métricas por conexão.

> Atualização (0036): cada conexão pode usar um fluxo próprio; sem escolha, segue o menu da empresa como descrito aqui.
