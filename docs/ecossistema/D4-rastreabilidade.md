# D4 — Guia da Loja e curadoria: rastreabilidade

Base `a744cdb`, branch `feat/ecossistema`. Decisão: 0059. Tudo atrás de `MC_FEATURE_GUIDE`, desligada. **O gate G5 não
aconteceu: não há revisores designados e não há conteúdo publicado.** "Testado" significa só que um teste executado
cobre o que a linha afirma; todo conteúdo dos testes é sintético e marcado `[TESTE]`.

Testes: U = `backend/internal/guide/content_test.go`; H = `backend/internal/httpapi/guide_test.go`;
E = `e2e/specs/guia.spec.mjs`; M = `backend/internal/db/guide_migration_test.go`;
R = `TestEveryRouteBelongsToItsArea`, `TestEveryTableIsClassified` e `TestEveryShopRouteChecksTheShopAndTheRole`.

Arquivos: D = `backend/internal/guide/`; S = `db/migrations/059_guide.sql`; P = `httpapi/painel/guide.go` e
`apps/painel/guia*`; A = `httpapi/admin/guide.go` e `apps/admin/guia*`; N = `apps/painel/nav.js` e
`apps/admin/shell.js`.

## Guia da Loja

| ID | Estado | Arquivos | Teste | Observação |
|---|---|---|---|---|
| REG-01 acesso, temas, busca | implementado e testado | P, N | H, E | Menu só com a chave; nada nas páginas públicas. Filtro por órgão não tem teste próprio. |
| REG-02 orientação na tarefa | implementado não validado | P | H, E | Testado o catálogo e a abertura da revisão. Cartões no editor de produto e nos custos não têm teste de tela. Não há editor de fornecedor. |
| REG-03 aplicabilidade | implementado e testado | D, P | U, H | País fixo. Três respostas. |
| REG-04 categorias rotuladas | implementado e testado | D, P | U, E | Classificação depende de revisores (G5). |
| REG-05 campos e fontes | implementado não validado | D, P | H, E | Campos obrigatórios e link da fonte testados. Não há conteúdo real. |
| REG-06 trilhas e progresso | implementado não validado | P | H, E | Temas, tempo estimado, exemplo e perguntas de apoio. Sem microanimação. Tempo estimado não medido com pessoas. |
| REG-07 não bloquear, adiar | implementado e testado | P | H, E | Sem tela para "reabrir" o que foi dispensado além do próprio tópico. |
| REG-08 eventos de contexto | implementado não validado | P | H | Só alergênicos pendentes e versão nova. Fornecedor, receita e processo: bloqueado (o domínio não sinaliza). |
| REG-09 leitura não é revisão | implementado e testado | P | H, E | |
| REG-10 isolamento e funções | implementado e testado | P, S | H, R, E | |
| REG-11 responsivo e acessível | implementado não validado | P | E | 320 e 1280 px sem rolagem lateral, axe sem violação grave. Sem leitor de tela, zoom, redução de movimento ou rede lenta. |
| REG-12 só o publicado e vigente | implementado e testado | D, P | H, E | |
| REG-13 retorno e métricas | implementado não validado | D, P, A | H | Revisões concluídas a partir do cartão não são medidas. |
| REG-14 fora de alimentação | implementado e testado | D, P | U, H | Estado neutro sem apontar fonte institucional: não há fonte validada. |
| REG-15 sem selo nem compatibilidade | implementado e testado | D, P | H | O Guia não toca no catálogo nem nos filtros. |
| REG-16 avisar mudanças | implementado e testado | P | H | Só dentro do sistema. Sem outros canais. |
| REG-T01 perfis e jurisdições | implementado e testado | | U, H | |
| REG-T02 artigo validado, cache | implementado e testado | | H, E | Data futura de vigência é sinalizada na tela, sem teste. |
| REG-T03 pendência e ficha real | implementado não validado | | H, E | Mudança de fornecedor ou receita não dispara nada. |
| REG-T04 ignorar e adiar | implementado e testado | | H, E | |
| REG-T05 loja A e loja B | implementado e testado | | H, R | |
| REG-T06 acessibilidade completa | implementado não validado | | E | Ver REG-11. |
| REG-T07 ler não muda o domínio | implementado e testado | | H, E | |
| REG-T08 casos excepcionais | implementado não validado | | U | Indeterminado testado; o texto da ressalva depende de revisor. |
| REG-T09 versão nova e retirada | implementado e testado | | H, E | |
| REG-T10 usabilidade com lojista | bloqueado | - | - | Precisa de lojista e de conteúdo aprovado. |

