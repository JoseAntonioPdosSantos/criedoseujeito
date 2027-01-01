# D3 — Presentes, gostos e alergias: rastreabilidade

Base `1eae814`, branch `feat/ecossistema`. Decisão: 0058. Tudo atrás de `MC_FEATURE_GIFTS` e `MC_FEATURE_HEALTH`,
desligadas. **Os gates G1, G3 e G4 não aconteceram: nada daqui pode ser ligado para pessoas reais**, e "testado" significa
só que um teste executado cobre o que a linha afirma, não que haja conformidade legal ou segurança alimentar.

Testes: F = `backend/internal/gift/filter_test.go`; G = `backend/internal/httpapi/gift_test.go`;
E = `e2e/specs/presentes.spec.mjs`; R = `TestEveryRouteBelongsToItsArea` e `TestEveryTableIsClassified`.

Arquivos: M = `backend/internal/db/migrations/058_gifts.sql`; N = `backend/internal/gift/`;
S = `httpapi/usuario/gift.go`, `catalog.go`, `orders.go`, `ready.go`; O = `internal/ordering/ordering.go`;
P = `httpapi/painel/orders.go` e `apps/painel/pedidos.js`; T = `apps/usuario/telas/presentes.js` e `conta.*`;
U = `apps/usuario/src/gift.ts` e `main.ts`.

| ID | Estado | Arquivos | Teste | Observação |
|---|---|---|---|---|
| GIFT-01 perfil privado, gostos e alergias | implementado e testado | M, N, S, T | G, E | Gostos e alergias da lista do catálogo; "outra" reprova tudo; "não informou" distinto de "nenhuma". Restrição e intolerância separadas de alergia: bloqueado (G4). Gostos são uma lista fixa de sabores, não os atributos de cada catálogo. |
| GIFT-02 convite opcional e consentimentos | implementado não validado | T, N | G, E | Cartão com "Configurar surpresas" e "Agora não", nada marcado, um consentimento por finalidade, prova versionada, revogação. Fica na Visão geral da conta, não numa etapa de cadastro. Texto é rascunho (G1); visual sem aprovação (G7). |
| GIFT-03 autorizações de presente | implementado e testado | M, N, S, T | G, E | Só convite privado, de uso único, criado por quem vai receber; vale até cancelar, assim como a permissão (decisão do proprietário, migração 061; risco em 0058). Acesso por @: bloqueado (G3), não existe. Sem "bloquear pessoa". |
| GIFT-04 presente sem divulgação | implementado não validado | N, S, U, P | G, E | Respostas neutras, sem lista, motivo ou contagem; loja só sabe que é presente. A inferência por comparação de cardápios continua possível e não foi medida (sem testes diferenciais de tempo, preço ou várias lojas). |
| GIFT-05 evidência de ingredientes | bloqueado | N | F | Usa só `contains`, `mayContain` e `allergensReviewed`. Sem fonte, fornecedor, lote, validade, responsável ou contato cruzado da cozinha (G4). |
| GIFT-06 motor conservador | implementado e testado | N | F, G | Fail-closed sobre o que o catálogo declara. Sem equivalência leite/lactose. A composição não descrita pelas opções não é avaliada. |
| GIFT-07 mesmo motor em tudo | implementado e testado | S, O, U | G, E | Cardápio, montador, preço, datas, envio e aceite. Pronta entrega é retirada. A página da loja (`/{slug}`) não é filtrada e não tem a escolha, que começa no montador. Carrinho descartado ao trocar de pessoa. Concorrência entre revogação e envio tratada por trava, sem teste concorrente. Modelos prontos e produtos sem desenho não testados um a um. |
| GIFT-08 confirmação pela loja | implementado não validado | M, N, P | G, E | Presente só é confirmado com a conferência marcada e reavaliado no aceite. A marca não exige evidência. Procedimento para mudança após a confirmação: bloqueado. Comprador e loja não têm canal novo. |
| GIFT-09 privacidade e governança | implementado não validado | M, N, S | G, R | Cifrado, fora de endereço e registros, exclusão e retenção, chave de desligamento. Testado: exclusão de conta, retenção do pedido, chave. Sem exportação (G2), auditoria de acesso, RIPD, nem ensaio de restauração de backup. Exclusão de loja inclui `order_gift`, sem teste próprio. |
| GIFT-10 experiência | implementado não validado | T, U | E | Testado o fluxo inteiro, 320 px sem rolagem lateral e axe nas telas novas, sem as chaves nada aparece. Não testado: leitor de tela, zoom 200%, navegador do WhatsApp, 3D em modo presente, desktop. Falta G7. Sem "criar para alguém" na vitrine. |
| Lembretes, listas, presentes coletivos | fora de escopo | - | - | Citados no kit como futuro. |

## Pendências com o proprietário

- G1, G3, G4 (0058). Aprovar o limite de 5 convites abertos e o aviso de que o nome de quem convida aparece para quem
  aceita, e vice-versa.
- Decidido: convite e permissão sem prazo, até cancelar (migração 061; teste em `db/gift_migration_test.go` e
  `httpapi/gift_test.go`). Um convite não usado pode ser aceito muito depois por quem tiver o link.
- Decidir como o titular retira dados de saúde com a função desligada.
- Decidir o procedimento para pedido confirmado afetado depois.

## Execução

- `make web`: telas geradas e verificação de tipos sem erro.
- `make check`: passou (gofmt, vet, testes Go com detector de corrida).
- `sh e2e/run.sh` (suíte completa): 225 passaram, 2 falharam, 1 pulado.
  - `estudio.spec:39`: passou rodando sozinho.
  - `signup.spec:321` (resumo dos termos, altura 70 em vez de 0): falha também sozinho, e falha igual no commit base
    `1eae814`, sem a D3. Não foi alterado.
- `sh e2e/run.sh presentes`: 2 passaram.
