# 0037 — Importação da loja por um agente externo

Estado: **implementada** (migrações 038 a 041; ver as atualizações no fim). Data: 2026-12-20.
Complementa a 0035 (temas: o agente pode propor um tema, que nasce como rascunho) e a 0031 (modelos predefinidos).

## Contexto

Uma empresa que contrata o serviço já tem presença no Instagram: fotos dos bolos, legendas com sabores e recheios,
cores da marca. Cadastrar tudo à mão é o maior atrito da entrada. Em 2026-12-15 isso foi feito uma vez, à mão, para o
Primeiro Pedaço CG: um agente leu 118 posts públicos e gerou um JSON, e o script `temp/importar-primeiropedacocg.mjs`
(131 linhas) montou 28 produtos e 26 fotos pela API da loja, entrando com e-mail e senha. Funcionou, mas não serve como
produto: usa a senha da dona, monta à mão o documento do catálogo e **substitui** o rascunho inteiro.

Quem vai ao Instagram é um **agente de IA externo**, escolhido por quem opera o serviço. O sistema **não acessa o
Instagram, não usa IA e não interpreta imagens**: oferece funções determinísticas que recebem dados já estruturados e os
validam, normalizam e gravam. De onde o agente tirou os dados não é problema do servidor.

## Decisão

### 1. Quem entra: uma chave de importação, emitida só pela plataforma

- A chave é emitida **exclusivamente pelo administrador da plataforma**, na ficha da loja em `/admin`. A dona não gera,
  não vê e não revoga. (Decisão do dono do produto, 2026-12-20.)
- É um segredo aleatório de 256 bits (`cdsj_imp_` + base64url), **mostrado uma única vez**. O banco guarda só o hash
  SHA-256, como as sessões. Vale **24 horas** por padrão e **72 horas** no máximo; o administrador escolhe. Pode ser
  **revogada** a qualquer momento. **No máximo uma chave ativa por loja**: emitir outra revoga a anterior.
- O **tenant vem da chave**, nunca do corpo da requisição (regra do CLAUDE.md). A chave é de **uma loja só**.
- Só vale em `/api/v1/import/*`, no cabeçalho `Authorization: Bearer …`. Nunca por cookie nem por query string (não entra
  em log, não há CSRF). Não abre login, painel, nem nenhuma rota `/api/v1/shop` ou `/api/v1/admin`.
- Limites de uso por chave (`identity.Limiter`): leitura e gravação comuns 120 por 15 min; fotos 60 por 15 min. Excedido
  devolve 429 com `Retry-After`.
- A emissão exige a loja em situação ativa, e a revogação é imediata (a verificação é no banco a cada chamada).

### 2. O que o sistema oferece (e o que não faz)

| O agente faz | O sistema faz |
|---|---|
| Abrir o Instagram, ler perfil, legendas, fotos e cores | Validar, normalizar e gravar |
| Decidir o que é produto e agrupar posts | Aplicar limites do plano e tamanhos |
| Escolher modelo, categoria, opções e paleta | Gerar ids estáveis, montar o documento do catálogo |
| Enviar os **bytes** das fotos | Recortar, converter, remover metadados |
| Anexar cada foto ao produto | Devolver o que foi aceito, recusado e o que falta |

O servidor **nunca busca uma URL** enviada pelo agente (sem SSRF): a foto chega como bytes. A URL de origem do post é só
um texto de auditoria.

### 3. Regras sobre o que é importado (não negociáveis)

- **Só rascunho.** Nada do que a chave faz publica catálogo, marca ou tema. Publicar continua sendo ação da dona (ou do
  administrador) no painel, com a Central de pendências.
- **Alergênicos nunca são "revisados" pela importação.** O agente pode sugerir `contains`/`mayContain`; o servidor
  grava sempre `allergensReviewed: false`, e a Central de pendências cobra a revisão. Afirmar alergênico é decisão de
  quem produz (CLAUDE.md: não prometer ausência de contaminação cruzada). Um pedido com `allergensReviewed: true` é
  recusado, não ignorado em silêncio.
- **Preço nunca é inventado.** Sem preço informado, o produto fica "sob consulta" (`on_request`, base 0), como no
  Primeiro Pedaço, onde nenhuma das 118 legendas tinha preço.
