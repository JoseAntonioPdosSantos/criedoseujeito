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
declarada. A exclusão acontece **30 dias depois do pedido ou quando não houver mais nada em andamento, o que vier por
último**. Excluir pede a senha e o nome da loja. Loja tirada do ar pela plataforma não se exclui.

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
