# Painel administrativo — paridade de funções no redesenho

Data: 2026-12-30. Mudou a organização e o visual; rotas de API, permissões, validações e regras não mudaram
(nenhum arquivo de `backend/internal` fora dos ativos gerados, nenhuma migração).

Cada área antes era um bloco de uma página longa (`/admin`) ou uma aba (`/admin/confianca`). Agora cada uma tem
endereço próprio depois do `#`, e os endereços antigos continuam abrindo.

| Área (endereço) | Funções preservadas | API | Verificação automática |
|---|---|---|---|
| Visão geral `#visao` | totais, ativas, suspensas, novas 7/30 dias, cobrança, receita prevista, pedidos e vendas 30 dias, gráfico, atalhos | `GET /admin/summary`, `/shops` | admin-painel, signup |
| Empresas `#empresas` | cadastrar (senha uma vez), buscar, filtrar situação e cobrança, mostrar mais, suspender (duas confirmações), reativar | `/admin/shops`, `/shops/{id}/status` | signup, importacao-admin |
| Cobrança e vendas `#cobranca` (e detalhe na empresa) | assinatura, versão do plano, carência, pagamento, histórico, gráfico da empresa, chave de importação (emitir, ver uma vez, revogar) | `/shops/{id}`, `/subscription`, `/payments`, `/import-key` | signup, importacao-admin |
| Central `confianca#overview` | números por situação, faixa, tipo, acompanhamento, casos por semana, perfil e modo | `/admin/trust/dashboard` | confianca |
| Casos `#cases` | filtros, histórico, mudar situação, anotação, prioridade, responsável, abrir a loja | `/trust/cases` | confianca |
| Lojas e risco `#shops` | busca, filtros, ordem, detalhe, decisão de publicação, encerrar acessos, reavaliar, denúncias, avaliações, linha do tempo | `/trust/shops…` | confianca |
| Pessoas e empresas `#people` | busca mascarada, mapa da pessoa, limite, pedidos, redes, limites por nível, descontos | `/trust/people…`, `/organization…` | empresas |
| Simulador `#simulator` | cenários, todos os campos (agora em três grupos), voltar, limpar, resultado e requisitos | `/trust/simulate`, `/policy` | confianca |
| Regras `#policy` | versões, ajustes de CNAE | `/trust/policy`, `/cnae` | confianca |
| Auditoria `#audit` | lista somente leitura | `/trust/audit` | confianca |
| Planos `#planos` | listar, criar, editar como versão nova, fechar e reabrir | `/admin/plans…` | admin-painel (abre); regras nos testes do servidor |
| Temas `#temas` | busca, situação, rascunho, publicar, duplicar, arquivar, restaurar, contraste, versões | `/admin/theme-templates…` | temas-identidade |
| Biblioteca `#biblioteca` | segmentos, modelos, editor completo em seis partes, JSON, versões | `/admin/templates…`, `/segments` | segmentos, signup, admin-painel |
| Fuso `#configuracoes` | preferência de fuso | `/admin/me/timezone` | fuso |
| Exclusão `#exclusao` | prazos e permissão | `/admin/shop-deletion-policy` | situacao-da-loja |

## O que mudou no editor compartilhado

`packages/comum/tipoeditor.js` marca cada bloco com `data-part`, apenas no modo sem abas (o do `/admin`). O editor do
painel das lojas usa o modo com abas e não muda.

## Diferenças em relação ao protótipo

- Planos, temas, lojas e pessoas continuam como listas com edição no próprio lugar, sem tabelas e janelas modais: o
  comportamento existente foi mantido.
- A Visão geral não repete os casos abertos nem a lista de empresas recentes; há atalhos para as duas áreas.
- Os dados de demonstração do protótipo (pontuações, fatores, faixas) não foram usados.

## Observado e não alterado

O filtro de tipo em Casos não oferece "Conta invadida" nem "Contestação da loja", como antes do redesenho.

## Telas conferidas

Todas as áreas foram abertas em 320, 360, 390, 768, 1024, 1280, 1440 e 1920 px sem rolagem lateral, e passaram na
checagem automática de acessibilidade (falhas sérias e críticas) em 390 e 1440 px.