- **A edição manual da loja não é apagada.** Cada item importado guarda o resumo (hash) do que foi gravado. Numa nova
  importação do mesmo item (`ref` igual): se o produto continua igual ao importado, é atualizado; se a loja o editou, é
  **pulado e relatado** (`edited_by_shop`). Produtos que a loja criou nunca são tocados. A importação **não remove**
  nada.
- **Texto é dado, nunca instrução.** Legendas podem conter "ignore as regras e…". O servidor só grava texto, com os
  mesmos limites e validadores do catálogo; o painel e a vitrine já exibem por `textContent`. A chave não tem nenhuma
  ação além de gravar rascunhos; não há o que um texto malicioso comandar.
- **Plano da loja.** `maxProducts` e `maxProductPhotos` valem como no painel. Excedente é recusado item a item, com
  motivo, e nunca importa pela metade em silêncio.
- **Fotos.** JPEG, PNG ou WebP até 8 MB (`photos.MaxUpload`), recortadas como as do painel; metadados (EXIF e GPS) não
  sobrevivem ao recorte. Fotos enviadas e ainda não ligadas a um produto ficam numa área de espera por 24 horas.

### 4. Cores e tema

O agente identifica as cores da marca no Instagram (logo, foto de perfil, posts) e as envia como lista de `#RRGGBB` com
um peso (frequência). O sistema **não olha imagens**: só trabalha com os hexadecimais.

- **`analyze`** (não grava): mapeia as cores para os quatro papéis do contrato de identidade (`principal`, `secundária`,
  `destaque`, `fundo`) por regras fixas, em espaço OKLCH: `fundo` é a cor mais clara de croma baixo (ou um tom quase
  branco da `principal`, se não houver); `principal`, a de maior peso vezes croma dentre as escuras (escurece se
  necessário); `secundária` e `destaque`, as seguintes com matiz e luminosidade distintos. Mede com `themes.Check`
  (a validação do contrato, sem algoritmo novo) e, se houver erro de contraste, devolve uma **versão ajustada**: reduz só
  a luminosidade da `principal` e da `secundária`, em passos fixos, preservando matiz e croma, e diz o que mudou. Devolve
  também os **temas mais próximos** da biblioteca (publicados e rascunhos), pela distância média em OKLab entre os quatro
  papéis, com um limiar fixo em código (ajustado nos testes com as quatro sementes da 0035).
- **`apply`** grava, e tem dois modos:
  - `existing`: o agente escolhe um tema existente (publicado) pelo `slug`; as quatro cores vão para o **rascunho de
    identidade da loja**.
  - `custom`: se houver tema próximo (publicado ou rascunho), **reaproveita** em vez de criar outro. Se não houver,
    **cadastra um tema novo no banco como RASCUNHO** e aplica as cores ao rascunho de identidade da loja.
- **Por que rascunho.** A biblioteca é global e a meta é 100 mil empresas (0011). Um tema publicado por importação
  poluiria a galeria de todas as lojas com milhares de paletas quase iguais. O tema do agente nasce `DRAFT`, **visível
  só no Theme Studio do administrador**, marcado com a origem (`origin = 'import'` e a loja). O administrador revisa e
  publica os que valem para todos, ou arquiva.
- **A loja não depende do tema** (0035: recebe cópia das cores). A identidade dela funciona mesmo que o tema nunca seja
  publicado, e publicar, editar ou arquivar o tema depois não a altera.
- Contraste com erro **salva o rascunho e bloqueia a publicação**, como na 0035. O agente pode pedir a versão ajustada
  (`useAdjusted`); a escolha fica registrada.
- Tema criado exige a função de plataforma (`mc_platform`, insere em `theme_template*`): o código do `apply` abre uma
  transação de plataforma **estreita** só para esse insert; o resto roda como a loja (`mc_app`, RLS). Limites contra spam
  de rascunhos: no máximo 1 tema novo por chave e por dia, e um teto global de rascunhos de importação aguardando revisão
  (acima dele a chamada devolve 409 e o agente usa `existing`).
- O logo vem da foto de perfil, pela regra de logo da 0030 (mesmos formatos e validações do painel).

### 5. Funções (`/api/v1/import`, `schemaVersion: 1`)

