# Ecossistema — rastreabilidade consolidada dos 97 IDs

Branch `feat/ecossistema` contra `main`. Validação final com dados sintéticos, Chrome e WhatsApp simulado. Este é o
quadro que vale; os arquivos `D1` a `D5` ficam como registro de cada fase, e onde divergem vale o daqui.

Última execução completa no navegador: 232 passaram, 2 falharam e 3 não rodaram; os dois arquivos passaram sozinhos
(detalhe no texto do PR). `make check` passou.

Estados: **IT** implementado e testado (um teste executado cobre o pedido no kit); **IV** implementado, não validado
(falta parte do teste, aprovação ou revisão humana); **BL** bloqueado; **FE** fora de escopo.

"Testado" não quer dizer conformidade legal, segurança alimentar nem aprovação visual.

## Desvios do kit aprovados pelo dono

| # | Regra do kit | O que vale | Onde |
|---|---|---|---|
| 1 | @ com política a confirmar | @ opcional, escolhido uma única vez: nunca muda, sai ou passa a outra pessoa | 0057, mig. 060 |
| 2 | Convite e permissão com validade | Sem prazo: valem até o cancelamento; o convite continua de uso único | 0058, mig. 061 |
| 3 | Código enviado pela loja | Com o número da plataforma conectado, o cliente envia o código a ela e responde SIM | 0060, mig. 062 |
| 4 | Não previsto | Troca do número da conta, com senha, prova do número novo e junção só com confirmação | 0060, mig. 063 |
| 5 | Visitante pode seguir sem cadastro, conforme o fluxo existente | O visitante só visualiza; para pedir precisa ter conta | D1 |
| 6 | Link pessoal como hoje | Sessão por link só vê outras lojas depois do código | 0057 |

## Onde estão os testes

Navegador (`e2e/specs/`): `ecossistema`, `templates`, `meu-espaco`, `conta`, `presentes`, `guia`, `prova-whatsapp`,
`vitrine`, `confianca` e os demais da suíte. Go (`backend/internal/`): `httpapi/{storefront_template,account_space,
gift,guide,phoneproof,number,orders}_test.go`, `branding/template_test.go`, `account/handle_test.go`,
`gift/filter_test.go`, `guide/content_test.go`, `db/*_migration_test.go`, `db/storefront_template_test.go`.

## Vitrine

| ID | Estado | Teste ou evidência; o que falta | Dono da pendência |
|---|---|---|---|
| VIT-01 | IV | D0 e 0056. Não há capturas de antes da mudança | Engenharia |
| VIT-02 | IT | `templates` | - |
| VIT-03 | IV | `templates`, `ecossistema` (duas marcas). Faltam três paletas por modelo e logo presente em cada um; não há escolha de tipografia | Engenharia; G7 |
| VIT-04 | IT | `templates`, `storefront_template_test.go` | - |
| VIT-05 | IT | `db/storefront_template_test.go`, `branding/template_test.go` | - |
| VIT-06 | IV | `templates`, `vitrine`. O kit pede 100 itens ou mais: não testado | Engenharia |
| VIT-07 | IT | `templates`, `storefront_template_test.go` | - |
| VIT-08 | IT | `templates` (cartões). Tela de detalhe não existia e não foi criada | Dono do produto |
| VIT-09 | IT | `templates`, `vitrine` | - |
| VIT-10 | IT | `templates`, `confianca` | - |
| VIT-11 | IT | `templates`, `ecossistema`. Não há "Crie para alguém" na vitrine: a escolha começa no montador | Dono do produto |
| VIT-12 | IV | `templates`, `ecossistema` (8 larguras, zoom 200% emulado, movimento reduzido, teclado, axe). Faltam leitor de tela, paisagem e LCP/CLS/INP | QA manual |
| VIT-13 | IT | `storefront_template_test.go`, revisão de segurança | - |

## Integração com o montador

| ID | Estado | Teste ou evidência; o que falta | Dono da pendência |
|---|---|---|---|
| CONF-01 | IV | 0056: sem motor novo. Sem baseline visual anterior | Engenharia |
| CONF-02 | IT | `templates`, `ecossistema`, `link-cliente`. Desvio 5 | - |
| CONF-03 | IT | `configurator`, `passos`, `estudio` (este intermitente), `ecossistema` | - |
| CONF-04 | IT | testes Go de catálogo e pedido, `configurator` | - |
| CONF-05 | IV | `meu-espaco` (carrinho de outra pessoa descartado). Sem matriz de vários itens por troca de loja e restauração | Engenharia |
| CONF-06 | IT | `orders_test.go` (última vaga vendida uma vez), `agenda` | - |
| CONF-07 | IT | `ecossistema`, `meu-espaco`, `account_space_test.go` | - |
| CONF-08 | IV | `presentes`, `gift_test.go`. Atrás de chave; fornecedor alterado e modelo pronto antigo não testados | Engenharia; G1, G3, G4 |
| CONF-09 | IT | `orders_test.go` (idempotência), `ecossistema` (duplo toque gera um pedido). Nenhuma mensagem real | - |
| CONF-10 | IV | Estados que já existiam; sem matriz nova de falhas (rede lenta, WebGL) | QA manual |

