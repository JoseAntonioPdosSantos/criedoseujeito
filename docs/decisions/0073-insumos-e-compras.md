# 0073 — Insumos, cotações e compra coletiva

Situação: implementado e desligado (`MC_FEATURE_SUPPLY=on`; compra coletiva também `MC_FEATURE_SUPPLY_GROUP=on`).

## Necessidade de insumos

- Encomendas confirmadas do período (até 62 dias), na versão do cardápio de cada uma, decompostas pelas fichas técnicas,
  receitas incluídas, com a mesma distribuição por opção do cálculo de custo (`costconfig`). Nada do custo muda.
- Não há saldo de estoque: é necessidade bruta, nunca falta. "Comprar" considera o rendimento do insumo.
- Fica fora, e é dito: pronta entrega, pedido sem montagem guardada, produto sem ficha e produto cuja conta se sabe
  errada (`pilot.Unreliable`). Custo digitado à mão não tem composição: o item fica incompleto.

## Fornecedores e cotações

- Identidade própria, criada e suspensa só pela plataforma (`ferramentas supplier add|suspend|approve`), em `/fornecedor`.
- O fornecedor vê os pedidos do seu estado sem saber a loja. Nome e telefone vão só para a cotação aceita, com
  autorização marcada, e saem ao cancelar. Aceitar vale para uma versão da cotação; não compra nada.
- Sem frete informado não há total entregue.

## Compra coletiva

- Aberta pela plataforma (`ferramentas group-lot`). A adesão é intenção, com os termos lidos; sem cobrança nem pedido.
- O total só aparece, à loja ou ao fornecedor, com 3 lojas ou mais. Encerra como mínimo atingido ou não.

## Assistentes

`supply_prever_insumos`, `supply_buscar_fornecedores`, `supply_comparar_cotacoes`, `supply_solicitar_cotacao` e
`supply_aderir_compra_coletiva` (as duas últimas só preparam). Aceitar cotação é só no painel.

## Não feito

- Pagamento B2B, logística, contrato e cobrança: exigem decisão comercial e jurídica.
- Tela de administração de fornecedores (moderação por linha de comando), avaliação de fornecedor e aviso por e-mail.
- Estoque e lista de compras com saldo.
