# 0015 — Agenda por produção, com limite opcional

- **Data:** 2026-12-13
- **Contexto:** a agenda contava "pontos de produção" por dia, igual para tudo. Uma loja que também faz
  salgados ou bolo de casamento não conseguia dizer quanto faz de cada um, e nem toda loja quer limitar.
- **Decisão:**
  - A loja marca os **dias em que atende**. O limite de quantidade é **opcional**; desligado, o dia aceita
    qualquer quantidade e a loja ainda aceita ou recusa cada pedido.
  - Ligado, há **produções** (bolos, salgados…), cada uma com quantidade por dia da semana e, se quiser,
    um máximo por semana (segunda a domingo). Cada produto pertence a uma; os demais entram na primeira.
  - Conta-se como o produto é vendido (unidade ou lote). Os "pontos" do produto continuam valendo para
    quem quer que um item grande ocupe mais de uma vaga.
  - Cada pedido grava quanto pediu de cada produto (`customer_order.load`), para que mudar a divisão
    das produções valha também para os pedidos já feitos.
- **Compatibilidade:** agendas antigas viram uma produção única com o limite ligado; pedidos antigos
  contam na primeira produção.
- **Fica para depois:** pronta entrega do dia ("Hoje"), com reserva pelo link.
