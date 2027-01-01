# 0072 — Planos de festa

Situação: implementado e desligado (`MC_FEATURE_EVENTS=on`; as sugestões dependem da busca da 0067).

## Decisão

- Plano da conta: data, cidade, itens e orçamento. Não reserva nem pede nada.
- O estado de cada item vem só da ligação dele: pedido da própria pessoa ou orçamento. Não há "confirmado" marcado à mão.
- Total separa confirmado, aguardando, entrega informada e quantos itens não têm valor.
- Sugestões são a mesma busca e a mesma ordem da 0067; cada loja recebe o seu próprio pedido, na sua página.
- `events_planejar` (público) só calcula.

## Sem checkout entre lojas

Um carrinho único exigiria repartir pagamento, cancelar em parte, compensar falhas entre lojas (saga) e definir quem
responde pelo conjunto. O sistema não tem pagamento e isso não foi decidido; fica como desenho futuro.

## Não feito

- `events_salvar`, `events_consultar` e `events_confirmar` por assistente (não há OAuth de cliente).
