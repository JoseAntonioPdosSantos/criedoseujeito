# D1 — Vitrine, modelos e montador: rastreabilidade

Base `1bc07f1`, branch `feat/ecossistema`. "Testado" significa que um teste executado cobre o que a linha afirma.

Testes citados: T1 `e2e/specs/templates.spec.mjs` (novo); T2 `backend/internal/httpapi/storefront_template_test.go`
(novo); T3 `backend/internal/branding/template_test.go` e `backend/internal/db/storefront_template_test.go` (novos);
T4 suíte de navegador que já existia (`sh e2e/run.sh`).

Arquivos principais: V = `apps/loja/vitrine.{html,js,css}`; B = `internal/branding/`, `httpapi/painel/branding.go`,
migração `056`; S = `httpapi/loja/storefront*.go`; P = `apps/painel/aparencia.*`, `modelos-vitrine.{js,css}`;
U = `apps/usuario/src/main.ts`.

| ID | Estado | Arquivos | Teste | Observação |
|---|---|---|---|---|
| VIT-01 inventário e baseline | implementado não validado | D0, decisão 0056 | - | Mapa de reaproveitamento registrado. Não há capturas de antes da mudança. |
| VIT-02 quatro modelos, um catálogo | implementado e testado | V, B | T1 | Loja de comida e loja de outro nicho; nenhum produto muda ao escolher. |
| VIT-03 marca e paleta independentes | implementado não validado | V, B | T1 | Testado: uma paleta por modelo, contraste (axe) e sem logo. Não testado: três paletas em cada modelo e logo presente em cada modelo. Sem escolha de tipografia. |
| VIT-04 gestão, rascunho e prévia | implementado e testado | P, B, S, `web.go` | T1, T2 | Cartões com nome, cores e fotos da loja; computador e celular; descartar; publicar com confirmação; atendente não grava. Concorrência usa a revisão já testada da marca. |
| VIT-05 compatibilidade | implementado e testado | 056, B | T2, T3 | Loja antiga `classic`, nova `atelier`, desconhecido cai no padrão, restauração traz o modelo, lojas isoladas. |
| VIT-06 cabeçalho, busca, filtros, URL | implementado e testado | V | T1, T4 | Cabeçalho inalterado. "Mostrar mais" é coberto por `vitrine.spec` (loja nova, `atelier`). Não testado com mais de 100 itens. Sacola no cabeçalho não existe. |
| VIT-07 capa, categorias, destaques | implementado e testado | V, S | T1, T2 | Zero, um e vários montáveis; com e sem foto. Nenhum selo, desconto ou urgência. |
| VIT-08 cartões | implementado e testado | V | T1, T4 | Cartões existentes em todos os modelos, inclusive nome longo. |
| VIT-08 detalhe, galeria, alergênicos no cartão | fora de escopo | - | - | A vitrine não tinha tela de detalhe. Alergênicos seguem no montador e na cotação. |
| VIT-09 preço e jornada | implementado e testado | V | T1, T4 | Preço e textos inalterados; sem pagamento; prévia não envia. |
| VIT-10 reputação, denúncia, rodapé | implementado e testado | V, `avaliacoes.js` | T1, T4 | Ações presentes em todos os modelos; fluxos cobertos por `confianca.spec`. |
| VIT-11 conta e retorno | implementado e testado | V, U | T1 | "Crie para alguém" fica para a fase D3 (fora de escopo aqui). |
| VIT-12 estados, acessibilidade, desempenho | implementado não validado | V | T1 | Testado: 320 a 1440 px sem rolagem lateral, alvos de 44 px, axe, console sem erro. Não testado: zoom 200%, paisagem, leitor de tela real, movimento reduzido nos modelos, LCP/CLS/INP. |
| VIT-13 segurança e escopo | implementado e testado | S, B, `web.go` | T2, T3 | Rascunho e logo do rascunho só para a equipe da loja; modelo por lista fechada; prévia sem visita. SEO não muda (`noindex`). |
| CONF-01 auditoria e reúso | implementado não validado | 0056 | - | Sem motor novo. Sem baseline visual do montador. |
| CONF-02 entrada pela vitrine | implementado e testado | V, U | T1, T4 | Com sessão abre o montador; sem sessão pede o código (0022). Link pessoal inalterado. A vitrine não lista modelos prontos, então não envia `modelo`. |
| CONF-02 montar como visitante, sem telefone | fora de escopo | - | - | Encerrado por decisão do proprietário: o visitante só visualiza; para fazer pedido precisa ter conta. |
| CONF-03 experiência animada | implementado e testado | U (sem mudança no montador) | T4 | Coberto pela suíte que já existia; T1 confere que o desenho abre. |
| CONF-04 regras e preço no servidor | implementado e testado | sem mudança | T4, testes Go | |
| CONF-05 carrinho | implementado não validado | sem mudança | T4 | O carrinho é por loja em `sessionStorage`, não por pessoa: revisar na fase D2. |
| CONF-06 agenda e revisão | implementado e testado | sem mudança | T4 | |
| CONF-07 conta universal | fora de escopo | - | - | Fase D2. |
| CONF-08 destinatário e proteção alimentar | fora de escopo | - | - | Fase D3, atrás de chave e dos gates G1, G3 e G4. |
| CONF-09 envio e integrações | implementado e testado | sem mudança | T4 | Nenhuma mensagem real. |
| CONF-10 falhas e privacidade | implementado não validado | S, V | T2, T4 | Os estados que já existiam continuam; não se fez matriz nova de falhas. |

## Pendências com o proprietário

- G7: aprovar o visual dos quatro modelos.
- Decidido: não há pedido de visitante. O visitante só visualiza; para fazer pedido precisa ter conta (CONF-02 encerrado).

## Execução

- `make check`: passou (gofmt, vet, testes Go com detector de corrida).
- `sh e2e/run.sh` (suíte completa): 220 passaram e 2 falharam. Uma falha era do teste novo (terminava com requisição
  interceptada pendente), corrigida. A outra, `fluxos-atendimento.spec` (seleção do fluxo após descartar), não toca nada
  desta fase e passou na repetição.
- Depois da correção, `templates`, `fluxos-atendimento` e `vitrine.spec`: 19 de 19.