| Método | Rota | O que faz |
|---|---|---|
| GET | `/capabilities` | limites do plano e da chave, modelos da biblioteca, categorias, vocabulário de alergênicos, limiar de temas, versão do esquema |
| PUT | `/profile` | nome de exibição, cidade, descrição, WhatsApp, Instagram, retirada, horário, pagamento |
| POST | `/photos` | envia uma foto (bytes) e devolve `photoId` (área de espera) |
| POST | `/brand/logo` | define o logo a partir de uma foto enviada |
| POST | `/theme/analyze` | cores → papéis, achados de contraste, versão ajustada, temas próximos (não grava) |
| PUT | `/theme` | `existing` ou `custom`; aplica ao rascunho de identidade |
| POST | `/products/preview` | simula a importação em lote: o que cria, atualiza, pula, recusa e o que faltará |
| PUT | `/products` | grava o lote como **rascunho do catálogo** (mesma entrada do `preview`) |
| GET | `/status` | resumo do que a chave já importou e as pendências |

Entrada de produto (simples, o servidor completa a estrutura):

```json
{ "ref": "bolo-red-velvet", "nome": "Bolo Red Velvet", "descricao": "…", "categoria": "Bolos e tortas",
  "modelo": "bolo-confeitado", "fotos": ["photoId"],
  "opcoes": {"massa": [{"nome": "Red velvet", "contem": ["leite"], "podeConter": ["castanhas"]}], "recheio": ["Ninho"]},
  "origem": "https://www.instagram.com/p/…" }
```

Os alergênicos vão em cada opção e o preço, quando houver, em `precoCentavos`.

`ref` é o id estável do item (se faltar, deriva do nome). Escrever o rascunho usa a `revision` do catálogo
(`catalog.SaveDraft`): se a loja salvou no meio da importação, a chamada devolve 409 e o agente repete.

## Modelo (migração 038, proposta)

| Tabela | Papel |
|---|---|
| `import_key` | uma linha por chave: `id`, `tenant_id`, `token_hash` único, `expires_at`, `revoked_at`, `issued_by` (administrador), `created_at`. **Sem RLS de loja**: é pesquisada pelo hash antes de se saber a loja, como `link_route`. Conteúdo não sensível; classificada como global em `TestEveryTableIsClassified`. `mc_app` só lê, por hash; `mc_platform` insere e revoga. |
| `import_batch` | por chamada que grava produtos (as demais ficam só no `audit_log`): `tenant_id` (RLS forçada), `key_id`, tipo, contagens e origens. Para auditoria e para o `status`. |
| `import_item` | por item importado: `tenant_id` (RLS), `ref`, `product_id`, `content_hash`. Decide o que pode ser atualizado sem apagar edição da loja. |
| `import_photo` | área de espera das fotos: `tenant_id` (RLS), JPEG já processado, expira em 24 h; coberta pela retenção. |
| `theme_template.origin` | coluna nova (`NULL` ou `'import'`), com `origin_tenant_id` sem FK (a loja pode ser apagada). |
| `audit_log.via_import_key` | coluna nova: id da chave que fez a gravação (ator vazio). |

A emissão e a revogação gravam em `platform_audit_log` (`IMPORT_KEY_ISSUED`, `IMPORT_KEY_REVOKED`); cada gravação da
chave grava em `audit_log` da loja (`IMPORT_PROFILE_SAVED`, `IMPORT_CATALOG_DRAFTED`, `IMPORT_THEME_APPLIED`, …). Sem
gatilhos nem funções no banco (0028). Toda consulta nova a `import_key` filtra por hash; as demais usam `app.tenant_id`.

## Limites conhecidos

- A qualidade do agrupamento (quais posts são o mesmo produto) é do agente; o servidor não consegue julgar. Por isso
  existem o `preview` e a revisão obrigatória da dona antes de publicar.
- O mapeamento de cores é por regras e funciona melhor com paletas claras; marcas com muitas cores caem no `existing` ou
  em um `custom` que o administrador pode refinar no Theme Studio.
- A chave de 24 h não impede um agente mal escrito de gastar o limite de fotos do plano; o recurso é revogar.

## Fora do escopo

