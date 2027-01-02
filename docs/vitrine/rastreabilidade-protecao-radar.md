# Rastreabilidade: proteção na produção e Radar (kit complementar, fases C0 a C3)

Decisão: [0079](../decisions/0079-lacunas-da-protecao-e-radar.md). O marketplace (C4, COMPL-09) não faz parte deste
trabalho. Tudo desligado por padrão; só dados sintéticos.

Estados: **OK** implementado e com teste automatizado; **PARCIAL** parte do pedido, com o que falta; **EXISTENTE**
já atendido por decisão anterior e não reavaliado item a item; **NÃO FEITO**; **GATE** depende de decisão ou
aprovação de pessoas. OK vale para o comportamento do programa, nunca para segurança alimentar ou conformidade legal.

A revisão independente (COMPL-08) **não foi feita**: quem implementou foi quem testou.

Testes: `protect_test.go`, `protect_gaps_test.go`, `regulatory_test.go`, `monitor_test.go`, `guide_test.go` (em
`backend/internal/httpapi`), `backend/internal/regmonitor/*_test.go`, `e2e/specs/espaco.spec.mjs` e `guia.spec.mjs`.

Conferência em 2027-01-01, na branch `feat/prontidao`, depois do último commit de código: `make web`; `make check`
(gofmt, vet e testes com `-race`) sem falha; `sh e2e/run.sh` completa com 258 testes aprovados e 1 pulado. Nada foi
publicado em ambiente em serviço.

## Proteção (PROD, COZ, COMP)

| ID | Estado | Evidência ou o que falta |
|---|---|---|
| PROD-01 | OK | Só com consentimento próprio; alerta mesmo sem o cardápio declarar (`TestKitchenWithoutAuthorisation`, `TestProtectionStaysAndAsksAgain`) |
| PROD-02 | PARCIAL | Dona e produção veem; atendimento, outra loja, comprador e anônimo não. Sem atribuição por turno ou unidade |
| PROD-03 | OK | Alerta com texto e símbolo, só em `/painel/cozinha`; "Reavaliação necessária"; listas dizem só que aguarda |
| PROD-04 | PARCIAL / GATE G4 | Aceite, entrega e assistente travados no servidor. Não há etapa de início de preparo |
| PROD-05 | PARCIAL / GATE | Mudança e retirada invalidam a revisão; trava contra concorrência. Sem roteiro de incidente aprovado nem aviso ativo à equipe |
| PROD-06 | PARCIAL | A impressão esconde o alerta; sem ficha de produção impressa restrita |
| PROD-07 | PARCIAL / GATE | Flags desligadas e testes sintéticos. Sem piloto nem revisão independente |
| COZ-01 | PARCIAL | Papéis e RLS testados; sem matriz por turno ou equipe |
| COZ-02 | OK | Alerta permanece depois da revisão; sem som, janela ou "livre de" |
| COZ-03 | PARCIAL / GATE G4 | Três conferências e versões vistas. Sem lote ou fornecedor; roteiro sem especialista |
| COZ-04 | PARCIAL | Ver PROD-04 e PROD-05 |
| COZ-05 | PARCIAL | Alternativa autenticada mantida; ficha impressa não feita |
| COZ-06 | NÃO FEITO | Sem notificação interna nem troca de turno; a situação aparece no painel |
| COMP-01 | PARCIAL / GATE G2 | Finalidades separadas; não é por loja |
| COMP-02 | PARCIAL / GATE G1 | Opção própria, sem pré-marca, retirável (também com a função desligada). Texto provisório, sem revisão jurídica |
| COMP-03 | OK | Só códigos e "há outra", cifrados e presos ao pedido; nada em listas, MCP ou e-mail |
| COMP-04 | OK | Comprador recebe estado neutro; recado de recusa descartado; conta do comprador sem dado de cozinha. Inferência por comparação continua possível (0062) |
| COMP-05 | PARCIAL / GATE G1/G2 | Retirada antes e depois da confirmação; apagamento em 30 dias, prazo não definido em lei ou pelo dono |
| COMP-06 | PARCIAL | Registro de acesso e de revisão; a cópia dos dados não lista as lojas que receberam o aviso |

## Radar (RAD, MON, IMP, EDR)

