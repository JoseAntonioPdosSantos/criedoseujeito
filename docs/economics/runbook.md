# Custos: operação

## Antes de publicar

1. Cópia do banco e teste de restauração (roteiro em `docs/prontidao/rollback-e-restauracao.md`).
2. As migrações 083 e 084 só acrescentam tabelas e colunas e não reescrevem valores. São aplicadas pelo
   `ferramentas migrate`. Foram testadas sobre um banco com dados, duas vezes (`backend/internal/db/cost_migration_test.go`).
3. Avisar as lojas: fichas que apareciam completas podem voltar a pendentes até a loja declarar a base, a embalagem e,
   em produto com tamanho ou lote, como a ficha incide. Confirmar pedido com item a calcular passa a pedir o valor.

## Voltar atrás

Publicar o programa anterior sobre o banco já migrado funciona para leitura: as colunas novas têm valor padrão. Os
registros de `order_agreement` e `order_adjustment` ficam guardados e o programa anterior os ignora, voltando aos
números antigos (com os erros conhecidos). Não há migração de descida. Não há chave para desligar só o cálculo novo.
O retorno não foi ensaiado nesta rodada.

## Conferências depois de publicar

- Visão geral: `coverage` com pedidos completos, parciais e "não conciliados".
- Pedidos antigos de produto por lote ou com tamanho aparecem como não conciliados. Corrigir é registrar um ajuste
  `cost_correction` com a conta refeita e a prova; o custo original não é alterado. Hoje o ajuste é feito pela API
  (`POST /api/v1/shop/costs/orders/{id}/adjustments`), sem tela.
- Registros de auditoria: `ORDER_COST_ADJUSTED`, `COST_PRODUCT_DECLARED`, `COST_IMPORTED`, `COST_EXPORTED`.

## Problemas comuns

| Sintoma | Causa | O que fazer |
| --- | --- | --- |
| Margem sumiu | Falta declaração de base, embalagem ou incidência | Ver as pendências em Fichas técnicas |
| `VALUE_NOT_AGREED` | Pedido com item a calcular | Informar o valor combinado |
| Importação recusada | Linha com erro, arquivo mudado depois da prévia | Corrigir e refazer a prévia |
| Fechamento recusado | Período sobreposto ou revisão sem motivo | Ajustar datas, informar o motivo |
