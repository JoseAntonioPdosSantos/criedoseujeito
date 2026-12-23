# 0039 — Um fuso para gravar, o de cada pessoa para mostrar

Estado: **aceita** e implementada (partes 1 e 2). Data: 2026-12-22. Substitui, na 0028, a regra de que o dia é sempre o de São Paulo
para a agenda, os pedidos e o dia de vendas.

## Decisão

Como num convite de reunião: o sistema grava um instante só, e **cada pessoa o vê no próprio fuso**. Quem encomenda às
9h no seu fuso vê 9h; a loja, em outro fuso, vê a hora correspondente no dela.

- **Gravação e logs em UTC.**
- **Cada usuário tem o seu fuso no cadastro** (nome IANA, como `America/Manaus`). O aparelho o preenche quando está
  vazio; a pessoa pode trocar, e a escolha dela prevalece.
- **Toda tela formata no fuso de quem está vendo**, inclusive a data e a hora de retirada ou entrega.

## Parte 1 (implementada)

- Migração **042**: `app_user.timezone` (loja e administração) e `customer_account.timezone`. A API ganha permissão de
  escrever só essa coluna de `app_user`.
- `PUT /api/v1/shop/me/timezone`, `/api/v1/admin/me/timezone` e `/api/v1/account/timezone`; cada um muda só o de quem
  está autenticado.
- `assets/fuso.js`: o único lugar que formata instantes no painel, na administração e na conta, e que oferece a escolha.
- Logs do servidor em UTC.

Rollback da 042:

```sql
ALTER TABLE app_user DROP COLUMN timezone;
ALTER TABLE customer_account DROP COLUMN timezone;
DELETE FROM schema_migration WHERE name = 'migrations/042_user_timezone.sql';
```

## Parte 2 (implementada)

- **Cada loja tem o seu fuso** (`tenant.timezone`, que já existia sem uso), escolhido pela dona em Minha empresa. A
  agenda, a capacidade, a antecedência, a pronta entrega e o "hoje" da loja são lidos nele.
- O pedido guarda `pickup_start` e `pickup_end` em UTC (migração **043**). `day` e `time_window` continuam: são o dia e
  o período no calendário da loja, que contam a capacidade. Os pedidos já feitos foram convertidos pelo fuso da loja.
  A pronta entrega só tem fim.
- O pedido guarda o fuso de quem encomendou (`customer_timezone`): o escolhido na conta, se o link é de uma, ou o do
  aparelho. As mensagens do WhatsApp são escritas nele.
- O app do usuário e a lista de pedidos do painel mostram a retirada no fuso de quem vê. Nas opções de horário, se a
  data for outra para o usuário, ela aparece junto. O calendário de escolha mostra os dias da agenda da loja.
- Os testes de navegador rodam no fuso das lojas de teste, para não depender da máquina.

Trocar o fuso da loja não muda o momento de pedidos já feitos.

Os custos também são da loja: a data de vigência de um preço, o período da visão geral, o fechamento e a limpeza de
dados dos pedidos usam o dia do fuso dela. As telas perguntam esse dia a `fuso.js` (`Fuso.shopToday()`), nunca ao
relógio do aparelho.

Continuam no calendário da plataforma (São Paulo, `internal/clock`) a vigência de planos, as assinaturas, a cobrança e
os totais diários que só a administração vê (`shop_daily`): somam lojas de vários fusos, e o dia de um pedido não muda
quando a loja troca de fuso.

## Horário de verão

Um horário que o relógio mostra duas vezes vale a primeira. Um horário que o relógio pula vale o momento do salto; uma
janela inteira dentro do salto mantém a duração a partir dele. O servidor (`scheduling.Span`) e o app (`fuso.ts`) seguem
a mesma regra. Datas sem hora são contadas em UTC, porque há fusos sem meia-noite no dia da troca.

Rollback da 043:

```sql
ALTER TABLE customer_order DROP COLUMN pickup_start, DROP COLUMN pickup_end, DROP COLUMN customer_timezone;
REVOKE UPDATE (timezone) ON tenant FROM mc_app;
DELETE FROM schema_migration WHERE name = 'migrations/043_pickup_instants.sql';
```
