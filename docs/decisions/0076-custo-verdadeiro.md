# 0076 — Custo verdadeiro: incidência, declarações, nulo e versão do cálculo

Situação: implementado.

## Problema

A auditoria mostrou que produto vendido por lote tinha o custo multiplicado duas vezes, produto com tamanho era dado
como completo sem dizer quanto se consome, produto sem ficha de base e sem caixa aparecia completo, custo desconhecido
virava margem zero e a perda podia ser contada duas vezes.

## Decisão

- Produto por lote segue a conta do preço: a ficha base repete por lote (ou pelo `perUnits` dela), as opções repartidas
  já são peças e as demais entram uma vez por pedido.
- A ficha declara como incide: uma vez por unidade, por pedido, por lote ou por kg. Produto com tamanho exige essa
  declaração (ou uma regra de consumo) para estar completo.
- A loja declara o que só ela sabe: produto sem custo de base e o que acontece com a embalagem. Sem declaração é
  pendência, nunca zero. Custo manual zero exige motivo.
- Correção acima de 100% em insumo que já tem rendimento menor que 100% exige dizer a etapa da perda.
- Insumo tem categoria e comportamento (variável ou fixo). O custo direto fixo fica fora da margem de contribuição e
  dentro do resultado. Unidades de tempo e comprimento se somam a peso, volume e unidade, sem conversão entre tipos.
- Custo desconhecido é nulo em toda parte; só o completo entra em margem e ranking, e a cobertura diz o universo.
- O cálculo tem versão (2). O custo guardado dos pedidos antigos nunca é reescrito; o que a versão 1 calculou por lote
  ou por tamanho aparece como "não conciliado" e fica fora da margem até haver um ajuste de correção.

## Consequências

Fichas que apareciam completas podem voltar a pendentes até a loja declarar base, embalagem e incidência.
Migração 083, só acrescenta.