## Conta universal

| ID | Estado | Teste ou evidência; o que falta | Dono da pendência |
|---|---|---|---|
| CONTA-01 | IT | `account_test.go`, `account_space_test.go`, `meu-espaco` | - |
| CONTA-02 | IT | `account_test.go`, `conta`. Sem cadastro novo: a conta nasce do telefone verificado | - |
| CONTA-03 | IV | `presentes`: cartão na Visão geral, nada marcado. Não é etapa de cadastro; texto é rascunho | Jurídico (G1); G7 |
| CONTA-04 | IT | `meu-espaco`, `ecossistema`. Sem endereços; exportação bloqueada (G2) | Dono do produto |
| CONTA-05 | IT | `account_space_test.go`, `meu-espaco`, `ecossistema`. Nunca mostra pago | - |
| CONTA-06 | IT | `meu-espaco`, `account_space_test.go` | - |
| CONTA-07 | IV | `meu-espaco`, `ecossistema` (larguras, axe). Faltam leitor de tela, navegador do WhatsApp e aprovação visual | QA manual; G7 |
| CONTA-08 | FE | Nenhuma métrica nova foi criada | Dono do produto |
| CONTA-09 | BL | Gates G1 e G2: Política de Privacidade sem revisão jurídica | Jurídico |

## Identidade e sessões

| ID | Estado | Teste ou evidência; o que falta | Dono da pendência |
|---|---|---|---|
| ID-01 | IT | `account_space_test.go`, testes de rotas e de RLS | - |
| ID-02 | IT | `handle_test.go`, `account_space_test.go`, `meu-espaco`. Desvio 1; retenção do resumo após exclusão sem revisão | Jurídico (G2) |
| ID-03 | IT | `account_test.go`, `phoneproof_test.go`, `conta`, `prova-whatsapp`. Riscos A2 e A3 abertos; sem número real | Dono do produto |
| ID-04 | IT | `account_space_test.go`, `meu-espaco` | - |
| ID-05 | IV | `account_test.go`, `number_test.go`. Sem contestação de vínculo; "sem cadastro" substituído pelo desvio 5 | Dono do produto |
| ID-06 | IT | `account_space_test.go`, `ecossistema` | - |
| ID-07 | IV | Migrações aditivas; atualização de um banco da `main` ensaiada na revisão de segurança. Volta atrás não ensaiada | Engenharia |
| ID-08 | IV | Autorização e limites testados. Sem exportação, auditoria de acesso ou alertas | Dono do produto; G2 |

## Presentes, gostos e alergias (chaves desligadas)

| ID | Estado | Teste ou evidência; o que falta | Dono da pendência |
|---|---|---|---|
| GIFT-01 | IT | `gift_test.go`, `presentes`. Restrição e intolerância separadas: bloqueado | Responsável técnico (G4) |
| GIFT-02 | IV | `gift_test.go`, `presentes`. Texto provisório, visual sem aprovação | Jurídico (G1); G7 |
| GIFT-03 | IT | `gift_test.go`, `presentes`: só convite privado. Acesso por @ não existe (G3); há revogar, não há "bloquear pessoa". Desvio 2 | Dono do produto (G3) |
| GIFT-04 | IV | Respostas neutras. Inferência por comparação de cardápios não medida | Segurança; G3 |
| GIFT-05 | BL | Usa só `contains`, `mayContain`, `allergensReviewed`; sem fonte, lote, validade ou contato cruzado | Responsável técnico (G4) |
| GIFT-06 | IT | `filter_test.go`, `gift_test.go`: falha fechada sobre o que o catálogo declara | - |
| GIFT-07 | IV | `gift_test.go` (um motor do cardápio ao aceite). O kit pede teste de concorrência e de modelos prontos: não há | Engenharia |
| GIFT-08 | IV | `presentes`: aceite exige a conferência marcada. Mudança após a confirmação sem procedimento | Responsável técnico (G4) |
| GIFT-09 | IV | Cifrado, exclusão e chave testados. Sem exportação, RIPD, auditoria nem restauração de backup | Jurídico (G1, G2) |
| GIFT-10 | IV | `presentes` (320 px, axe). Faltam computador, leitor de tela, zoom e 3D em modo presente | QA manual; G7 |

## Guia da Loja (chave desligada, nada publicado)

