# 0068 — Espaço pessoal: preferências, favoritos, datas e comprar de novo

Situação: implementado e desligado (`MC_FEATURE_PERSONAL=on`; corta na hora com `ferramentas switch personal off`).

## Decisão

- Tudo é da conta que já existe (0057, 0063). Nenhuma conta, convite, @ ou presente novo.
- Só com sessão completa: e-mail e senha, e-mail confirmado. Link ou código de loja não alcança nada disto.
- Duas finalidades separadas: `PERSONAL` (guardar) e `REMINDERS` (escrever antes de uma data, só por e-mail). Retirar a
  primeira apaga preferências, favoritos e datas. Retirar funciona também com a função desligada (Privacidade).
- Favorito aponta para a loja pelo identificador público `lj_...` (0067) ou pelo endereço de uma loja no ar. Nome e
  produto são lidos da loja na hora: o que saiu do ar aparece como indisponível.
- Lembrete: um por data, reservado no banco antes do envio, consentimento relido na mesma instrução. Sugere, não compra.
- Comprar de novo compara cada item com o cardápio de hoje; o pedido continua sendo feito na loja.
- A cópia dos dados (0062) passa a incluir este espaço.

## Fora desta entrega

- Endereços guardados: a 0057 decidiu não coletar dado que o fechamento do pedido não usa.
- Rascunho de carrinho no servidor.
- Ferramentas `personal_*` no protocolo MCP: exigem autorização OAuth de cliente, que não existe (0066). As regras
  ficam em `backend/internal/personal`, prontas para um adaptador.
- WhatsApp: nenhum aviso.
- Texto do consentimento é rascunho, sem revisão jurídica.
