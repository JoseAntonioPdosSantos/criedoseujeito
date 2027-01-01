# 0069 — Proteção alimentar na cozinha e mudança de orientação

Situação: implementado e desligado (`MC_FEATURE_PROTECT=on`, depende de `MC_FEATURE_HEALTH=on`). **Não liberado para
pessoas reais**: gates G1 (jurídico), G3 (tratamento de dado de saúde) e G4 (especialista e treinamento) sem execução.

## Conflito com a 0058, para o dono decidir

A 0058 diz que a loja não recebe nada sobre a alergia. O kit pede o mínimo necessário na produção. Escolha feita:
nada muda sem a função ligada **e** um consentimento novo da própria pessoa (`HEALTH_KITCHEN`, separado). Quem
presenteia continua sem ver nada. Ligar a função em produção é a decisão de trocar a regra da 0058.

## Regras

- No envio do pedido, feito para si ou de presente, grava-se cifrado só o necessário (códigos e "há outra restrição").
- Vê: dono e produção, em `/painel/cozinha` (sem script, sem cache, acesso registrado). Lista de pedidos, atendimento,
  MCP, métricas e e-mail recebem apenas "aguarda revisão".
- Confirmar e entregar exigem revisão CAN com ingredientes, preparo e contato cruzado marcados. A revisão vale para o
  estado visto: consentimento, declaração, cardápio, fichas e orientação aplicada. Mudou, vale nada.
- Autorização retirada antes da confirmação: nada é mostrado e o pedido não libera. Depois: o cuidado fica até a entrega.
- Recusa e cancelamento de pedido protegido não levam recado escrito pela loja.
- Apagado 30 dias depois do dia do pedido, ou com os dados pessoais, ou com a conta. Prazo legal não definido.
- O assistente (MCP) não confirma pedido protegido. Não há ferramenta de leitura ou liberação.
- Nenhuma saída diz que algo é seguro ou livre de alergênico.

## Mudança de orientação

Autor propõe, o impacto é contado nos cardápios publicados, revisor técnico que não é quem propôs aprova, publicador
aplica e pode desfazer. Aplicada, só pede revisão às lojas e invalida revisões da cozinha; não altera declarações.
O monitor diário (America/Sao_Paulo) lê apenas arquivos de `MC_GUIDE_MONITOR_FIXTURES`: não há leitor de rede (G5).

## Contratos para o que vier (proteção na cozinha e Radar Anvisa)

- `regmonitor.Source`: um leitor novo entra por aqui; só cria itens para a curadoria, nunca publica.
- `guide.Change` / `guide.Actor.Propose|SetImpact|Move` e `guide.ActiveNotices`: ciclo único de aprovação.
- `protect.Taxonomy`, `protect.Presence`, `protect.Service.Attach|Gate|Status|Review` e `protect.Protected`.

## Não feito

- Presença por ingrediente e equipamento além de `contains`/`mayContain` do cardápio; contato cruzado é conferido pela
  pessoa, não modelado.
- Liberação humana de dúvida fora da revisão (gate de domínio); ficha impressa (impressão esconde o alerta).
- Especialista não revisou a lista de alergênicos.
