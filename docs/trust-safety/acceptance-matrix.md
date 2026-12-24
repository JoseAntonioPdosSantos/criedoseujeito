# Matriz de aceite

`PASS`: provado por teste automatizado ou de navegador. `PARCIAL`: parte atendida; o que falta está escrito.
`BLOCKED`: depende de credencial ou decisão externa. `N/A`: com justificativa.

Testes citados: `pub` = `httpapi/publication_test.go`, `rep` = `httpapi/reputation_test.go`, `tc` =
`httpapi/trustcenter_test.go`, `e2e` = `e2e/specs/confianca.spec.mjs`, demais pelo pacote.

## Experiência (U)

| ID | Status | Evidência |
|---|---|---|
| U01 | PASS | pub `ANewShopIsPrivate…`; e2e 1 |
| U02 | PASS | cadastro na folha institucional existente; e2e `signup.spec`, capturas |
| U03 | PASS | suíte e2e completa (vitrine, montagem, pedido, WhatsApp) |
| U04 | PASS | e2e `fits` em 1440, 1280, 768, 390, 360; `toque.spec` |
| U05 | PASS | rótulos de origem; declaração × confirmação; sem nota interna pública (rep, e2e 3) |
| U06 | PASS | só CPF além do acesso, antes de publicar |
| U07 | PASS | `trust` cenários; e2e 2 (PJ nova e de outro ramo publica) |
| U08 | PASS | modo sombra; contestação da loja; decisões reversíveis (tc, e2e 3) |

## Cadastro e verificação (REG)

| ID | Status | Evidência / o que falta |
|---|---|---|
| REG01 | PASS | cadastro em duas etapas; pub `ACompanySignsUp…`; e2e 2 |
| REG02 | PASS | nome, celular, aceite com versão e data (`account_identity`); CPF fora do 1º formulário |
| REG03 | PASS | pub, rep `CustomerKeepsOrders…`; prévia privada |
| REG04 | BLOCKED (oficial) | adaptadores BrasilAPI e Serpro, alfanumérico, cache, nova tentativa, circuito (`registry`, `tenant`); Serpro **não validado** sem credencial |
| REG05 | BLOCKED (decisão) | a confirmação existe (`signup.spec`), mas fica desligada por decisão do responsável (ADR 0040) |
| REG06 | BLOCKED | WhatsApp oficial implementado (`verify` contrato); sem credencial; sem SMS |
| REG07 | PARCIAL | CPF cifrado e deduplicado; comprovação registrada à mão pelo administrador (tc); sem provedor de identidade |
| REG08 | PARCIAL | Turnstile no servidor (`antiabuse`, pub), limites, unicidade; chaves não validadas; limites em memória; sem WAF |
| REG09 | PASS | e2e 1–2 |
| REG10 | PASS | cartão de publicação em Primeiros passos (e2e 1) |
| REG11 | PASS | CPF, celular, pedido de análise, contestação (e2e 1, 3) |
| REG12 | PASS | `db` `ShopsFromBeforeStayPublished`; flags |
| REG13 | PARCIAL | termos versionados e textos atualizados; **revisão jurídica pendente** (LGPD, Decreto 7.962) |

## CNAE

| ID | Status | Evidência |
|---|---|---|
| CNAE01 | PASS | catálogo 2.3 embutido; principal e secundários no retrato (`cnae`) |
| CNAE02 | PASS | categorias internas N:N e ajustes auditados (`cnae`, tc) |
| CNAE03 | PASS | classificação por nomes, determinística (`cnae`) |
| CNAE04 | PASS | cinco resultados; divergência não bloqueia (`cnae`, e2e 2) |
| CNAE05 | PASS | reavaliação por eventos pelo `worker` |
| CNAE06 | PASS | modelos sugeridos, escolher segmento ou começar do zero, estado vazio (e2e 1). Hoje só há modelos de confeitaria |

## Movimento (BEH)

| ID | Status | Evidência / o que falta |
|---|---|---|
| BEH01 | PASS | janelas 24h, 7, 30 e 90 dias; idades separadas |
| BEH02 | PASS | configuração com peso máximo 5 |
| BEH03 | PARCIAL | visitas, montagens, pedidos, aceitos, recusados, vencidos, resposta, entregas, reclamações, avaliações; não há contagem de “iniciadas e não enviadas” além das montagens |
| BEH04 | PASS | estados distintos; falta de resposta não conta (rep, `trust`) |
| BEH05 | PARCIAL | picos relativos ao próprio histórico e amostra mínima; sem sazonalidade nem baseline por segmento |
| BEH06 | PASS | outbox transacional, chave única, 5 tentativas |
| BEH07 | PASS | retratos versionados |

## Entrega (DEL)

| ID | Status | Evidência |
|---|---|---|
| DEL01 | PASS | convite no histórico do pedido do app (e2e 3) |
| DEL02 | PASS | três respostas, comentário, ajuda e reclamação (rep, e2e 3) |
| DEL03 | PASS | link + código por canal independente (rep) |
| DEL04 | PASS | idempotência; “não recebi” pode virar recebido (rep) |
| DEL05 | PASS | painel mostra estados; loja fora do ar mantém acesso do cliente (rep, e2e 3) |
| DEL06 | PASS | evento assíncrono; sem mensagens ativas |

