# 0050 — Planos com limites e recursos

Data: 2026-12-30. Situação: aceita, em implementação por etapas. Completa a 0027.

## Decisão

Uma versão de plano registra, além de preço, produtos e fotos: categorias, pedidos por mês, usuários
administrativos, conexões de WhatsApp e os recursos (identidade visual, relatórios, suporte, CMV, fichas técnicas,
insumos, permissões, exportação e automações). Versão que não diz um deles não o restringe: ninguém perde nada.

- Pedidos acima do limite do mês são aceitos; a dona é avisada para mudar de plano.
- Só se desce de plano depois de caber nele (substitui "manter tudo"): a troca é recusada com a lista do que
  reduzir (produtos ativos, fotos, usuários, conexões de WhatsApp) ou desativar (fichas técnicas e insumos, se o
  plano novo não os inclui). Nada é apagado pelo sistema. Os pedidos do mês e o histórico de fechamentos de CMV não
  impedem a troca. Só conta o que o plano novo aperta.
- "Ilimitados*" é um teto alto contra abuso: 1.000 produtos, 100 categorias e 5.000 pedidos por mês.
- A plataforma nunca fica sem plano aberto: o plano das lojas novas não pode ser fechado, ter data de fim nem começar
  no futuro. Fechar outro plano só impede lojas novas; quem está nele continua com preço, limites e recursos.
- Assinatura de valor zero está sempre em dia: não vence nem fica inadimplente.

A recusa de downgrade vale para a troca imediata; o pedido da dona para o fim do período segue a 0051.

## Etapas

1. Cadastro dos planos e escolha do plano das lojas novas (feita). Só produtos e fotos são aplicados, como antes.
2. Aplicar limites e recursos e mostrar "Meu plano" à dona (feita): produtos **ativos** (só os modelos de produto
   criados ou copiados da biblioteca), fotos, usuários (contando quem é responsável; convite e aceite são recusados),
   conexões de WhatsApp, aviso de pedidos acima do mês e CMV, fichas e insumos (a API recusa; os dados ficam).
   Falta definir o que são "categorias" e "identidade visual básica".
3. Construir o que ainda não existe: relatórios por nível, exportação, permissões ajustáveis, automações, suporte.
