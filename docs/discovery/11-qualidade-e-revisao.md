# Crie do Seu Jeito — Qualidade e revisão cruzada (discovery)

> **Parcialmente superado** por `12-decisoes-do-cliente.md`, que prevalece.

Data: 2026-12-07 · Base: `docs/product/*`, discovery 01–10 (07 prevalece). Revisão só documental: não há código nem teste executado.
Gravidade: **B** bloqueia (resolver antes do épico ou migração afetada) · **I** importante (antes do piloto) · **M** menor.

## A. Revisão cruzada

Parecer: **não iniciar E4–E7 sem fechar os B**. Os principais buracos estão depois do envio (voltar ao pedido, responder, recomeçar) e em dados que telas exigem e o modelo não guarda.

### A.1 Bloqueadores

| ID | Achado (onde) | Correção proposta |
|---|---|---|
| B1 | **Cliente perde o acesso ao pedido.** Link vale 7 dias (1–30), "nunca além da data desejada" (05 §4.1); `attendance` tem um só `expires_at` (09 §5) e C0 dura até ele (08 §4). 01 §5.2 promete expirar "N dias após o evento", mas nada estende o prazo no envio. Proposta, aceite de peso e acompanhamento podem cair em `LINK_UNAVAILABLE`. | No envio, `expires_at` = data do evento + N dias; recalcular a cada troca de data. Separar validade para montar (`link_ttl_days`) da de acompanhar. |
| B2 | **Não há como devolver o cliente ao pedido.** 03 §6 e RF-25 mandam a loja/e-mail enviar o link, mas só o hash existe (09 `link_route`), o outbox leva só IDs (08 §7) e regerar invalida o anterior (05 §4.1). | "Gerar link de acompanhamento": novo token para o mesmo atendimento (exige C1), usado no `wa.me`. E-mail sem token, orientando a usar a conversa; ou guardar o token cifrado (decisão de segurança). |
| B3 | **Contato e endereço sem caminho no envio.** O corpo de `POST /public/orders` é `{quoteId, total, teto, consentimentos}` (08 §5); `attendance_draft` não tem nome, e-mail nem endereço (09 §5); `CakeConfiguration` (10 §2) e a revisão de 04 §5 não têm esses campos. `order_pii.address` e "e-mail se informado" (RF-25) ficam sem origem. Entrega fica impossível. | Etapa "contato e entrega" na revisão (tela, validação, campos no corpo do envio e em `/verification/manual`). Não devolver a C0 nem gravar no aparelho. |
| B4 | **WhatsApp da loja não existe no modelo.** R1 (perfil leva ao WhatsApp), R2 (fallback `wa.me`) e 06 §2 (mínimo para publicar) dependem dele; `store_profile` e `tenant` (09 §3) não têm o campo. Faltam também capa e cor (04 §3), texto/fotos e cidade do perfil (RF-26, 06 §2). | Acrescentar `whatsapp_e164`, `cover_media_id`, `brand_color` + derivadas, `about_text`, `city`, galeria; incluir no gate de publicação (V004). |
| B5 | **C1 manual "só na sessão que gerou o código" não é implementável** (08 §4, 10 §4): `submission_intent` não guarda a sessão e `phone_verified_at` é atributo do atendimento (09 §5, §7). Derivar C1 dele daria acesso a qualquer portador do link. | C1 é atributo da **sessão**; gravar `session_ref` na intenção; `phone_verified_at` serve só de histórico. Teste negativo com duas sessões. |
| B6 | **Loja suspensa: regras opostas.** 01 §5.3: a loja "ainda vê e conclui pedidos confirmados"; 05 §6: "equipe sem escrita" e links indisponíveis; 06 §6: "honrar atendimentos abertos". Com links mortos, o cliente não responde proposta; ENVIADO e AGUARDANDO_CLIENTE ficam sem regra, também em ENCERRADA. | Distinguir suspensão por cobrança (bloqueia só links/envios novos) de abuso (bloqueia tudo). Tabela de ações por estado; encerrar só sem pedido aberto ou cancelando com aviso. |

### A.2 Importantes: fluxo e estados

