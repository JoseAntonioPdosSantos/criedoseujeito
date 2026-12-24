# Multiempresa: plano e progresso

- Branch: `feature/multi-company-multi-store-franchise`, a partir de `main` em `819d31d`.
- Documentos: [rastreabilidade](rastreabilidade.md), [UX](ux.md), [testes](testes.md), [auditoria](auditoria.md),
  [evidências](../design/multiempresa/README.md).
- Decisão de arquitetura: [ADR 0043](../decisions/0043-varias-lojas-empresas-e-redes.md).

## Linha de base (`main`, antes de qualquer mudança)

`make check` com saída 0; `make e2e` com 150 aprovados e 1 pulado.

## Entregas

1. Modelo e migração 047 (só acrescenta; preenche o legado sem agrupar).
2. Contexto de loja por requisição e por aba.
3. Regras em `backend/internal/org`: lojas, limites, convites, equipe, transferência, redes, resumo, assinaturas.
4. API do painel e da administração.
5. Telas: seletor, empresas, nova loja, rede, convite, aba da central.
6. Correções em confiança e reputação para o modelo novo.
7. Testes, revisão independente e correções.

## Como publicar e voltar

`sh infra/publicar.sh <pasta>` faz o backup e aplica a migração. A versão anterior passa nos testes de API sobre o
banco migrado, então dá para voltar só o programa; lojas criadas por ela nesse intervalo ficariam sem empresa. O
backup continua sendo a volta completa.
