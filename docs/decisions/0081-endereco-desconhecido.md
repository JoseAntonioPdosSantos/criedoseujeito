# 0081 — Endereço desconhecido leva à tela inicial ou ao login

Situação: implementado.

## Decisão

| O que | Como |
|---|---|
| A raiz `/` | Com sessão válida, a primeira tela de quem entrou: `/painel`, `/admin`, `/conta` ou `/fornecedor`, nesta ordem. Sem sessão, `/login` |
| Endereço sem rota | Volta para `/` |
| Loja que não existe | Continua mostrando "Loja não encontrada", com o caminho para a conta da cliente. Vale para qualquer endereço de um só trecho, que tem o formato do endereço de uma loja |
| Quem decide | O proxy. A área dona do cookie diz se a sessão ainda vale; o portal do fornecedor não tem essa pergunta e mostra a própria entrada |
| O que continua 404 | API, arquivos, assistentes (`/mcp`, `/.well-known`), envios (não são GET) e quem não pede HTML |