| ID | Achado (onde) | Correção proposta |
|---|---|---|
| I1 | RECUSADO/EXPIRADO é beco sem saída: o atendimento fica UTILIZADO e só gera um pedido (01 §5.2; 09 §7 `UNIQUE attendance_id`). O cliente precisa remontar do zero. | "Novo link com este rascunho" no painel, ou reabrir o atendimento (índice único só para pedidos abertos). |
| I2 | AGUARDANDO_CLIENTE não vai a CANCELADO nem permite retirar a proposta (01 §5.1). Em pedido já confirmado, a produção fica travada até expirar. | Adicionar "loja retira proposta" (volta ao estado anterior) e cancelamento por loja/cliente; limitar a validade da proposta ao início da produção. |
| I3 | Proposta no mesmo dia segura só o excedente (09 §6), mas o HELD original ainda tem `expires_at`; se expirar durante a proposta, libera o BASE e permite sobrevenda. | Ao criar a proposta, o BASE em HELD passa a vencer junto com ela. Teste de concorrência específico. |
| I4 | "Depois de confirmado, o cliente solicita cancelamento e a loja decide" (01 §5.1) não tem estado, tabela nem endpoint (08 §9 só tem `cancel`). | Evento `CANCEL_REQUESTED` com endpoint, ou declarar que é por WhatsApp e tirar do produto. |
| I5 | Quem usou o fallback manual não consegue C1 de novo (a rota `/manual` só grava intenção de envio). E o teto de 5 SMS **por atendimento** (05 §4.3) esgota com C1 de 30 min (05 §4.2). | Verificação manual também para acompanhamento; contador do atendimento separado antes/depois do envio, em janela de 24 h. |
| I6 | Telefone divergente: 04 §9 oferece "troca de número"; 05 §4.3 exige novo link; 01 §5.2 diz "loja corrigir (novo link)". Novo atendimento perde o rascunho (fere o critério de aceite). | Loja edita o telefone do **mesmo** atendimento (endpoint novo), revogando sessões e preservando o rascunho. |
| I7 | A tela "aguardando a loja" (10 §4) não tem endpoint: não há GET da intenção e `orders/current` ainda não existe. A tela de falha da intenção (08 §5.1) também. | `GET /public/verification/intent` com status e `failureCode`; fila de verificações no painel. |
| I8 | A data é escolhida sem tamanho e `GET /public/availability` não recebe pontos (08 §9). Um tamanho de 2 pontos só falha no envio. | Aceitar `sizeId`/opções na consulta e reavaliar ao mudar o tamanho. |

### A.3 Importantes: regras, dados e contratos

| ID | Achado (onde) | Correção proposta |
|---|---|---|
| I9 | 03 §6 "ajuste que só reduz aplica e notifica" permite trocar item sem aceite, contra R6 e 01 P4. | Sem aceite só redução **de valor** sem mudar itens, data ou modalidade. |
| I10 | Antecedência em horas corridas até a faixa (01 §6.2) x dias corridos (02 §6); o modelo mistura `min_lead_hours` e `lead_days` (09). O limite não é testável. | Uma unidade (horas, exibida em dias) e fórmula única no fuso da loja. |
| I11 | Mudar alergênico entre a cotação e o envio não tem regra explícita de novo aceite: preço é honrado (DP-03) e 08 §5 checa "opções e regras". | Alteração de alergênico/opção selecionada gera `CATALOG_CHANGED` e nova revisão pelo cliente. |
| I12 | `PER_UNIT` sem quantidade máxima por opção (09 `catalog_option`); a API aceitaria qualquer número. Falta também marcar item comestível, exigido pelo gate de alergênicos (02 §5). | `max_quantity` e `edible` em `catalog_option`. |
| I13 | Preço é imutável por versão (`price_book`, 09 §4), mas 04 §5 edita preço no cadastro da opção e "Salvar". Opção nova ativa fica sem preço (`PRICING_UNAVAILABLE`). 08 §9 só lista publicar/simular. | Definir UX de rascunho + "Publicar preços"; opção só ativa ao publicar; endpoints de rascunho, regras e zonas. |
| I14 | 04 §5 mostra "Valor final R$ ___" livre na confirmação; 03 só admite ajuste com motivo e valor final após pesagem. | Tela: estimativa + linha de ajuste com motivo; peso final em ação separada. |
| I15 | Rotas sem endpoint em 08 §9: listar/detalhar empresas, planos e cobrança (RF-04), listar clientes (`/painel/clientes`), `deposit_note` (R9), avisos do painel (RF-25), reenvio de empresa rejeitada. | Completar o contrato antes do OpenAPI. |
| I16 | Pedido de teste (06 §2) não tem campo e a loja PENDENTE não gera link; funil de 01 §8 e 06 §5 (abertura, etapas, Instagram) não tem ingestão nem tabela. | `is_test` e modo de pré-visualização; endpoint de eventos sem PII, ou reduzir o funil ao que o servidor já vê. |
| I17 | Pedido manual (RF-24, nasce CONFIRMADO) não define snapshot, itens livres, preço nem pontos; `order_revision` não tem tipo para ele. | Especificar esquema mínimo (descrição, valor, data, pontos, autor) com revisão `CONFIRMED`. |
| I18 | Matriz de 05 §6 dá preço final ao Atendimento "se delegado"; não há campo de delegação (09 `membership`). | Remover a delegação no MVP (só a dona). |

