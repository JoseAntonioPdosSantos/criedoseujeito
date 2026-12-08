# 0004 — Catálogo e preço como documento versionado

2026-12-08. Substitui as tabelas de catálogo e preço de `discovery/09` §4.

**Decisão.** Tamanhos, opções, regiões e regras de preço de uma loja são um único
documento (`catalog.document`, JSONB) com versões: um rascunho, uma publicada e as
aposentadas. A publicada não muda (gatilho no banco).

**Por quê.** O catálogo é pequeno, sempre lido inteiro e publicado de uma vez; a
imutabilidade e o snapshot ficam simples; há uma só tabela para isolar por loja.

**Custo.** Não há chave estrangeira para uma opção: o pedido grava versão, ids,
nomes e valores no snapshot. Consultas como "pedidos por recheio" lerão o snapshot.
Se isso pesar, as tabelas de 09 podem ser derivadas das versões publicadas.