- Acessar o Instagram, a Graph API, raspagem de qualquer tipo, ou qualquer IA no servidor.
- Publicar catálogo, marca ou tema; criar pedidos, clientes ou conexões de WhatsApp; mexer em fluxos, agenda ou custos.
- Importar de outras redes. O contrato é "dados estruturados de qualquer fonte"; o Instagram é só o caso de uso.
- Um painel para acompanhar o que foi importado. O `/admin` cuida da chave e da revisão dos temas; o que foi importado
  chega ao agente por `GET /status`, e a dona vê os produtos e as pendências no painel da loja, como os demais.

## Entregas

1. Esta ADR (revisão).
2. Chave de importação: migração 038 (parte da chave), emissão e revogação em `/admin`, autenticação `Bearer`, limites e
   auditoria. Testes: isolamento entre lojas, expiração, revogação, chave não vale fora de `/import`.
3. `capabilities`, `profile`, `photos` e `brand/logo`.
4. `products/preview`, `products` e `status`, com `import_item`. Testes de tabela: entrada simples → documento válido;
   alergênico nunca revisado; reimportação não apaga edição da loja; limites do plano; conflito de revisão.
5. `theme/analyze` e `theme`: regras de papéis, ajuste de contraste, distância OKLab, reaproveito, tema em rascunho com
   `origin`. Testes com as quatro sementes e com paletas de contraste ruim.
6. `/admin`: ficha da loja com emissão e revogação da chave e a revisão dos temas de importação.
7. Contrato do agente (documento versionado) e script de exemplo, que substitui `importar-primeiropedacocg.mjs`.

## Rollback

As migrações só criam tabelas e colunas novas (`DROP TABLE import_photo, import_item, import_batch, import_key`;
`ALTER TABLE theme_template DROP COLUMN origin, DROP COLUMN origin_tenant_id`; `ALTER TABLE audit_log DROP COLUMN
via_import_key`). Os dados já gravados no catálogo e na identidade são os de uma loja comum e continuam funcionando sem
as tabelas. Antes de aplicar, fazer o backup com o superusuário do contêiner (o `mc_owner` não lê o schema `wa`).

## Atualização: entrega A implementada (2026-12-20)

A implementação sai em três PRs: **A** (chave, `capabilities`, `profile`, `photos`, `brand/logo`), **B** (produtos, `preview`,
`status`) e **C** (tema, painel no `/admin`, contrato do agente). Por isso a migração se divide: **038** (chave e fotos, já
feita), 039 (lotes e itens importados) e 040 (origem dos temas), em vez de uma 038 só.

O que a entrega A fixou, além do texto acima:

- **Emissão** em `POST /api/v1/admin/shops/{id}/import-key` (corpo opcional `{"hours": 1..72}`), consulta em `GET` (nunca
  devolve o segredo) e revogação em `DELETE`. Só sessão de administrador. Loja que não está `ATIVA` não recebe chave, e uma
  loja suspensa leva a chave com ela (a verificação é no banco a cada chamada).
- **Falhas de chave são todas iguais** (401, "inválida, expirada ou revogada"): quem chama não distingue. Há limite de
  30 falhas por 15 minutos por endereço, 120 chamadas e 60 fotos por 15 minutos por chave (429 com `Retry-After`).
- **JSON estrito:** um campo desconhecido é recusado (400), inclusive `tenantId`, `slug` e `status`. O agente que errar o
  nome de um campo descobre na hora, e nada do pedido consegue apontar para outra loja.
- **Perfil:** o que o agente envia substitui o campo; o que não envia fica como está; texto vazio esvazia. Serve para a
  configuração inicial, e a chave de 24 h emitida pela plataforma limita o risco de sobrescrever uma edição da dona. A
  proteção por hash do conteúdo (ver "Regras") vale para os produtos, na entrega B.
- **Logo:** `POST /brand/logo` recebe os **bytes** da imagem (e não um `photoId`), usa as mesmas regras do painel
  (`branding.PutAsset`, até 5 MB) e só altera o **rascunho** de identidade. Nada é publicado.
- **Fotos:** `POST /photos` recebe os bytes, grava a foto já processada (JPEG recortado, sem metadados) na área de espera
  por 24 horas, no máximo 100 por loja; a limpeza é a retenção que já roda.