### A.4 Menores e texto superado (alinhar para não virar teste errado)

| ID | Item | Correção |
|---|---|---|
| M1 | 01 P4 define teto = estimado + % (360 → 396); 03 recalcula pelo peso (385,50). Vale 03 (R5). | Corrigir 01. |
| M2 | 03 §2, §8 e §10 caso 4 ainda tratam peso enviado, passo e `WEIGHT_OUT_OF_RANGE` (R14 eliminou); o exemplo usa "camada extra", que 02 §4 não permite. | Refazer caso e fixture. |
| M3 | 01 P1 (loja envia o código), P7 e §4.4 (`/a/{token}`); 05 e 06 ("pedido aguardando verificação", que não existe em 09); 06 GC-02 e `/{slug}` com "Montar meu bolo" (contra R1); 04 §8; DF-01/DF-02 de 10 já resolvidas por R14/R15. | Marcar como superados. |
| M4 | Estados do link: 05 §4.1 `ENVIADO` x 01/09 `EM_USO`, `UTILIZADO`. | Adotar 01/09. |
| M5 | Contratos divergem: `catalogVersion`/`catalogRevision`, `draftRev`/`version`, `at`/`slotStart`; tipo `Quote` (10) exige piso/teto, ausentes na prévia parcial (08 §9). | OpenAPI como fonte única. |
| M6 | Critério de aceite pede "editar URL" do Instagram; 05/09 guardam só o usuário. | UI aceita URL e normaliza; ajustar o texto. |
| M7 | `FINAL` acima do teto: sem prazo definido para o aceite; poderia ser aceito após a entrega. | Caducar (`LAPSED`) em CONCLUIDO. |
| M8 | `capacity_slot` não distingue modalidade, mas `max_orders` é por grade de modalidade (09 §5). | Incluir `mode` ou unificar janelas. |
| M9 | "Cake Studio" persiste em `docs/product` e `docs/design`. | Renomear após GC-08. |

**Abertas que travam migração:** AR-02 (base fixa) e AR-03 (faixa de peso) antes de V005/V006. Sem AR-03, a tela pode mostrar a faixa declarada do tamanho e outra derivada da tolerância.

## B. Estratégia de testes

### B.1 Pirâmide (proporções são [PREMISSA]; ferramentas [VERIFICAR] no scaffold)

| Camada | Cobre | Ferramentas |
|---|---|---|
| Unitário (~70%) | motor de preço, antecedência, validação, máquina de estados, `toVisual`, reducer | JUnit 5, AssertJ, jqwik (propriedades); Vitest, Testing Library |
| Integração (~20%) | RLS com `mc_app`, concorrência, idempotência, jobs, outbox, migrações | Testcontainers com PostgreSQL real; relógio injetável; SMS e e-mail falsos |
| Contrato | OpenAPI x implementação x cliente TS; manifesto visual x catálogo x renderer | validação de esquema e checagem de quebra |
| E2E (~10%) | jornadas dos três perfis, 360 px, Chromium e WebKit | Playwright, axe |
| Manual | webviews do WhatsApp/Instagram, TalkBack, VoiceOver, Android modesto | roteiro com evidência |

H2 não substitui PostgreSQL. Sem `sleep` em teste de concorrência: usar barreira para largada simultânea e repetir.

### B.2 Dados fictícios
- Fábricas por código, determinísticas, sem dados reais; staging só sintético.
- Lojas **A** e **B** completas e com nomes/slug parecidos; **C** suspensa; **D** pendente; fusos diferentes em A e B.
- Usuários por papel; atendimentos em cada estado; telefones de faixa de teste que o provedor falso aceita; nunca números reais.
- Catálogo [FICTÍCIO] de 02 §8 com preços do exemplo 03 §9 (sem camada extra); capacidade 6 pontos/dia; datas relativas ao relógio fixo.
- Textos hostis: HTML, emoji, nome longo, fórmula CSV.