| ID | Estado | Teste ou evidência; o que falta | Dono da pendência |
|---|---|---|---|
| REG-01 | IT | `guide_test.go`, `guia` | - |
| REG-02 | IV | `guia` (cartão no catálogo e nos custos). Editor de produto sem teste de tela; não há editor de fornecedor | Engenharia |
| REG-03 | IT | `content_test.go`, `guide_test.go` | - |
| REG-04 | IT | `content_test.go`, `guia` | Curadores (G5) |
| REG-05 | IV | Campos e link testados; não há conteúdo real | Curadores (G5) |
| REG-06 | IV | `guia`. Sem microanimação; tempo de leitura não medido | Dono do produto |
| REG-07 | IT | `guide_test.go`, `guia` | - |
| REG-08 | IV | Só alergênicos pendentes e versão nova; o domínio não sinaliza fornecedor ou receita | Engenharia |
| REG-09 | IT | `guide_test.go`, `guia` | - |
| REG-10 | IT | `guide_test.go`, testes de rotas | - |
| REG-11 | IV | `guia` (320 e 1280 px, axe). Faltam leitor de tela, zoom e rede lenta | QA manual |
| REG-12 | IT | `guide_test.go`, `guia` | - |
| REG-13 | IV | `guide_test.go`. Conclusão a partir do cartão não medida | Engenharia |
| REG-14 | IT | `content_test.go`, `guide_test.go` | - |
| REG-15 | IT | `guide_test.go` | - |
| REG-16 | IT | `guide_test.go` (só dentro do sistema) | - |

## Curadoria

| ID | Estado | Teste ou evidência; o que falta | Dono da pendência |
|---|---|---|---|
| GOV-01 | IV | `guide_test.go`, `guia`. Não guarda cópia do documento | Curadores (G5) |
| GOV-02 | IV | `content_test.go`. Exceções só em texto | Curadores (G5) |
| GOV-03 | IT | `content_test.go`, `guide_test.go` | - |
| GOV-04 | IT | `guide_test.go`, `guia`. Competência da pessoa não é verificável | Curadores (G5) |
| GOV-05 | IT | `guide_test.go` | - |
| GOV-06 | IT | `guide_test.go` | - |
| GOV-07 | BL | Sem cadência, responsáveis ou detecção de link quebrado | Curadores (G5) |
| GOV-08 | IT | `guide_test.go`, `guia` | - |
| GOV-09 | FE | Nenhuma IA no produto | - |
| GOV-10 | IT | `content_test.go`, `guide_test.go`, `guia`. O servidor não busca endereços | - |
| GOV-11 | IT | `guide_test.go`, `guia` | - |
| GOV-12 | IV | Auditoria testada; retenção do histórico sem prazo | Dono do produto; G2 |
| GOV-13 | IV | Registro manual de lacunas, sem teste próprio | Engenharia |
| GOV-14 | IV | Nota de mudança testada; vigência futura sem teste | Engenharia |
| GOV-15 | IV | Envio de relato testado; triagem pela tela não | Engenharia |

## Segurança e privacidade

| ID | Estado | Teste ou evidência; o que falta | Dono da pendência |
|---|---|---|---|
| SEC-01 | IV | Matriz em `revisao-de-seguranca.md`. Falta inventário de tratamento e revisão jurídica | Jurídico |
| SEC-02 | IV | Testes de RLS, rotas e autorização. Aberto A3 | Dono do produto (A3) |
| SEC-03 | IV | `phoneproof_test.go`, `account_space_test.go`. Abertos A2 e A3 | Dono do produto |
| SEC-04 | IV | `gift_test.go`. Texto é rascunho; M1 e M2 abertos | Jurídico (G1); dono do produto |
| SEC-05 | IV | Sem busca por @; risco de inferência (M5) | Segurança; G3 |
| SEC-06 | IT | `filter_test.go`, `gift_test.go`. Critérios sem validação sanitária | Responsável técnico (G4) |
| SEC-07 | IT | `guide_test.go`, `guia` | Curadores (G5) |
| SEC-08 | IV | Exclusão e retenção testadas. Faltam exportação, prazo do esquema `wa`, backups e incidentes | Dono do produto; G2 |

## QA

| ID | Estado | Teste ou evidência; o que falta | Dono da pendência |
|---|---|---|---|
| QA-01 | IV | `templates`, `ecossistema`. Faltam três paletas por modelo, logo presente, loja sem produto e SEO | Engenharia |
| QA-02 | IV | Suíte de montador, envio e agenda; `ecossistema`. Sem cotação concorrente e internet lenta | Engenharia |
| QA-03 | IV | `ecossistema`, `meu-espaco`, `conta`, `prova-whatsapp`. Sem rede lenta e endereço no perfil | Engenharia |
| QA-04 | IV | `presentes`, `gift_test.go`. Sem teste diferencial de inferência nem mudança posterior | Segurança; G3, G4 |
| QA-05 | IT | `guia`, `guide_test.go` (conteúdo sintético) | - |
| QA-06 | IV | axe, larguras, zoom emulado, movimento reduzido, teclado. Sem leitor de tela, aparelho real ou medição de desempenho | QA manual |
| QA-07 | IV | `make check`, suíte, testes negativos. Volta das migrações não ensaiada | Engenharia |
| QA-08 | IV | Este quadro e o texto do PR. Aceite humano pendente | Dono do produto |

## Contagem

| Estado | IDs |
|---|---|
| IT | 48 |
| IV | 44 |
| BL | 3 |
| FE | 2 |
| Total | 97 |
