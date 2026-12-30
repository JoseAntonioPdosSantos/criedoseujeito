# 0050 — Planos com limites e recursos

Data: 2026-12-30. Situação: aceita, em implementação por etapas. Completa a 0027.

## Decisão

Uma versão de plano registra, além de preço, produtos e fotos: categorias, pedidos por mês, usuários
administrativos, conexões de WhatsApp e os recursos (identidade visual, relatórios, suporte, CMV, fichas técnicas,
insumos, permissões, exportação e automações). Versão que não diz um deles não o restringe: ninguém perde nada.

- Pedidos acima do limite do mês são aceitos; a dona é avisada para mudar de plano.
- Ao descer de plano, nada é apagado nem desligado: só não se cria nem religa acima do limite.
- "Ilimitados*" é um teto alto contra abuso: 1.000 produtos, 100 categorias e 5.000 pedidos por mês.
- Assinatura de valor zero está sempre em dia: não vence nem fica inadimplente.

## Etapas

1. Cadastro dos planos e escolha do plano das lojas novas (feita). Só produtos e fotos são aplicados, como antes.
2. Aplicar limites e recursos e mostrar "Meu plano" à dona (feita): produtos **ativos** (só os modelos de produto
   criados ou copiados da biblioteca), fotos, usuários (contando quem é responsável; convite e aceite são recusados),
   conexões de WhatsApp, aviso de pedidos acima do mês e CMV, fichas e insumos (a API recusa; os dados ficam).
   Falta definir o que são "categorias" e "identidade visual básica".
3. Construir o que ainda não existe: relatórios por nível, exportação, permissões ajustáveis, automações, suporte.
