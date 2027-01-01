# 0077 — Valor combinado, ajustes e a base do período

Situação: implementado.

## Decisão

- Confirmar pedido com item "a calcular" exige informar o valor combinado (e, se houver, o da entrega). O valor fica em
  um registro à parte; o pedido guarda o que foi cotado.
- Fato posterior (correção de custo, desconto, reembolso, refação, brinde, troca, entrega parcial, custo de pedido
  cancelado) é um ajuste acrescentado, com motivo, prova, data de competência e chave de repetição. Só um estorno, que
  é outro ajuste, desfaz. O custo original do pedido continua como foi gravado.
- A visão geral, o fechamento, o relatório de 30 dias e o MCP usam a mesma leitura: pedidos confirmados pela data de
  entrega, produtos com o valor combinado, entrega à parte, o que ainda será entregue identificado.
- Dinheiro recebido não é registrado. O campo existe nas respostas como nulo. Registrar recebimento é decisão do dono.

## Concorrência

Mudança de preço, ficha ou regra tranca o livro de custos da loja; o registro do custo de um pedido o lê com trava
compartilhada, sem misturar duas versões.
