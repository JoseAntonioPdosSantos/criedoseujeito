# 0047 — Congelar, desativar e excluir a loja

Data: 2026-12-25. Situação: aceita.

## Estados, pedidos pela dona em "Situação da loja"

| Estado | Público | Encomendas novas | Painel |
|---|---|---|---|
| Congelada | vê, com aviso | não | normal, com faixa |
| Desativada | não vê | não | normal, com faixa |
| Exclusão aguardando | vê, com aviso | não | faixa; resolver as encomendas |
| Exclusão agendada | não vê | não | faixa; pode cancelar |

Em andamento é o pedido aguardando resposta dentro do prazo, ou confirmado, com data de hoje em diante e sem entrega
declarada. Excluir pede a senha e o nome da loja. Loja tirada do ar pela plataforma não se exclui.

## Quando a exclusão acontece

| Situação no pedido | Quando apaga | Até lá |
|---|---|---|
| Nada em andamento | depois do prazo para desistir (30 dias) | fora do ar |
| Há encomendas e a dona escolhe **esperar** | assim que a última for resolvida, sem outro prazo; no máximo em 60 dias | congelada |
| Há encomendas e a dona escolhe **excluir assim mesmo**, assumindo o risco | depois do prazo para desistir | fora do ar |

Quem escolheu esperar ainda pode passar para "excluir assim mesmo". O aceite do risco fica na auditoria
(`SHOP_DELETION_FORCED`). Os dois prazos e a permissão de excluir com encomendas são definidos no painel da plataforma
(1 a 365 dias). **A data é fixada no pedido**: mudar a configuração não antecipa nem adia pedidos já feitos.

"Resolvida" inclui a encomenda que deixa de estar em andamento sozinha: pedido sem resposta que vence, ou dia da
entrega que passa.

## O que é apagado e o que fica

Apagados: catálogo, fotos, clientes, links, encomendas, avaliações, agenda, custos, marca, conversas e conexões de
WhatsApp, importações e equipe. Ficam: a linha da loja sem nome, o endereço (reservado), cobranças, auditoria,
reclamações e registros de confiança. A conta de quem era dona continua; para abrir outra loja, faz o cadastro com o
mesmo e-mail e senha.

## Segurança

O papel da aplicação não apaga esse conteúdo nem muda a situação de uma loja. Só o worker, dentro da transação da
exclusão, assume o papel `mc_eraser` (sem login), sujeito às mesmas políticas de isolamento por loja. O papel é criado
por `infra/db/init.sh`, que precisa rodar antes da migração (`make up` e a publicação já fazem isso).

## Limites

- Cópias de segurança anteriores continuam com os dados até expirarem.
- O registro de erros do worker é o único aviso se uma exclusão falhar; ela é tentada de novo.
- Não há e-mail avisando a data.
