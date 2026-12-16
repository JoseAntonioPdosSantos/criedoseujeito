# 0028 — Regras de negócio no código, não no banco

Status: aceita (2026-12-16). Complementa a 0027.

## Decisão

O banco guarda dados, isolamento por loja (RLS), permissões e travas de imutabilidade. **Nenhuma regra de negócio mora em função SQL.** Foram removidas (migrações 024 e 025) e passaram para o Go:

| Era no banco | Agora no código |
|---|---|
| `signup_shop` | `tenant.OpenShop` (cadastro público, pela plataforma e pela linha de comando) |
| `admin_set_shop_status` | `tenant.SetStatus` |
| `admin_record_payment` | `billing.RecordPayment` |
| `admin_set_subscription` (e a versão de planos) | `plans.Assign` |
| `admin_save_template` | `catalog.SaveTemplate` |
| `admin_save_default` | `defaults.Save` |
| gatilho `shop_daily_track` (total de vendas por dia) | `ordering.trackDaily`, chamado ao criar pedido, confirmar e cancelar confirmação |

## Permissão: papel `mc_platform`

As escritas da plataforma (lojas, usuários, assinatura, pagamentos, planos, modelos, molde, totais do dia) são feitas por um papel **sem login**, `mc_platform`, criado em `infra/db/init.sh`. O papel da API (`mc_app`) é membro dele **sem herdar** (`WITH INHERIT FALSE, SET TRUE`) e só o assume com `SET LOCAL ROLE` dentro de `db.PlatformTx` (operações de administração e cadastro) ou `db.AsPlatform` (um passo dentro de uma transação de loja). Uma requisição de loja comum continua sem poder escrever em nada disso. Não há variável de ambiente nova: a conexão é a mesma.

Quem sobe um ambiente já existente precisa rodar `infra/db/init.sh` (já roda no `make up`) **antes** de `criedoseujeito migrate`: a migração 025 dá permissões a `mc_platform`.

## O que continua no banco, e por quê
- **Travas de imutabilidade** (snapshot do pedido, catálogo publicado, versões de modelo e de marca, dados pessoais do pedido, fotos): defesa em profundidade; um erro no código não pode alterar o que já foi publicado ou pedido.
- `current_tenant_id()` e `sp_today()`: apoio ao isolamento e ao fuso de São Paulo.
- A visão `shop_billing` (em dia, em atraso, inadimplente) é só leitura derivada de datas; sai quando houver necessidade de regra mais rica.

## Consequências
Regra duplicada entre SQL e Go deixa de existir; a regra de plano aberto é uma só (`plans.OpenOn`). Cada regra agora é testável em Go. O custo: um papel a mais por ambiente.

## Atualização: nenhuma função, gatilho ou visão (migração 026)

O pedido ficou mais estrito: **o banco não guarda nenhuma função**. Saíram também:

| Era no banco | Agora |
|---|---|
| `current_tenant_id()` | As políticas de RLS e o código leem `nullif(current_setting('app.tenant_id', true), '')::uuid` (falha fechada, igual) |
| `sp_today()` | `clock.Today()` (São Paulo, com `time/tzdata` embutido) |
| visão `shop_billing` | `billing.Source(...)`, trecho de consulta montado no código |
| gatilhos de imutabilidade (pedido, dados pessoais, fotos do pedido, catálogo publicado, versão de modelo, revisão de marca) | Permissão por coluna (`mc_app` só altera `status` e decisão do pedido, só apaga dados pessoais, só anexa foto a pedido, só mexe no que o catálogo muda) e o código, que só atualiza linhas em rascunho. Versão de modelo e revisão de marca já eram só de inserção |

Ficam no banco apenas validações das próprias tabelas (CHECK, chaves, RLS) e permissões. Um teste (`TestTheDatabaseHoldsNoRuleOfItsOwn`) falha se aparecer função, gatilho ou visão nossa.

**O que se perde:** o que dependia de estado e não cabe em permissão deixa de ter trava no banco: catálogo já publicado (só o código impede de reescrevê-lo), dados pessoais já apagados (nada impede escrever de novo) e foto já anexada (nada impede apagar ou soltar). Um erro no código pode fazer isso; antes o gatilho barrava.