## Curadoria

| ID | Estado | Arquivos | Teste | Observação |
|---|---|---|---|---|
| GOV-01 catálogo de fontes | implementado não validado | D, S, A | U, H, E | Órgão, documento, endereço, esfera, natureza, datas, edição, verificação, vigência e evidência digitada. Não guarda cópia do documento. |
| GOV-02 metadados de aplicabilidade | implementado não validado | D | U | UF, município, atividade, embalagem, data de vigência. Exceções e condicionantes só em texto. |
| GOV-03 classificação por afirmação | implementado e testado | D, A | U, H | |
| GOV-04 revisão humana separada | implementado e testado | D, A | H, E | A competência da pessoa não é verificável pelo sistema. |
| GOV-05 versões imutáveis | implementado e testado | S, D | H | Não há diff automático: há a nota do que mudou. |
| GOV-06 estados e guardas | implementado e testado | D, S | H | Expirada e suspensa são derivadas, não gravadas. |
| GOV-07 monitorar fontes | bloqueado | D | H | Só a suspensão quando alguém marca a fonte. Sem cadência, contatos, aviso ou detecção de link quebrado: depende de responsáveis (G5). |
| GOV-08 retirada e rollback | implementado e testado | D, A | H, E | |
| GOV-09 limites de IA | fora de escopo | - | - | Nenhuma IA no produto. |
| GOV-10 URL e conteúdo não confiável | implementado e testado | D | U, H, E | O servidor não busca endereços, logo não há redirecionamento a tratar. Identificadores pessoais dentro de um texto editorial não são detectados. |
| GOV-11 distribuição à loja | implementado e testado | P | H, E | |
| GOV-12 auditoria e retenção | implementado não validado | D, S | H, R | Auditoria testada. Prazo de retenção do histórico não definido (G2). |
| GOV-13 lacunas declaradas | implementado não validado | D, A | - | Registro manual de lacunas, sem teste próprio. |
| GOV-14 mudança em linguagem simples | implementado não validado | D, P | H | Nota de mudança e data de publicação; vigência futura sinalizada sem teste. |
| GOV-15 rastreabilidade e triagem | implementado não validado | D, A | H | Envio e armazenamento testados; a triagem pela tela não. |
| GOV-T01 obrigação incompleta falha | implementado e testado | | U, H | |
| GOV-T02 embalagens e jurisdições | implementado e testado | | U | |
| GOV-T03 autor não pula revisão | implementado e testado | | H | |
| GOV-T04 fonte, retirada, rollback | implementado e testado | | H, E | |
| GOV-T05 conteúdo hostil | implementado não validado | | U, E | Parte de IA não se aplica; sem PDF, porque nada é importado. |
| GOV-T06 só publicação chega à loja | implementado e testado | | H, E | |
| GOV-T07 nova versão e triagem | implementado não validado | | H | Ver GOV-15. |
| GOV-T08 fonte incerta, local sem cobertura | implementado e testado | | U, H, E | |
| GOV-T09 conferência jurídica e técnica | bloqueado | - | - | Exige revisores (G5). |

## Rascunhos

`D4-rascunhos-do-guia.json` tem cinco rascunhos e quatro fontes, todas **a verificar**: nada foi consultado na web e
nada é carregado no banco. Não há afirmação normativa e nenhum tem data de revisão, então não podem ser enviados para
revisão sem uma pessoa completá-los (teste em U).

## Pendências com o proprietário

1. Designar revisor jurídico e técnico (G5) antes de qualquer publicação ou de ligar a chave.
2. Confirmar as permissões: atendimento lê, só o dono informa o perfil, produção não acessa.
3. Conferir as fontes dos rascunhos.
4. Definir responsáveis e cadência de rechecagem das fontes.
