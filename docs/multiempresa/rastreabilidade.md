# Rastreabilidade A01–A40

Data: 2026-12-24. "PASS" com ressalva escrita quer dizer que a ressalva é o que não tem prova automática.

Testes Go novos: `backend/internal/httpapi/org_test.go`; navegador: `e2e/specs/empresas.spec.mjs`.

| ID | Situação | O que foi conferido | Prova |
|---|---|---|---|
| A01 | PASS | Linha de base, SHA `819d31d`, ADR 0043, uma branch | testes.md, plano-e-progresso.md |
| A02 | PASS | Regressão: cadastro, login, redefinição, CLI e admin sem mudança de fluxo | suítes Go e de navegador existentes |
| A03 | PASS | Uma loja entra como antes; o contexto aparece no botão da loja | `TestOnePersonSeveralShops`; suíte existente |
| A04 | PASS | Segunda loja e segunda empresa na mesma conta | `TestOnePersonSeveralShops`, `TestLimitsCompaniesAndRace` |
| A05 | PASS | Uma transação; repetição e endereço em uso não deixam órfãos | `TestAFailedShopLeavesNothing`, repetição em `TestOnePerson…` |
| A06 | PASS | CNPJ alfanumérico; reuso só do próprio; quem digita o CNPJ alheio não ganha acesso | `org.TestNewShopCheck`, `TestLimitsCompaniesAndRace` |
| A07 | PASS | Filial entra na empresa pela raiz; outra raiz é recusada | `TestLimitsCompaniesAndRace` |
| A08 | PASS | Retoma a última loja; revogada, entra em outra válida | `TestEachShopHasItsTheme…`, `TestOnePerson…` |
| A09 | PASS | Duas ativações, mesma página, erro mantém a loja | navegador: trocar de loja |
| A10 | PASS | Duas abas, recarregar, voltar e avançar | navegador: duas abas; trocar de loja |
| A11 | PASS | Trocar é carregar outra página; respostas atrasadas não cruzam. Cancelamento no meio não tem teste próprio | navegador: duas abas |
| A12 | PASS | Revogação na hora; convite vencido, usado e revogado; sessão e CSRF existentes | `TestTeamsInvitationsAndTransfer`; suíte existente |
| A13 | PASS | Todas as rotas da loja recusam outra loja e falta de sessão. Não há SSE nem WebSocket no painel | `TestEveryShopRouteChecksTheShopAndTheRole`, testes de RLS |
| A14 | PASS | Dados operacionais seguem por `tenant`; nada neles mudou | `internal/db` (RLS), suítes existentes, `TestOnePerson…` |
| A15 | PASS | Convite só dá atendimento ou produção; gestor de empresa não opera | `TestTeamsInvitationsAndTransfer`, teste de rotas |
| A16 | PASS | Senha dos dois lados, último responsável protegido, bloqueada não transfere | `TestTeamsInvitationsAndTransfer`, `TestTransferAndRevocation…` |
| A17 | PASS | 1/2/5 e liberação individual; acima do limite mantém o que tem; mesmo CPF soma | `TestLimitByProofAndClosedShops`, `TestLimitsCompaniesAndRace` |
| A18 | PASS | Corrida pela última vaga, repetição, encerrar não libera vaga, atendente não conta | os mesmos |
| A19 | PASS | Páginas globais institucionais; tema por loja conferido. A troca de logo/favicon entre lojas não tem teste visual | `TestEachShopHasItsTheme…`; capturas |
| A20 | PASS | Minhas empresas com abas, busca e resumo; "Minha empresa" preservada | navegador: minhas empresas, nomes longos |
| A21 | PASS | Endereço sugerido e editável, revisão, voltar, cancelar, erro e sucesso; loja nasce privada | navegador: loja nova |
| A22 | PASS | Franqueados com operadores distintos sem acesso cruzado | `TestFranchiseNetworksGiveNoAccess` |
| A23 | PASS | Unidade própria e franqueado na mesma rede; várias empresas por pessoa | o mesmo, `TestLimitsCompaniesAndRace` |
| A24 | PASS | Pedido, validação, convite, aceite e saída. Vencimento e revogação usam o mesmo código dos convites de equipe | o mesmo; navegador: rede |
| A25 | PASS | A rede vê só identificação; desvincular mantém a loja | `TestFranchiseNetworksGiveNoAccess` |
| A26 | PASS | Nenhuma regra de confiança ou reputação lê tabelas de rede | revisão de código (`internal/safety`, `internal/reputation`) |
| A27 | PASS | Fluxo comum não pede franquia; "Rede de franquias" é um link secundário para quem responde por empresa | capturas |
| A28 | PASS | Assinatura por loja, desconto versionado em centavos, nada cobrado | `org.TestDiscount`, `TestLimitsCompaniesAndRace` |
| A29 | PASS | Publicação e bloqueio como antes | suítes de publicação existentes |
| A30 | PASS | Várias lojas próprias não são conflito; bloqueio acompanha o responsável. Conta distinta com o mesmo CPF e atendente: regra conferida no código, sem teste novo | `TestOwnShopsAreNotAConflict`, `internal/safety/collect.go` |
| A31 | PASS | Evento na mesma transação, cenários novos no simulador | `trust.TestScenarios`, `org/shops.go` |
| A32 | PASS | Reputação continua por loja | suítes de reputação existentes |
| A33 | PASS | Leitura mascarada, decisão só de ADMIN, motivo e auditoria | `TestLimitsCompaniesAndRace`; navegador |
| A34 | PASS | Banco antigo com nomes e CNPJ repetidos: nada é juntado, sessão preservada. Sem pedidos e fotos na base de teste | `db.TestExistingShopsEachGetTheirCompany` |
| A35 | PASS | Migração aditiva e repetível; versão anterior passa nos testes sobre o banco novo (lojas que ela criasse ficariam sem empresa) | testes.md |
| A36 | PASS | 320 a 1920 px, teclado, foco, nomes longos, axe em 390 e 1440. Zoom e leitor de tela não testados à mão | navegador; capturas |
| A37 | PASS | Loja pública, vitrine e conta do cliente sem regressão | suíte de navegador completa |
| A38 | PASS | `make check`, `make web`, navegador. CI: ver o PR | testes.md |
| A39 | PASS | Revisão independente, 13 achados corrigidos, testes repetidos | auditoria.md |
| A40 | PASS | Um PR, sem commit direto na `main` e sem merge | histórico da branch |