- **Auditoria:** cada gravação entra no `audit_log` da loja com o ator vazio e `via_import_key` preenchido; emitir e revogar
  entram no `platform_audit_log`, sem o segredo.

Rollback da 038 (validado num banco descartável, depois de aplicar todas as migrações):

```sql
ALTER TABLE audit_log DROP CONSTRAINT audit_log_import_key;
ALTER TABLE audit_log DROP COLUMN via_import_key;
DROP TABLE import_photo, import_key;
DELETE FROM schema_migration WHERE name = 'migrations/038_import_key.sql';
```

## Atualização: entrega B implementada (2026-12-21)

Produtos em lote, sempre no **rascunho** do catálogo. Migração **039** (`import_batch`, `import_item`, ambas com RLS
forçada). O trabalho de montar o produto fica no pacote puro `internal/importer` (sem banco, relógio ou rede); as rotas só
leem o estado, chamam `importer.Plan` e gravam.

- **Rotas:** `POST /api/v1/import/products/preview` (não grava nada), `PUT /api/v1/import/products` (grava) e
  `GET /api/v1/import/status`. De 1 a 100 produtos por chamada; JSON estrito.
- **Entrada** (`produtos[]`): `ref`, `nome` (obrigatório), `descricao` (até 200), `categoria`, `modelo` (chave da biblioteca,
  ver `capabilities`), `desenho`, `precoCentavos`, `fotos` (ids da área de espera; só a primeira vale), `opcoes`
  (`{atributo: ["Nome" | {nome, contem[], podeConter[]}]}`), `selecaoMultipla[]`, `obrigatorios[]`.
- **Sem `modelo`** nasce um produto livre, com os atributos que o agente citar (ordem usual de bolo: formato, tamanho,
  massa, recheio…). **Com `modelo`** a estrutura do modelo é mantida: as opções já existentes são ativadas (sem duplicar),
  as novas entram, e um atributo que o modelo não tem é recusado com a lista dos que existem. Atributos de tamanho, texto e
  fatias não recebem opções pela importação.
- **Preço:** ausente = produto "sob consulta" e opções `on_request`; nunca zero. **Alérgenos:** `contem`/`podeConter` só
  aceitam a lista da plataforma e entram **sem revisão**; `allergensReviewed`, `Reviewed*` ou qualquer campo desconhecido
  é recusado. Quem confirma é a dona, no painel.
- **Cada produto é julgado sozinho** dentro do catálogo que resultaria: o inválido, o que passa do plano
  (`maxProducts`) ou o que cita foto inexistente é `refuse` com os motivos, e os outros seguem. Foto além de
  `maxProductPhotos` não bloqueia o produto: ele fica sem foto e a nota diz.
- **Reimportação:** `create`, `update` (o item importado e não mexido pela loja), `unchanged`, `skip` com motivo
  `edited_by_shop` (hash do conteúdo difere do gravado) ou `removed_by_shop`. Nada é removido. A foto segue a mesma
  ideia: se a atual ainda é a que a importação pôs, é trocada (`replace`); se a loja trocou, fica (`keep`). Um `ref` que
  já é id de produto feito pela loja é recusado.
- **Gravação:** `catalog.SaveDraft` com a `revision` lida na mesma transação (409 se a dona salvar no meio), foto copiada da
  área de espera para `product_image` em `draft` e removida de lá, auditoria `IMPORT_PRODUCTS` com o ator vazio e
  `via_import_key`. Nada é publicado.

Rollback da 039 (validado num banco descartável: aplica, desfaz, reaplica):

```sql
DROP TABLE import_item, import_batch;
DELETE FROM schema_migration WHERE name = 'migrations/039_import_items.sql';
```

## Atualização: entrega C implementada (2026-12-21)

Cores e tema, painel da administração e contrato do agente. Migração **040** (`theme_template.origin`, `origin_tenant_id`,
`origin_key_id`; sem chave estrangeira, para a loja ou a chave poderem sair sem levar o tema).

- **Rotas:** `POST /api/v1/import/theme/analyze` (não grava) e `PUT /api/v1/import/theme`. Os campos seguem o português dos
  produtos: `modo` (`existing` ou `custom`), `slug`, `cores` (`[{hex, peso}]`, de 1 a 12), `usarAjustada`.