### B.3 Testes críticos
Somam-se a 03 §10 (preço, 19 casos, ajustando M2) e 05 §10 (segurança, 16 casos).

| ID | Cenário e resultado esperado |
|---|---|
| QA-01 | 20 envios simultâneos para a última vaga, com e sem `capacity_day`: 1 sucesso, os demais `SLOT_UNAVAILABLE`, contadores = soma das reservas |
| QA-02 | Expiração concorrendo com confirmação; proposta no mesmo dia com hold vencendo (I3): nunca liberar duas vezes nem sobrevender |
| QA-03 | Mesma chave em paralelo, após timeout e com corpo diferente; duas chaves no mesmo atendimento: 1 pedido |
| QA-04 | Intenção manual: confirmação dupla, rascunho editado, cotação vencida, vaga perdida; segunda sessão do mesmo link não ganha C1 |
| QA-05 | Matriz de estados gerada: cada transição válida passa e **toda** inválida responde 409 sem efeito; todo estado não final tem saída |
| QA-06 | Antecedência e hold no limite exato, virada de dia, fuso da loja diferente do aparelho |
| QA-07 | Alterar catálogo, preço, política e alergênico não muda revisões gravadas (`snapshot_hash`) |
| QA-08 | Ciclo longo: enviar, avançar o relógio além de 30 dias, propor, cliente volta e aceita (B1, B2, I5) |
| QA-09 | A x B em **todo** endpoint, gerado do OpenAPI (endpoint sem caso falha a CI), incluindo tabelas sem RLS (`membership`, convites, jobs, outbox) |
| QA-10 | Instagram: nova aba com `noopener noreferrer`; voltar mantém etapa e escolhas, também com rede offline no instante do toque e em webview (manual) |
| QA-11 | Prévia muda em cada um dos cinco itens do aceite; regressão visual formato × vista × chave; chave desconhecida usa genérico |
| QA-12 | Reduced-motion, modo `lite`, teclado, leitor de tela, zoom 200%, 320 px |
| QA-13 | Rede lenta, offline, 429, 5xx e resposta fora de ordem: sem perder escolhas, sem preço velho como atual, CTA bloqueado |
| QA-14 | Upload (só loja): tipo falso, SVG, tamanho, EXIF, falha no meio e conclusão repetida |

### B.4 Gates de CI

| Gate | Quando | Reprova se |
|---|---|---|
| Formatação, tipos, unitários, arquitetura de módulos | cada PR | qualquer falha; cobertura de ramos < 90% em `pricing`, `scheduling` e estados [PREMISSA] |
| Integração, migrações, RLS (catálogo do banco), A x B, concorrência | cada PR | qualquer falha; **sem retentativa automática** |
| Contrato OpenAPI e manifesto visual | cada PR | quebra não versionada |
| E2E mobile essencial, axe, orçamento de bytes (10 §6) | cada PR | violação séria/crítica de axe ou estouro |
| Segredos e dependências | PR e diário | segredo; vulnerabilidade crítica com correção |
| E2E completo, regressão visual, restauração de backup | noturno / antes de release | falha sem defeito registrado |

Teste instável: corrigir ou isolar com defeito e prazo; nunca em preço, autorização, tenant ou capacidade. Pré-requisito: criar o repositório git (08 §11).

### B.5 Definição de pronto
1. Critérios de aceite escritos antes, com teste ligado a cada um (RF → critério → teste).
2. Gates verdes e evidência anexada (relatório da CI; capturas/vídeo em 360 px para UI). Inspeção visual sozinha não aprova.
3. Caminhos de erro, estado vazio e rede lenta tratados.
4. Endpoint novo com casos A x B e por papel; sem PII ou token em logs.
5. Acessibilidade e movimento reduzido verificados; OpenAPI, migrações e documentos atualizados.
6. Nenhum defeito S1/S2 aberto.

**Defeitos:** ID, severidade, ambiente/aparelho, passos, esperado x obtido, evidência sem PII, requisito afetado. S1 vazamento entre tenants, preço errado, sobrevenda, pedido perdido/duplicado ou exposição de dado (bloqueia release); S2 jornada interrompida sem contorno; S3 com contorno; S4 cosmético. Todo S1/S2 corrigido ganha teste de regressão.

**Pronto para o piloto:** B1–B6 decididos e testados, QA-01 a QA-14 verdes, matriz de webviews (10 S1) executada, restauração de backup comprovada. Textos legais seguem [VERIFICAR].
