# 0039 — Um fuso para gravar, o de cada pessoa para mostrar

Estado: **aceita**; parte 1 implementada. Data: 2026-12-22. Substitui, na 0028, a regra de que o dia é sempre o de São Paulo
(a troca acontece na parte 2).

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

## Parte 2 (a fazer)

Hoje o pedido guarda o dia (`day`) e o período (`time_window`, como `09:00-12:00`) sem dizer o fuso, e o "hoje" é o de
São Paulo no código, no banco e em uma tela.

- O pedido passa a guardar o **início e o fim em UTC**, calculados com o fuso da loja. Os já gravados são convertidos
  como horário de São Paulo, o único que o sistema usava.
- Pedido, mensagens do WhatsApp e listas mostram a retirada no fuso de quem vê. Na escolha do período, o usuário vê os
  horários no seu fuso; a data pode mudar perto da meia-noite.
- A agenda (dias de atendimento, capacidade, antecedência) é configurada no fuso da loja, que passa a poder escolhê-lo.
- Quem encomenda sem conta tem o fuso guardado junto do link, para as mensagens.

Em aberto: datas sem hora (vigência de planos e assinaturas) são do calendário da plataforma e não se convertem.
