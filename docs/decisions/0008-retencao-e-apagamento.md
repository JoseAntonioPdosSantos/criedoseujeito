# 0008 — Retenção e apagamento de dados pessoais

2026-12-09 · Aceita. Os prazos são escolhas do produto, a confirmar com a confeiteira e com quem
cuida da LGPD antes do piloto.

## Princípio

Guardar dado pessoal só enquanto serve ao pedido. **Apagar** é esvaziar os campos pessoais e
excluir as fotos. O pedido continua como histórico (bolo, preço, datas, protocolo) **sem nada
que diga quem pediu**. Isso permite ter números e histórico sem manter pessoas.

## O que é dado pessoal aqui

| Onde | O que | O que acontece |
|---|---|---|
| `order_pii` | nome, telefone, endereço, frase, observações | esvaziados |
| `order_photo` + arquivos | fotos de referência | linha e arquivo excluídos |
| `customer_link` | telefone, nome, token | telefone vira `apagado:<id>`, nome e token vazios, link revogado |
| `link_route`, `customer_session` | só hashes | excluídos junto com o link; sessões vencidas também |
| `chat_contact` | telefone e estado da conversa | excluído (estado vencido em 30 dias) |
| `customer_order.snapshot`, `audit_log`, logs | sem dado pessoal | ficam |

## Prazos (varredura a cada 6 horas e ao iniciar)

- Pedido **confirmado**: 90 dias depois da data do bolo.
- Pedido **recusado, cancelado ou vencido sem resposta**: 30 dias depois da resposta ou do
  vencimento.
- **Link** parado: 180 dias depois de vencer, desde que os pedidos dele já estejam apagados.
- **Estado da conversa** no WhatsApp: 30 dias sem uso.
- **Arquivo sem registro** (sobra de falha): apagado depois de 24 horas.
- Cada varredura que apaga algo deixa `RETENTION_SWEEP` na auditoria, sem dado pessoal.

## A pedido do cliente

A confeiteira (dona) usa **Apagar dados** em Pedidos e agenda, com toque duplo. Apaga tudo da
pessoa na hora: pedidos, fotos, link, conversa. **Recusa enquanto houver pedido em andamento**
(aguardando resposta, ou confirmado para hoje ou depois): conclua, recuse ou cancele antes. Apagar
de novo não faz nada. A pessoa pode pedir um link novo depois.

## Garantias no banco

- Dado pessoal de pedido só muda para vazio, uma vez (gatilho). Não dá para preencher de volta.
- Foto de pedido só é excluída pelo apagamento, que avisa o banco antes (gatilho).
- Arquivo só é apagado do disco **depois** que a transação foi salva; sobras são recolhidas pela
  varredura.

## Ficou de fora (precisa de decisão ou de outra entrega)

- **Cópias de segurança** guardam o dado apagado até vencerem. O prazo de backup precisa ser
  curto e definido na hospedagem.
- **Sessão do WhatsApp da loja** (`wa.*`, da biblioteca) pode guardar nomes de contatos do
  aparelho da loja. Não é gerida por esta rotina.
- **Direito de acesso e exportação** (entregar ao cliente o que se tem dele): não existe ainda.
- **Pedido do cliente direto, sem passar pela loja**, e prazo de resposta de 15 dias: por enquanto
  o cliente pede à confeiteira.
- Lixo interno do PostgreSQL (versões antigas de linhas) some com o `VACUUM`; não há rotina própria.
- Os prazos são iguais para todas as lojas; ainda não são configuráveis.
