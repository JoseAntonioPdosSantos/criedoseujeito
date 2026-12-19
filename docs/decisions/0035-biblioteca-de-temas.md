# 0035 — Biblioteca de temas de identidade visual

Estado: implementada (3 entregas: API, Theme Studio e galeria na loja). Data: 2026-12-19.

## Contexto

A tela Aparência e marca só tinha quatro campos de cor e o padrão institucional. Não havia catálogo de paletas no produto
(a constante `PALETTES` que aparece no repositório é só uma fixture do teste do menu). A administração da plataforma não
tinha como oferecer pontos de partida de identidade visual sem mexer no código.

## Decisão

Uma **biblioteca global de temas**, em dados e administrada pela plataforma. Um tema é um nome e as **quatro cores** que o
contrato de identidade já aceita (`principal`, `secundária`, `destaque`, `fundo`). Nada mais: sem fonte, densidade, borda
ou layout.

- **A loja recebe uma cópia, nunca uma dependência.** Escolher um tema copia as cores para o rascunho de identidade da loja
  (entrega 3); publicar uma nova versão do tema, ou arquivá-lo, **não altera nenhuma identidade já publicada**. Só uma nova
  escolha voluntária aplica a versão mais recente. Há teste disso.
- **Padrão da plataforma não é um tema.** "Usar as cores institucionais" continua sendo a ausência de cores próprias da loja
  (o `null` de hoje) e fica só na tela; não vira cópia fixa das cores nem linha no banco.
- **Validação é a do contrato de identidade**, sem algoritmo novo: `branding.Config.Validate`, `Resolve` e `Pairs` aplicados
  às quatro cores (`themes.Check`, `themes.Preview`). O servidor é a autoridade: formato `#RRGGBB` inválido recusa até o
  rascunho; contraste insuficiente (erro) permite salvar o rascunho e **bloqueia a publicação**; avisos não bloqueiam.
  Nada que o tema carrega vira CSS, HTML ou link: só valores `#RRGGBB` (restrição `CHECK` no banco também).

## Modelo (migração 036)

| Tabela | Papel |
|---|---|
| `theme_template` | o tema: `slug` único e estável, `status` (`DRAFT`, `PUBLISHED`, `ARCHIVED`), `published_revision_id`, autoria e datas |
| `theme_template_draft` | o que está em edição (uma linha por tema); `revision` impede sobrescrita silenciosa |
| `theme_template_revision` | cada versão publicada (`version` 1, 2, …), **só inclusão**: o papel da plataforma não tem `UPDATE` nem `DELETE` |
| `platform_audit_log` | auditoria da administração da plataforma (quem, o quê, em qual item, requisição); não pertence a nenhuma loja |

Um tema publicado pode ter, ao mesmo tempo, um rascunho com mudanças (`pending`): editar não tira a versão atual do
catálogo. Arquivar guarda a versão publicada; restaurar volta a publicado (ou a rascunho, se nunca foi publicado).
Sem gatilhos nem funções no banco (decisão 0028): a imutabilidade das revisões vem de permissão; o resto, do código.

**Sementes** (publicadas como versão 1, cores exatas, sem duplicar se o identificador já existir): `terrosa-e-clara`
(#624026, #855A38, #D6A455, #FFF9EE), `verde` (#285B45, #396852, #D6A455, #F6FAF7), `violeta` (#4B2A7B, #6B3FA0,
#C9A8F0, #F7F2FC) e `ametista` (#624478, #7451B5, #B68B49, #F6F5F8). Há teste de que nenhuma é bloqueada pela validação.

## API

Administração (`/api/v1/admin/theme-templates`, sessão de administrador da plataforma; lojas e visitantes recebem 401):

| Método | Rota | O que faz |
|---|---|---|
| GET | `` (`?q=`, `?status=`) | lista e totais (total, publicados, rascunhos, arquivados) |
| POST | `` | cria um rascunho; `slug` opcional (derivado do nome, com `-2`, `-3` se ocupado) |
| POST | `/validate` | mede quatro cores (achados, tokens, pares de contraste) sem gravar |
| GET | `/{id}` | tema, achados do rascunho, tokens e contrastes |
| PUT | `/{id}/draft` | salva o rascunho (`revision` lida; 409 se mudou) |
| POST | `/{id}/publish` | publica exatamente o rascunho visto (`revision`); 422 `THEME_BLOCKED` com os achados; 409 se nada mudou |
| POST | `/{id}/duplicate` | copia o rascunho para um novo tema não publicado |
| POST | `/{id}/archive`, `/restore` | tira das escolhas das lojas / devolve |
| GET | `/{id}/revisions` | versões publicadas, da mais nova |

Lojas: `GET /api/v1/shop/theme-templates` (só o dono): temas publicados e não arquivados, na versão publicada, sem rascunhos,
autores nem dados administrativos. O autor de toda operação vem da sessão, nunca do corpo. Cada operação bem-sucedida grava
uma linha em `platform_audit_log` na mesma transação (`THEME_CREATED`, `THEME_DRAFT_SAVED`, `THEME_PUBLISHED`,
`THEME_DUPLICATED`, `THEME_ARCHIVED`, `THEME_RESTORED`); operação recusada não grava.

## Entregas

1. **Persistência e API**: migração 036, validação, endpoints, auditoria e testes.
2. **Theme Studio** em `/admin` (seção "Temas de identidade", `admin-temas.js`): lista com busca, filtro por situação e totais;
   editor com seletor e hexadecimal para cada cor, prévia com os tokens que o servidor deriva, contrastes e achados em tempo
   real (`POST /validate`), salvar rascunho, publicar, duplicar, arquivar/restaurar e histórico de versões. Conflito de
   edição recarrega o tema. Só se publica o que já foi salvo.
3. **Aparência e marca** (`aparencia.js`): bloco "Comece por um tema" com o Padrão da plataforma e os temas publicados.
   Escolher **só preenche as quatro cores do rascunho** (nada é publicado e não fica vínculo com o tema); a loja ajusta e
   publica a própria cópia. "Em uso" aparece enquanto as quatro cores forem iguais às do tema; o Padrão esvazia as cores.
   Se a lista de temas não carregar, a tela segue funcionando como antes.

Testes: `themes` e `httpapi` (autorização, concorrência, imutabilidade, rascunho/arquivado fora das lojas, identidade da loja
intacta, auditoria), e2e `temas-identidade.spec.mjs` (Studio e galeria, celular de 390 px, acessibilidade axe).

## Rollback

Esta entrega só acrescenta: nenhuma tabela existente muda e nenhuma tela usa a biblioteca ainda. Voltar o programa à versão
anterior é seguro (as tabelas novas ficam sem uso). Para desfazer também o banco, em ordem:
`DROP TABLE theme_template_draft, theme_template_revision, theme_template; DROP TABLE platform_audit_log;` (as três primeiras num único comando, porque `theme_template` e `theme_template_revision` se referenciam) e remover a linha `036` de
`schema_migration`. Fazer isso apaga os temas criados e o registro de auditoria da plataforma.