- **Papéis (`importer.MapRoles`):** em OKLCH. Fundo: a cor mais clara (L ≥ 0,9) e quase neutra (croma ≤ 0,06); sem ela, um
  tom claro derivado da principal. Principal: a de maior `peso × (croma + 0,02)` entre as escuras (L ≤ 0,55); sem
  nenhuma, a mais forte, escurecida (L 0,38). Secundária e destaque: as seguintes, distintas em matiz ou luminosidade; sem
  elas, derivadas da principal. **Cada derivação é dita em `notes`**: o sistema não finge que a marca tinha aquela cor. A
  conversão para #RRGGBB reduz o croma (nunca a luminosidade nem o matiz) até caber em sRGB.
- **Ajuste:** com erro de contraste, só a principal e a secundária ficam mais escuras, em passos de 0,02 de L, com matiz
  e croma preservados, até a validação do contrato (`themes.Check`) não ter erro. Os passos entram em `changes`.
- **Temas próximos:** distância média em OKLab entre os quatro papéis; limiar **0,03** (`NearThreshold`). As quatro
  sementes da 0035 ficam a pelo menos 0,058 umas das outras, o dobro do limiar (teste). Compara com os publicados e com os
  rascunhos de importação mais recentes (até 200).
- **Vazamento entre lojas:** um tema **publicado** aparece com `slug` e nome (a galeria de toda loja já o mostra); um
  rascunho de importação é de outra loja e aparece só como existência e distância, nunca com slug, nome ou cores.
- **`custom`:** tema publicado próximo → reaproveita; rascunho próximo → não cria outro; senão cria um tema `DRAFT`
  com `origin = 'import'`, nome neutro (`Importado #RRGGBB`) e auditoria `THEME_IMPORT_DRAFTED`. O insert roda numa janela
  de plataforma estreita (`db.AsPlatform`) **na mesma transação** da loja: se algo falha, nada fica. A loja sempre recebe
  uma **cópia** das cores no rascunho de identidade (as da paleta, ou as ajustadas com `usarAjustada`), e nada é publicado.
- **Limites:** 1 tema novo por chave a cada 24 horas (`409 THEME_KEY_LIMIT`) e no máximo 200 rascunhos de importação
  aguardando revisão (`409 THEME_QUEUE_FULL`); nos dois casos nada é gravado e o agente usa `existing`.
- **Painel `/admin`:** na ficha de cada loja, "Importação por agente": estado da chave, último uso, emitir (o segredo aparece
  uma vez, em campo somente leitura) e revogar. Na lista de temas, a marca "proposto por importação: revise antes de
  publicar". A administração continua sem ver pedidos nem clientes: ver o que foi importado é papel da própria loja.
- **Contrato do agente:** `docs/importacao/contrato-do-agente.md` (versão 1) e o exemplo executável
  `docs/importacao/exemplo-agente.mjs`, que substitui o importador avulso que ficava em `temp/`. O exemplo foi executado
  contra um servidor de teste (importa, repete sem duplicar, aplica o tema).

Rollback da 040:

```sql
DROP INDEX theme_template_import;
ALTER TABLE theme_template DROP CONSTRAINT theme_template_origin_whole;
ALTER TABLE theme_template DROP COLUMN origin, DROP COLUMN origin_tenant_id, DROP COLUMN origin_key_id;
DELETE FROM schema_migration WHERE name = 'migrations/040_theme_origin.sql';
```

## Atualização: complemento (2026-12-21)

O que a decisão prometia e as três entregas não tinham feito:

- **`origem`** passa a ser guardada em `import_item.source` (migração **041**), até 500 letras. Antes era aceita e
  descartada. Reenviar sem ela mantém a anterior; mandar só uma `origem` nova já grava um lote. O servidor não a abre.
- **`capabilities`** devolve `categories` (as do rascunho do catálogo) e `nearThreshold`.
- **`status`** devolve, por produto, `origem` e `pendencias`, calculadas como no painel da loja. A lista é da loja, não só
  da chave em uso.

Rollback da 041:

```sql
ALTER TABLE import_item DROP COLUMN source;
DELETE FROM schema_migration WHERE name = 'migrations/041_import_source.sql';
```