## Avaliações (REV)

| ID | Status | Evidência / o que falta |
|---|---|---|
| REV01 | PASS | três modalidades (rep, e2e 3) |
| REV02 | PASS | por item e por loja, uma correção em 30 dias (contada, sem histórico do texto anterior) |
| REV03 | PASS | externa com contato confirmado, uma a cada 90 dias (rep, e2e 3) |
| REV04 | PASS | resumo, filtros, resposta, denúncia, selos factuais (e2e 3, tc) |
| REV05 | PASS | estrelas no cartão e diálogo do produto (e2e 3). Sem filtros por produto |
| REV06 | PASS | painel com produtos, meses, filtros, respostas (rep, e2e 3) |
| REV07 | PASS | QR confere com o endereço (rep); copiar, baixar, imprimir, compartilhar |
| REV08 | PASS | estados e moderação com motivo (tc) |
| REV09 | PASS | limites, unicidade, pico, fraude comprovada fora das médias |
| REV10 | N/A | fotos são opcionais e não foram habilitadas |
| REV11 | PASS | resposta, denúncias, casos, auditoria |
| REV12 | PASS | peso externo limitado a 5; sem contato não publica |
| REV13 | PASS | avaliação não confirma entrega; a loja não recebe código |

## Motores (RSK)

| ID | Status | Evidência / o que falta |
|---|---|---|
| RSK01–RSK02 | PASS | `trust`, `engine_test.go` |
| RSK03 | PASS | eventos e rotina diária; casos sem duplicar. Reabrir cria caso novo ou usa “contestado” |
| RSK04 | PASS | pub; e2e |
| RSK05 | PASS | sombra por padrão |
| RSK06 | PASS | simulador com mesmo motor, cenários, voltar, limpar, requisitos à parte (tc, e2e 3) |
| RSK07 | PASS | 13 cenários (`trust`) |
| RSK08 | PASS | perfis e alertas |
| RSK09 | PARCIAL | resolvidos, arquivados, tempo, tendência, por tipo; sem estimativa estatística de falso positivo |

## Central (ADM)

| ID | Status | Evidência |
|---|---|---|
| ADM01 | PASS | papéis no servidor (tc) |
| ADM02 | PASS | totais, faixas, tendência; filtros na lista de lojas e de casos |
| ADM03 | PASS | colunas, filtros e ordenação |
| ADM04 | PASS | CNPJ na linha do tempo, verificações, janelas, avaliações, denúncias |
| ADM05 | PASS | situação, responsável, prioridade, notas, ações com motivo, encerrar acessos (tc) |
| ADM06 | PASS | auditoria só acrescenta, antes e depois; concorrência por versão |
| ADM07 | PASS | denúncia na vitrine e no pedido, com acompanhamento |
| ADM08 | PASS | simulador e ajustes CNAE; a versão das regras muda só no código |

## Segurança (SEC)

| ID | Status | Evidência / o que falta |
|---|---|---|
| SEC01–SEC02 | PASS | RLS; `db_test.go`; A × B nos testes de API |
| SEC03 | PARCIAL | CPF e contatos cifrados, HMAC; sem rotação de chave |
| SEC04 | PASS | validação, CSRF por origem, CSP, endereço de provedor fixo |
| SEC05 | PARCIAL | retenção aplicada e descrita; sem exportação automática; base legal a validar |
| SEC06–SEC08 | PASS | eventos idempotentes, limites, revisão humana e contestação |
| SEC09 | PASS | paginação; 3000 avaliações: ~10 ms na lista pública (rep `ReputationWithVolume`) |
| SEC10 | PASS | flags, migração aditiva, sem segredos, sem dependência nova de execução além de `rsc.io/qr` |

## Testes (T) e navegador (E)

| ID | Status | Onde |
|---|---|---|
| T01–T06 | PASS | `identity`, `verify`, `registry`, `cnae`, `antiabuse`, pub, rep, `signup.spec`, `login.spec` |
| T07 | PASS | rep, e2e (sem upload de mídia: N/A) |
| T08 | PARCIAL | idempotência e reprocessamento; sem teste dedicado de concorrência entre dois `workers` |
| T09–T12 | PASS | `trust`, tc, rep, `db` legado |
| T13 | PARCIAL | volume da lista de avaliações medido; central não medida com volume |
| T14 | PASS | `make check`, `tsc`, `make e2e` (ver relatório) |
| E01 | PASS (e-mail desligado) | e2e 1 |
| E02–E04 | PASS (CNPJ de imitação) | e2e 2 |
| E05 | PASS | suíte completa |
| E06–E11 | PASS | e2e 3 |
| E12 | PASS | e2e 3, rep, tc (expirado e replay nos testes de API) |
| E13 | PASS | `login.spec`, `signup.spec` |
| E14 | PASS | pub, rep, `verify`, e2e 1 |
| E15 | PASS | e2e 3 (três lojas), `temas-identidade.spec`, `mosaico` |
