# 0012 — Assinatura, pagamentos e vendas por empresa (gestão da plataforma)

Estado: aceita (branch `feature/novo-design-gestao`). Continua a [0011](0011-cadastro-de-empresas-e-escala.md).

## Contexto

Com o cadastro aberto (0011), quem administra a plataforma precisa saber quem está em dia, quem está em débito e
quanto cada empresa vende, **sem** ler pedidos nem dados de clientes. A mensalidade da empresa é assunto da
plataforma; o pedido do cliente final continua sem pagamento online.

## Decisão

- **Assinatura por empresa** (`subscription`): plano (texto livre), valor mensal, situação combinada
  (`TESTE`, `PAGA`, `CANCELADA`), vencimento e dias de carência. Toda empresa nova (cadastro pelo link, pelo
  admin ou pela linha de comando) começa com **14 dias de teste**; as que já existiam receberam 14 dias a partir da
  migração.
- **A situação de cobrança é calculada pela data**, na visão `shop_billing`, e nunca fica "velha":
  `TESTE` / `EM_DIA` (vencimento hoje ou depois), `EM_ATRASO` (venceu, dentro da carência), `INADIMPLENTE` (passou
  da carência), `CANCELADA`. "Em débito" = `EM_ATRASO` + `INADIMPLENTE`. O dia usa o fuso de São Paulo.
- **Pagamento lançado à mão** (`payment`, função `admin_record_payment`): soma os meses a partir do vencimento, ou
  de hoje se já venceu, marca a assinatura como `PAGA` e guarda quem lançou. Não há integração com meio de
  cobrança ainda (próximo degrau, abaixo).
- **Não há suspensão automática.** Ficar inadimplente só destaca a empresa; suspender continua sendo uma ação de
  quem administra (decisão comercial, com possibilidade de combinar com a empresa antes).
- **Vendas por totais diários** (`shop_daily`): um gatilho em `customer_order` soma, por empresa e dia do pedido,
  pedidos enviados, confirmados e valor confirmado; cancelar uma confirmação desfaz a soma. A tabela não tem dado
  pessoal e a administração lê só ela. "Venda" aqui é o **pedido confirmado pela empresa** (não há pagamento
  online, então não é dinheiro recebido).
- **Quem escreve:** o papel da API só **lê** `subscription`, `payment`, `shop_daily` e `shop_billing`. Escrever
  passa por `admin_record_payment`, `admin_set_subscription` e pelo gatilho (todos `SECURITY DEFINER`, com
  `search_path` fixo). Um teste confere que a API não escreve direto.
- **Tabelas globais:** as três tabelas novas não têm RLS (a administração precisa ler todas as empresas) e estão
  listadas de propósito em `TestEveryTableIsClassified`.

## Na tela `/admin`

Resumo (em dia, em teste, em débito, receita mensal prevista, pedidos e vendas confirmadas em 30 dias, gráfico por
dia), filtro por cobrança (inclui "em débito"), situação e vencimento em cada empresa e, por empresa, o painel
"Cobrança e vendas": editar assinatura, lançar pagamento, ver últimos pagamentos e as vendas dos últimos 30 dias.

## Consequências e limites

- **Receita mensal prevista** soma o valor das empresas `EM_DIA` e `EM_ATRASO`; teste e inadimplentes ficam fora.
- Os totais diários nascem no gatilho: pedidos antigos entraram por uma carga na migração; novos entram sozinhos.
  Mudar o fuso ou o conceito de "venda" exige recalcular a tabela.
- A empresa **ainda não vê** o próprio estado de assinatura no painel (aviso de vencimento): é o próximo passo
  natural, junto da cobrança automática.

## Próximos degraus

1. Aviso no painel da empresa (teste acabando, em atraso) e e-mail transacional (também serve a recuperação de senha).
2. Meio de cobrança com recorrência (boleto/Pix/cartão por um provedor), recebendo o aviso de pagamento e lançando
   em `payment` por webhook assinado.
3. Rotina opcional de suspensão após a carência, ligada por configuração e com aviso prévio.
4. Planos com limites (pedidos por mês, atendentes) quando houver mais de um plano.