| ID | Estado | Evidência ou o que falta |
|---|---|---|
| RAD-01 | OK | Na curadoria da plataforma; loja e anônimo recebem 401 |
| RAD-02 | PARCIAL | Da observação à proposta, auditado. Não cria tarefa de tópico no Guia |
| RAD-03 | PARCIAL / GATE G5 | Lista de fontes federais e lacuna local declarada; nenhuma coberta de fato |
| RAD-04 | PARCIAL | Diária, fuso de São Paulo, repetição de falha. Sem janela configurável |
| RAD-05 | OK | Observação, dossiê por regras, decisão, proposta, aprovação e aplicação separados |
| RAD-06 | OK | Cobertura, execuções, fila, dossiê e diferença |
| RAD-07 | PARCIAL | Só no painel; sem aviso ativo nem escalonamento |
| RAD-08 | OK | Papel do banco da plataforma e funções editoriais conferidas no servidor |
| RAD-09 | PARCIAL | Texto tratado como dado, limites de tamanho; sem leitor de rede nem de PDF/XML |
| RAD-10 | PARCIAL | Tópicos candidatos por endereço; retirada é a do Guia |
| RAD-11 | OK | Desligado; `ferramentas switch guide-monitor off` |
| RAD-12 | PARCIAL | Últimas execuções e tentativas; sem indicadores de tempo |
| RAD-13 | PARCIAL | Estados em texto; verificação automática no navegador apenas a da curadoria |
| RAD-14 | OK | "Não monitorada", "parcial", "sem leitura válida"; vazio não vira "nada mudou" |
| MON-01 | OK | Mesmo worker e fuso existentes |
| MON-02 | PARCIAL | Manual só pela linha de comando, sem justificativa registrada |
| MON-03 | OK | Trava consultiva; `TestTheDailyRunHappensOnceADayAndObeysTheSwitches` |
| MON-04 | PARCIAL | Tentativa e sucesso por fonte; sem janela ou edição |
| MON-05 | NÃO FEITO | Sem cursor: cada leitura relê os arquivos |
| MON-06 | PARCIAL | Endereço, título, texto (até 20 mil), resumo, data declarada; sem arquivo original |
| MON-07 | PARCIAL | Diferença por frases; espaços normalizados; sem versão do normalizador |
| MON-08 | PARCIAL | Por endereço e conteúdo, não pela identidade oficial do ato |
| MON-09 | PARCIAL | Tentativas com espera e disjuntor; sem variação aleatória nem Retry-After (não há rede) |
| MON-10 | NÃO SE APLICA / GATE G5 | Sem leitor de rede; endereços registrados passam pela lista de permitidos |
| MON-11 | PARCIAL | Só JSON com limite; sem XML, ZIP ou PDF |
| MON-12 | OK | Registro idempotente; o monitor não publica |
| MON-13 | PARCIAL | Ver RAD-12 |
| MON-14 | OK | Arquivos de teste, sem internet |
| IMP-01 | OK | Um dossiê por versão observada |
| IMP-02 | NÃO FEITO / GATE G5 | Não busca fonte primária |
| IMP-03 | PARCIAL | Natureza sugerida por palavras; nunca conclui vigência |
| IMP-04 | PARCIAL | Só tópicos publicados com fonte do mesmo endereço |
| IMP-05 | EXISTENTE | Simulação de impacto nos cardápios (0069) |
| IMP-06 | PARCIAL | Dossiê com método, diferença, sinais e perguntas; sem evidência por alegação |
| IMP-07 | NÃO SE APLICA | Não há IA |
| IMP-08 | OK | Texto limpo no registro e mostrado como texto |
| IMP-09 | OK | Prioridade com os motivos (`TestTheRulesPointAndDoNotConclude`) |
| IMP-10 | OK | Confirmar, devolver ou descartar, com motivo e auditoria (`TestRadarFromFixtureToProposal`) |
| IMP-11 | PARCIAL | Alimenta a proposta de mudança; não abre rascunho de tópico |
| IMP-12 | OK | Funciona sem fornecedor |
| EDR-01 | OK | Mesma curadoria |
| EDR-02 | PARCIAL | Proposta preenchida a partir do dossiê; sem diferença sobre a versão publicada |
| EDR-03 | PARCIAL | Mudança: três pessoas diferentes. Tópicos do Guia: uma pessoa com os dois papéis pode dar as duas revisões |
| EDR-04 | PARCIAL / GATE G5 | Mudança tem só revisão técnica |
| EDR-05 a EDR-07 | EXISTENTE | Guia (0059) |
| EDR-08 | OK | Versões imutáveis (0059); aplicação recusa evidência superada |
| EDR-09 e EDR-10 | EXISTENTE | Retirada, validade e restauração (0059); desfazer mudança (0069) |
| EDR-11 | PARCIAL | Aviso curto aos donos; sem direcionar por atividade |
| EDR-12 e EDR-13 | EXISTENTE | Guia só na gestão; nada altera catálogo (`TestRegulatoryChange`) |
| EDR-14 | PARCIAL | Auditoria por etapa; sem relatório da cadeia completa |
| EDR-15 | PARCIAL | Botões conforme a função; sem lista de conferência de evidências nem confirmação extra |
