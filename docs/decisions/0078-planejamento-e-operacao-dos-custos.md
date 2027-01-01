# 0078 — Planejamento e operação dos custos

Situação: implementado.

## Decisão

- Simulador: preço por meta de CMV, de contribuição e de margem, desconto máximo, ponto de equilíbrio de um produto e
  variação dos custos. Hipóteses não são salvas.
- Plano de despesas fixas por período e volume, guardado por versão. É referência, não contas a pagar, e não muda a
  política sozinho.
- Antes de salvar um preço de insumo, o painel mostra o efeito por produto; salvar abre uma revisão por produto.
- Importação CSV: prévia, tudo ou nada, o mesmo arquivo uma vez, só altera insumo informado pelo id, recusa texto que
  uma planilha executaria.
- Exportação CSV pede o direito de exportação do plano; só para a dona, com a mesma leitura das telas, sem link público nem cache.
- Fechamento: o estoque final anterior é oferecido como inicial (a pessoa confirma), revisar pede motivo e as versões
  ficam visíveis.
- Os direitos vêm do plano (decisão 0065): insumos, fichas, controle de custos e simulação. Nenhum preço ou regra
  comercial mudou.

## Eventos

Nenhum evento novo de custo: não há consumidor. Os avisos de pedido (decisão 0075) não levam custo nem valor
combinado. Migração 084, só acrescenta.
