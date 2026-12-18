# 0032 — Central de pendências contextual

Status: aceita · Branch: `feature/central-de-pendencias`

## Problema

Ao preparar um produto, todas as pendências apareciam num grande bloco vermelho: dezenas de linhas
repetindo o nome do produto e o caminho, sem prioridade nem ação, e o front descobria o tipo de cada
uma lendo a frase (regex). Em celular o bloco ocupava a tela inteira.

## Decisão

1. **Contrato estruturado no servidor** (`internal/product/issue.go`, `readiness.go`). Cada pendência
   tem `id` estável, `code` (`price.missing`, `allergen.unreviewed`, `price.table_incomplete`,
   `price.source_missing`, `attribute.no_options`, `rule.*`, `config.invalid`, `catalog.invalid`,
   `price.all_zero`, `photo.missing`), `severity` (`BLOCKING`, `WARNING`, `SUGGESTION`; `RESOLVED` é
   a verificação que deixou de falhar e só existe na tela), `category`, `resolution`
   (`price`, `allergen`, `rule`, `navigate`), `productId`, `attrId`, `optionId`, `ruleIndex`,
   `message` curta (sem repetir o produto) e `bulkEligible`. O que bloqueia é exatamente o que a
   publicação já recusava: o `Check` existente emite as pendências; nenhuma regra de negócio mudou.
2. **Progresso real.** `readiness` por produto (ligado ou não) traz `total` (verificações obrigatórias
   que se aplicam: fonte de preço, preço por opção ativa, revisão por alimento, etapas obrigatórias,
   regras), `passed` e `state` (`configuring`, `attention`, `ready`; `published` quando o produto está
   ligado, pronto e igual ao catálogo publicado).
3. **Compatibilidade.** `problems: string[]` continua saindo igual (derivado das mesmas pendências).
   `issues` e `readiness` são campos novos de `GET/PUT /shop/catalog`; ninguém precisa migrar.
4. **Severidades com regra de domínio.** `WARNING`: produto ligado com todos os valores em R$ 0,00
   (o cliente veria estimativa zerada). `SUGGESTION`: produto sem foto (o servidor consulta
   `product_image`). Nada comercial vira bloqueio, e só `BLOCKING` impede publicar, no servidor.
5. **Alergênicos com trilha.** A opção ganha `allergensReviewedAt/By`, escritos só pelo servidor ao
   salvar (`catalog.StampReviews`): a revisão nova recebe a hora e a pessoa; a que já existia mantém
   a original; a desfeita perde o carimbo. O navegador não consegue forjar. Campo vazio nunca vale
   como "sem alergênicos"; a revisão em lote só junta itens de mesma composição declarada, exige
   confirmação explícita e **marca a revisão sem alterar o que cada item contém**.
6. **Resolução pelo caminho que já existia.** Toda correção muda o rascunho e sai por `PUT
   /shop/catalog` com `revision` (concorrência: 409; auditoria `CATALOG_SAVED`; isolamento por
   tenant). A pendência só some depois que a resposta do servidor a omite; se falhar, a mudança local
   é desfeita e nada fica pela metade. Respostas antigas não sobrescrevem as novas.
7. **Interface** (JS puro, sem dependência nova; nada de bolo/confeitaria): `ReadinessIndicator` +
   `ReadinessProgress` (barra compacta, altura fixa), `PendingIssuesDrawer` (painel lateral no desktop;
   folha inferior expansível no celular), `IssueGroup`/`IssueGroupSummary` (divulgação progressiva:
   grupos e contadores → etapas → pendências), `ContextualIssueIndicator` (marcas discretas na etapa e
   na opção), `IssueResolutionRenderer` com registro de resolvedores por `resolution`
   (`PriceResolutionEditor`, `AllergenResolutionEditor`, `RuleResolutionEditor`, navegar),
   `BulkResolutionEditor` (preço: incluído no preço base, valor adicional, por unidade, por peso;
   alergênicos por composição) e `IssueNavigator` (abre a etapa, rola, destaca, foca e dá o caminho
   de volta). Arquivos: `assets/prontidao.js`, `assets/prontidao.css`.
8. **Publicação.** O botão do catálogo nunca fica morto: com pendência impeditiva leva à lista por
   produto com "Resolver" (abre a central daquele produto); sem pendência, publica como sempre e o
   servidor revalida. Resolver a última pendência não publica sozinho.

## Acessibilidade e movimento

Painel com `role=dialog`, foco levado ao título e devolvido ao abrir/fechar, Esc fecha de qualquer
ponto, foco preservado a cada redesenho, tab preso na folha do celular, contadores anunciados em
região `status`, severidade por texto e forma (não só cor), alvos de 44 px. `prefers-reduced-motion`
desliga a entrada do painel, a barra e os realces.

## Limites conhecidos

- `rule.*` só aparece se uma regra apontar para algo removido; o rascunho já recusa regras quebradas
  ao salvar, então hoje o `RuleResolutionEditor` é uma rede de proteção (coberto pelo navegador, não
  por e2e).
- A central é por produto; a página do catálogo mostra o resumo por produto e leva até ela.
- `WARNING`/`SUGGESTION` começam com duas regras (valores zerados, foto). Novas regras entram no
  servidor com um código novo e, se precisarem de editor próprio, um resolvedor no registro.

## Testes

Go: `catalog/readiness_test.go` (contrato, progresso, estados, carimbo), `httpapi/readiness_test.go`
(visão do catálogo e carimbo pelo servidor). E2E: `central-pendencias.spec.mjs` (indicador compacto,
divulgação progressiva, revisão com carimbo, lotes com confirmação, navegador, publicação explícita,
celular). Capturas antes/depois em `docs/product/pendencias/`.

## Atualização: "Preparando para publicar" (camada visual)

A interface da central foi refeita a partir do protótipo `prototipo-pendencias.html`, sem mudar o contrato do servidor (`issues`/`readiness`) nem as regras de validação.

- **Conta e agrupamento** ficam em `assets/pendencias.js` (puro, testado em `web/src/pendencias.test.ts`): tipo da pendência por código/categoria (nunca pelo texto), grupos (Precificação primeiro, depois as etapas na ordem do cliente), contadores dos filtros e progresso contra as pendências iniciais da sessão.
- **Cartão de status, lista por grupo e painel lateral** em `assets/prontidao.js`/`.css`. O painel tem sobreposição, `role=dialog`, Esc/×/clique fora, foco devolvido, origem do preço, preços em lote, alergênicos reais por opção (nunca "conferido" às cegas) e "Salvar alterações" pelo mesmo caminho do rascunho.
- **Abas** no editor (`Produto`, `Etapas e opções`, `Preços`, `Regras`), com `?aba=` na URL e `role=tablist` com setas. Cada campo antigo está em uma aba: Produto = nome, descrição, desenho 3D, foto, categoria, destaque, à venda; Etapas = lista por grupo, grupos de etapas, etapas e "O que o cliente vê"; Preços = valor combinado, preço base e por quilo, quantidades, andares, prazo, pontos, lote, montagem/peso/pesagem; Regras = regras por andares e regras entre opções.
- Removidos: a caixa vermelha e o bloco "Resolver em lote" do produto (o atalho dos alergênicos fica no painel).
- "Voltar a um valor só" em uma tabela de preços agora deixa R$ 0,00, não vazio (preço sempre começa em zero).
