# 0019 — Pedir de novo

Estado: aceita (2026-12-15)

## Contexto

Quem pede sempre o mesmo bolo refazia o pedido inteiro a cada vez. O cliente já via a
lista dos pedidos feitos, mas só com número, data e situação.

## Decisão

- O pedido passa a guardar também as **respostas originais** do cliente (`snapshot.lines`),
  além do texto e dos preços de cada item. Sem elas não dá para refazer com segurança.
- `GET /api/v1/public/orders` devolve, para o cliente do próprio link, o que foi pedido
  (`items`), as respostas (`lines`), a forma de receber e o que ele escreveu (endereço,
  frase no bolo, observações, exceto dados apagados). Nunca dados de outro cliente.
- "Pedir de novo" **não envia nada**: monta um pedido novo a partir do antigo, no
  mesmo caminho de um pedido comum. O cliente pode trocar qualquer escolha e **sempre
  escolhe a data de novo**; a data antiga não vale (a agenda é revalidada ao enviar).
- Cada resposta é conferida com o cardápio de hoje: produto ou opção que saiu fica de
  fora, e o cliente vê o aviso. O **preço é sempre recalculado pelo servidor**; o valor
  do pedido antigo não é reaproveitado.
- Produto com desenho abre na etapa da data; o restante do pedido vai para o carrinho.
  Produto sem desenho vai direto ao carrinho.

## Fora do escopo

- Pedidos feitos antes desta mudança não têm as respostas guardadas: aparecem na lista,
  sem o botão.
- Fotos de referência não são reaproveitadas.
- A prévia da loja não guarda pedidos, então não mostra a lista.

## Pronta entrega

A reserva também pode ser refeita, mas só enquanto houver estoque hoje:

- O servidor lê o que a reserva tomou (coluna `load`, que já existia), com o nome de cada
  item, mesmo de item que saiu da lista. Reservas antigas também podem ser refeitas.
- A lista do cliente confere com o estoque de hoje antes do toque: com vendas encerradas
  ou item esgotado o botão fica **desabilitado, com o motivo**; com menos do que antes,
  avisa que a quantidade será ajustada.
- Ao tocar, o estoque é lido de novo e a reserva abre com as quantidades limitadas ao que
  restou, com aviso. O cliente confere, aceita e reserva como numa reserva comum: o
  servidor continua conferindo estoque e preço, então nada fura o estoque.
- `GET /api/v1/public/ready` passa a informar `selling` (vendas abertas, mesmo sem nada
  sobrando), para diferenciar "encerrado" de "acabou".
