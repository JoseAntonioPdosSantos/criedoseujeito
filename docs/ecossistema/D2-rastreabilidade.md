# D2 — Conta universal e identidade: rastreabilidade

Base `9c1c5ff`, branch `feat/ecossistema`. "Testado" significa que um teste executado cobre o que a linha afirma.

Testes: G = `backend/internal/httpapi/account_space_test.go`; H = `backend/internal/account/handle_test.go`;
A = `backend/internal/httpapi/account_test.go` (já existia); E = `e2e/specs/meu-espaco.spec.mjs`;
C = `e2e/specs/conta.spec.mjs` (ajustado ao menu novo); R = `TestEveryRouteBelongsToItsArea` e
`TestEveryTableIsClassified`.

Arquivos: M = migrações `057` e `060`; N = `internal/account/` (`handle.go`, `space.go`, `account.go`); S =
`httpapi/usuario/space.go` e `account.go`; O = `internal/ordering/ordering.go`; T = `apps/usuario/telas/conta.*`;
U = `apps/usuario/src/main.ts` e `extras.ts`. Decisão: 0057.

| ID | Estado | Arquivos | Teste | Observação |
|---|---|---|---|---|
| CONTA-01 conta única, identidade e contexto da loja | implementado e testado | N, T | A, G, E | Conta existente estendida. O cabeçalho da vitrine continua dizendo "Conta" para todos; não alterna entre "Entrar" e "Minha conta". |
| CONTA-02 entrada, criação e recuperação | implementado e testado | sem mudança de fluxo | A, C | A conta nasce do link no telefone verificado; recuperação pelo link com código. Não há cadastro novo. |
| CONTA-03 convite a surpresas | fora de escopo | - | - | Fase D3. |
| CONTA-04 Meu Espaço | implementado e testado | T | E, C | Visão geral, pedidos, lojas, perfil, segurança, privacidade. Preferências, alergias e presentes: D3. Endereços: não feito (0057). Exportação: bloqueada (G2). |
| CONTA-05 histórico e detalhe | implementado e testado | S, O, T | G, E | Filtro por loja e situação, páginas, valores estimado/confirmado, nunca pago. Sem logo da loja, fotos do pedido, filtro por período ou busca. Não testado com mais de 100 lojas. |
| CONTA-05 pedir de novo | implementado e testado | U, T | E | Testado com um pedido montável. Não testado a partir da conta: pronta entrega, produto sem desenho, pedido além dos 20 recentes. |
| CONTA-06 retorno e continuidade | implementado e testado | U, T | E, G, C | Carrinho de outra pessoa é descartado (o teste falha sem essa proteção). "Crie para alguém": D3. |
| CONTA-07 conteúdo e desenho | implementado não validado | T | E | Testado: 320 px sem rolagem lateral e axe em todas as áreas, 1280 px nos pedidos, foco por teclado. Não testado: zoom 200%, leitor de tela, navegador do WhatsApp. Falta a aprovação visual (G7). |
| CONTA-08 métricas sem vigilância | fora de escopo | - | - | Nenhuma métrica nova foi criada. |
| CONTA-09 gates e evidência | bloqueado | - | - | G1 e G2 abertos: texto de privacidade precisa de revisão jurídica. |
| ID-01 modelo e fronteiras | implementado e testado | N, S | G, A, R | A sessão da conta, mesmo posta no cookie da gestão ou da administração, recebe 401. RLS inalterada. |
| ID-02 identificador @ | implementado e testado | M, N, S, T | H, G, E | Permanente: escolhido uma vez, sem troca nem remoção, garantido no banco; pede sessão confirmada e confirmação explícita. Retenção do resumo após exclusão: revisão jurídica. |
| ID-03 login, verificação e recuperação | implementado e testado | N, S | A, G, C | Reaproveitado. A sessão anterior do navegador é encerrada no novo login. @ não entra. |
| ID-04 sessões e link | implementado e testado | N, S, T | G, A, E | Listar e encerrar outras, sair encerra a loja. Sessão por link vê só a loja do link até o código. Sem expiração por inatividade além dos prazos que já existiam. |
| ID-05 convidado e vínculo | implementado não validado | sem mudança | A | Vínculo só por link enviado ao telefone. Não há fluxo novo para reivindicar pedido antigo de telefone diferente, nem contestação de vínculo. |
| ID-06 histórico autorizado | implementado e testado | S, O, N | G | Outra pessoa, outra loja, inexistente, link revogado, loja suspensa, dados apagados. |
| ID-07 migração e apagados | implementado e testado | M | G, testes de banco | Migração só acrescenta, sem preenchimento retroativo. Não ensaiada em cópia de dados reais (não há produção). |
| ID-08 direitos e segurança operacional | implementado não validado | S, T, `privacidade.html` | G | Testado: autorização, outra origem, limite. Nenhum registro novo de log com dado pessoal. Sem exportação, contestação de vínculo, auditoria de acesso ou alertas. |

## Pendências com o proprietário

- Decidido e implementado: sessão por link só vê outras lojas depois do código; o @ é permanente. Confirmar se o código
  da entrada pela vitrine também deve valer (hoje não vale).
- Revisão jurídica da Política de Privacidade, incluindo o resumo do @ mantido, sem prazo, depois da exclusão da conta.
- G7: aprovar o visual de Meu Espaço.

## Execução

- `make web`: gerou as telas e a verificação de tipos passou.
- `make check`: passou (gofmt, vet, testes Go com detector de corrida).
- `sh e2e/run.sh` (suíte completa, última rodada): 222 passaram, 3 falharam, 1 pulado.
  - `signup.spec` (apresentação esvaziada): falha em todas as rodadas. Vem da fase D1 (`apps/loja/vitrine.js`, os modelos
    mostram o nome da loja como título quando não há descrição, e o teste espera o título escondido). Não foi alterado.
  - `editor.spec` (tempo esgotado) e `estudio.spec` (vista 3D): falharam com a máquina carregada e passaram na repetição.
- Em rodadas anteriores, `templates.spec` e `voltar-da-previa.spec` falhavam porque a suíte passava de 60 links abertos
  por IP em 15 minutos. O limite ganhou `MC_LINK_IP_LIMIT`, só para os testes; o padrão continua 60.
  `fluxos-atendimento.spec` falhou uma vez e passou na repetição (já registrado na D1).

### Depois das decisões sobre o link e o @

- `make check`: passou.
- `sh e2e/run.sh` (suíte completa): 225 passaram, 2 falharam, 1 pulado. `fluxos-atendimento.spec:24` passou rodando
  sozinho; `signup.spec:321` falha também sozinho e já falhava no commit `1eae814`.
