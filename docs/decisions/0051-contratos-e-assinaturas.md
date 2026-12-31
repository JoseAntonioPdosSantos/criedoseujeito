# 0051 — Contratos, vigências e assinaturas

Data: 2026-12-30. Situação: aceita, implementada em parte (ver `docs/product/contratos-validacao.md`).
Completa a 0027 e a 0050.

## Diagnóstico

| Já existia | Uso agora |
|---|---|
| `plan` e `plan_version` (versões imutáveis) | catálogo; ganharam preparação, arquivamento, substituto e ofertas |
| `subscription` e `payment` | situação financeira; a assinatura passa a ser a projeção da vigência atual |
| `plans.Of`, `plans.Excess` | mecanismo de limites, agora lendo o que foi contratado |
| aceite dos termos no cadastro | permanece; o aceite comercial é outro registro |
| `mailer`, processo `worker`, auditoria | avisos, rotina de renovação e trilha |

Não havia contrato, histórico de condições, oferta separada do preço, mudança programada, aceite comercial,
cobrança nem gateway de pagamento.

## Modelo

| Tabela | Papel |
|---|---|
| `plan_offer` | preço à venda por periodicidade, a partir de uma data |
| `contract` | um por loja em vigor; identidade permanente |
| `contract_term` | o que valeu em cada período (fim exclusivo); o banco impede sobreposição |
| `contract_change`, `contract_batch` | mudança programada ou pedida, e o reajuste em lote |
| `contract_benefit`, `commercial_group(_member)` | direitos concedidos e segmentos |
| `contract_document`, `contract_acceptance` | texto versionado e evidência do aceite (hash das condições) |
| `invoice`, `gateway_event` | cobrança e eventos do provedor |
| `contract_event`, `contract_notice` | história e avisos (sem repetir) |

As regras ficam em `backend/internal/contracts` (decisão 0028). Os direitos continuam lidos de `subscription`,
que a vigência projeta: versão, preço, periodicidade, limites próprios (`limits`) e restrição (`restricted`).

## Invariantes

- Sem mudança programada, renovar mantém plano, preço, limites e a proteção em curso.
- Publicar versão ou preço não altera contrato existente; retirar de venda também não.
- Só quem é responsável pela loja aceita; não existe rota de administração que aceite por ela.
- Aumento programado pela plataforma respeita proteção e benefício, na simulação e de novo na aplicação.
- Uma cobrança por vigência ou mudança (`dedupe`); um evento do provedor vale uma vez.
- Rotina atrasada não aplica nada para trás.
- Nada é apagado por downgrade, cancelamento, atraso ou exclusão de loja.

## Regras de calendário e valores

- Mês de calendário: contrato do dia 31 vence no último dia dos meses curtos e volta ao 31.
- Valores em centavos. Percentual arredonda meio centavo para cima.
- Upgrade: crédito = preço atual × dias pagos não usados ÷ dias da vigência, truncado; período em aberto ou de
  teste não gera crédito. O período novo começa no dia da confirmação.
- MRR: anual conta um doze avos.

## Downgrade: o que muda em relação à 0050

A 0050 recusava descer de plano sem antes caber nele. Essa recusa continua para a troca **imediata** feita pelo
administrador. O pedido da dona, que vale **no fim do período**, não é recusado: os limites novos passam a impedir
ampliação e, só se a opção "desativar produtos além do limite" estiver ligada, os produtos excedentes (os últimos
na ordem do catálogo) são desativados, sem apagar.
