# 0016 — Pronta entrega do dia, com reserva pelo link

- **Data:** 2026-12-13
- **Contexto:** há lojas que, além de encomendas, vendem o que produziram no dia.
- **Decisão:**
  - A loja mantém uma lista de itens (nome, preço, alergênicos conferidos). Todo dia informa quantos há e
    abre as vendas até uma hora. "Repetir as quantidades de ontem" poupa a digitação.
  - O cliente reserva pelo link dele, para retirada. A reserva é um pedido do tipo `PRONTA`: aparece em
    "Pedidos", com confirmar, recusar, aviso no WhatsApp e o mesmo tratamento de dados pessoais.
  - O estoque é do servidor: a reserva aguardando ou confirmada sai da conta; recusada, cancelada ou
    vencida volta. Preço e quantidade do navegador nunca valem.
  - Não usa a agenda de produção: já está pronto.
- **Limites desta versão:** só retirada (sem entrega), sem foto do item, e o estoque zera a cada dia
  (sobra não passa para o dia seguinte sem a loja repetir).
