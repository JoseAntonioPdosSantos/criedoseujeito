# Crie do Seu Jeito — Arquitetura (discovery)

> **Parcialmente superado** por `12-decisoes-do-cliente.md`, que prevalece.

Data: 2026-12-07 · Status: proposta. Base: 01, 02, 03, 05 e 07 (07, R1–R16, prevalece). Dados em `09-modelo-de-dados.md`. Versões e capacidades de frameworks e fornecedores: [VERIFICAR] na data do scaffold. Números são [PREMISSA].

## 1. Contexto e contêineres

```mermaid
flowchart LR
  CL[Cliente no celular] --> MC[Crie do Seu Jeito]
  LJ[Confeiteira e equipe] --> MC
  SA[Super Admin] --> MC
  MC --> SMS[Provedor de SMS]
  MC --> EM[Provedor de e-mail]
  CL -. wa.me e Instagram em nova aba .-> EXT[WhatsApp e Instagram]
  LJ -. wa.me .-> EXT
```

```mermaid
flowchart TB
  B[Navegador] -->|HTTPS| RP[Proxy reverso e TLS]
  RP -->|páginas| WEB[Next.js]
  RP -->|/api| API[Spring Boot: HTTP, jobs e outbox no mesmo processo]
  WEB -->|SSR do perfil público| API
  API --> DB[(PostgreSQL com RLS)]
  API --> OBJ[(Storage compatível com S3)]
  B -->|upload por URL assinada| OBJ
  B -->|mídia publicada| MD[Domínio de mídia] --> OBJ
  API --> SMS[SMS]
  API --> EM[E-mail]
```

- Mesma origem para front e API (sem CORS). Super Admin em host próprio (`admin.<domínio>`), com cookie e cadeia de filtros próprios.
- Next.js não acessa o banco e não decide autorização; é apresentação e SSR.
- Um processo de API no MVP. Jobs usam lease no banco, então uma segunda instância não exige mudança de desenho. Sem Redis e sem broker.

## 2. Módulos

Os 13 módulos sugeridos viram 10, mais um núcleo compartilhado.

| Módulo | Absorve | Responsabilidade | Justificativa da fusão |
|---|---|---|---|
| `identity` | identity, membership | usuários, senha, MFA, sessão, papéis, convites | autorização sempre precisa dos dois juntos |
| `tenant` | tenant, social-profile, subscription | empresa, estados, identidade, políticas, Instagram, plano manual | Instagram e plano (R9) são poucos campos, sem regra própria |
| `catalog` | parte de cake-builder | tamanhos, grupos, opções, compatibilidade, alergênicos, chaves visuais, **validação de configuração** | compatibilidade é regra de catálogo |
| `pricing` | pricing | tabelas, motor puro, cotação | isolado por exigência de domínio |
| `scheduling` | booking, availability | agenda, antecedência, capacidade, reservas | reservar e consultar disputam os mesmos dados e travas |
| `attendance` | parte de cake-builder | link, sessão do cliente, OTP, rascunho | ciclo de vida único: o rascunho pertence ao atendimento |
| `ordering` | order | envio, estados, revisões, propostas, PII do pedido, clientes | |
| `notification` | notification | outbox, e-mail, avisos no painel | |
| `media` | (novo) | upload, reprocessamento, publicação | usado por `tenant` e `catalog` |
| `platform` | analytics, admin | aprovação, métricas agregadas, auditoria da plataforma | analytics no MVP é só contagem diária |
| `shared` | — | contexto de tenant, dinheiro/peso, erros, auditoria, idempotência, outbox e jobs (infra) | sem regra de negócio |

Reavaliar `subscription` como módulo quando houver cobrança automática. `cake-builder` continua existindo no **frontend** (estado, renderer, animação, validação de UX).

```mermaid
flowchart TD
  platform --> tenant
  platform --> identity
  ordering --> attendance
  ordering --> pricing
  ordering --> scheduling
  ordering --> catalog
  ordering --> tenant
  attendance --> catalog
  attendance --> tenant
  pricing --> catalog
  scheduling --> tenant
  catalog --> media
  tenant --> media
  tenant --> identity
  notification --> tenant
```

Todos podem depender de `shared`; setas inversas e ciclos são proibidos.
- `scheduling` não conhece o catálogo: recebe pontos e antecedência já calculados.
- `notification` consome eventos do outbox. Para obter destinatário declara uma porta que `ordering` implementa (inversão de dependência).
- `attendance` não depende de `ordering`: quem envia chama `attendance.markUsed()`.
- Cada módulo expõe um pacote `api` (interfaces, DTOs, eventos); o resto é interno. Nenhum módulo lê tabela de outro. Verificação na CI com Spring Modulith ou ArchUnit [VERIFICAR].

## 3. Repositório proposto

Monorepo. Nada será criado nesta fase.

```
criedoseujeito/
  apps/api/src/main/java/<pacote>/{shared,identity,tenant,catalog,...}/
          {api, application, domain, infra, web}
  apps/api/src/main/resources/db/migration/
  apps/web/src/{app/(public|cliente|painel|admin), features/, cake-builder/{state,renderer,motion,validation}, ui/}
  contracts/openapi.yaml            # fonte do cliente TypeScript gerado
  contracts/visual-registry.json    # chaves visuais versionadas, lidas por API e web (R10)
  infra/{compose, deploy, db-bootstrap}
  docs/
```

## 4. Autenticação, sessões e tenant

| Principal | Credencial | Sessão (Spring Session em PostgreSQL) | Origem do tenant | Rotas |
|---|---|---|---|---|
| Equipe | e-mail + senha, MFA opcional | opaca, 12 h ociosa / 14 d | membership ativa, revalidada a cada requisição | `/api/v1/shop/**` |
| Super Admin | senha + MFA obrigatório | 15 min / 8 h, host próprio | nenhum; datasource `mc_platform` | `/api/v1/platform/**` |
| Cliente C0 | token do link | até expirar o link | `link_route` pelo hash do token | `/api/v1/public/**` |
| Cliente C1 | C0 + telefone verificado | 30 min / 24 h | idem | envio e acompanhamento |
| Visitante | — | — | slug, só dados publicados | `/api/v1/public/shops/{slug}` |

- Cookies `__Host-`, `HttpOnly`, `Secure`, `SameSite=Lax`, nomes distintos por tipo; token anti-CSRF e checagem de `Origin` em toda mutação.
- Link: `/{slug}/a#{token}` (R13), trocado por `POST /public/sessions`; o fragmento não chega a logs nem a prévias.
- A sessão de cliente vale para um atendimento; abrir outro link a substitui, e o rascunho permanece no servidor.
- Verificação manual (R2, R3, R15): grava-se a intenção de envio aceita (§5.1), sem pedido e sem vaga. A confirmação pela loja faz o servidor enviar.
- O fallback manual concede C1 apenas à sessão que gerou o código exibido, nunca a qualquer portador do link.

**Propagação até o RLS**

```mermaid
sequenceDiagram
  participant F as Filtro de segurança
  participant C as TenantContext
  participant T as Gerenciador de transações
  participant P as PostgreSQL (mc_app)
  F->>F: autentica e resolve o tenant (nunca do request)
  F->>C: fixa tenant e ator para a requisição
  C->>T: abertura de transação
  T->>P: set_config('app.tenant_id', tenant, true)
  T->>P: consultas (Hibernate @TenantId filtra; RLS reforça)
  P-->>T: commit ou rollback descarta o valor
  F->>C: limpa no finally
```

Sem contexto, a policy não retorna linhas (falha fechada). OSIV desligado, autocommit proibido para dados de negócio, SQL nativo sob revisão. Jobs e eventos recebem o tenant explicitamente, uma transação por tenant. A API falha no boot se o papel de runtime for superusuário, dono ou tiver `BYPASSRLS`.

## 5. Envio do pedido

```mermaid
sequenceDiagram
  participant W as Web
  participant O as ordering
  participant S as scheduling
  participant D as PostgreSQL
  W->>O: POST /public/orders + Idempotency-Key {quoteId, total e teto aceitos, consentimentos}
  O->>S: expirar pré-reservas vencidas do dia (transações próprias)
  O->>D: BEGIN + app.tenant_id
  O->>D: INSERT idempotency_key ON CONFLICT DO NOTHING
  alt chave já concluída
    D-->>O: resposta armazenada
    O-->>W: mesma resposta (ou 409 se o hash do corpo difere)
  else chave nova
    O->>D: SELECT attendance FOR UPDATE
    O->>O: loja ATIVA, C1, link válido, telefone confere
    O->>O: cotação vigente, valores aceitos conferem, opções e regras válidas
    O->>S: reserve(dia, faixa, pontos, antecedência, expiresAt)
    S->>D: trava capacity_day (FOR UPDATE), confere limite, atualiza contadores
    alt sem vaga ou prazo
      S-->>O: SLOT_UNAVAILABLE
      O->>D: ROLLBACK (libera a chave)
      O-->>W: 409 com alternativas
    else ok
      O->>D: pedido, revisão 1 ESTIMATE, PII, reserva HELD, histórico
      O->>D: attendance UTILIZADO, outbox, job de expiração, auditoria
      O->>D: grava resposta na chave e COMMIT
      O-->>W: 201 protocolo, estado ENVIADO, holdExpiresAt
    end
  end
```

**Idempotência:** escopo `(tenant, atendimento, chave)`. O segundo envio simultâneo bloqueia no índice único até o primeiro terminar. Erro não é armazenado. Segunda barreira: um pedido por atendimento (índice único). O hash do corpo exclui o campo de alergia.

**Concorrência:** `READ COMMITTED` com trava de linha por dia; o limite efetivo é lido depois de obtida a trava. Ordem fixa de travas para evitar deadlock: atendimento ou pedido → dias em ordem crescente → faixas. Detalhe em 09 §6.

**Demais transições** usam trava na linha do pedido, conferência de estado e `version` (conflito = 409). Regras que a arquitetura impõe:
- Confirmar: pré-reserva não vencida; converte HELD em CONFIRMED. Se a capacidade foi reduzida depois, exige `force` com motivo. Item `ON_REQUEST` sem valor impede confirmação direta (gera proposta com aceite).
- Proposta (R6): nova revisão `CHANGE` + reserva `PROPOSAL`. Recusa ou expiração em pedido já confirmado volta a CONFIRMADO com a versão anterior intacta.
- Peso final: revisão `FINAL`. Acima do teto, a aprovação é um atributo da revisão, **sem** mudar o estado do pedido (não há EM_PRODUCAO → AGUARDANDO_CLIENTE); sem resposta, vale o teto.

### 5.1 Envio após verificação manual (R15)

1. Na revisão, o cliente aceita cotação, total, teto e políticas. A API grava `submission_intent` (PENDING, com prazo) e devolve o código para o `wa.me`. Nada ocupa agenda. Editar o rascunho cancela a intenção.
2. A loja confere o número remetente e confirma. `ordering` registra a verificação (auditada) e agenda o envio na mesma transação.
3. O servidor executa o **mesmo caso de uso** do diagrama acima, com o ID da intenção como chave de idempotência e o aceite guardado no lugar da sessão: revalida link, loja, cotação, preço, opções, antecedência e capacidade. A tentativa é imediata; o job cobre falha do processo.
4. Sucesso: pedido ENVIADO e intenção SUBMITTED. Falha de revalidação (vaga, prazo, cotação vencida, opção retirada): intenção FAILED com o código, sem pedido e sem trocar data ou valor. Loja e cliente (e-mail, se houver, ou `wa.me`) são avisados para refazer a revisão, já com o telefone verificado.

Nenhum estado novo de pedido. Como a cotação precisa estar vigente, o prazo de resposta da loja é limitado pela validade dela, informada ao cliente.

## 6. Expiração e jobs

- `expiresAt` da pré-reserva = menor entre (agora + prazo da loja) e (início da faixa − antecedência efetiva). Sem janela mínima de resposta, a data não é oferecida.
- Tabela `scheduled_job` (só IDs) lida a cada minuto com `FOR UPDATE SKIP LOCKED` e lease; cada item roda em transação própria com o tenant definido, relê o estado e não faz nada se já mudou.
- A verdade é o `expiresAt`: confirmar ou aceitar após o prazo falha mesmo que o job esteja atrasado.
- O envio executa antes a expiração pendente daquele dia, para um job parado não bloquear a agenda.
- Outros jobs: expiração de link e de proposta, purga por retenção, mídia órfã, métricas diárias, reconciliação de contadores de capacidade (alerta, sem correção silenciosa).

## 7. Notificações (outbox)

- O evento é gravado em `outbox_event` na mesma transação da mudança. Payload apenas com tipo e IDs; nunca PII ou alergia.
- Despachante: reserva lote com lease, abre transação com o tenant, resolve destinatário e template, envia, registra em `notification_delivery` (única por evento, canal e destinatário). Entrega ao menos uma vez; retentativa com recuo exponencial; após N falhas vai para estado morto com alerta.
- Canais: painel e e-mail para a loja; e-mail para o cliente se informado. `wa.me` é botão montado na tela, sem envio pelo servidor.
- OTP **não** passa pelo outbox: chamada síncrona, contadores confirmados antes de chamar o provedor, sem reenvio automático (05 §4.3). Interface `SmsSender` trocável, com implementação falsa fora de produção.

## 8. Mídia

- MVP: só a loja envia imagem (logo e catálogo); cliente não envia (R8).
- Fluxo: pedido de upload → URL assinada curta para o bucket de quarentena → conclusão → validação por conteúdo e limites → recodificação sem EXIF e geração de variantes → bucket publicado.
- Chaves `t/{tenantId}/{uuid}/{variante}`, imutáveis (cache longo). Quarentena privada; publicados servidos por domínio separado com `nosniff`. Isso diferencia, para conteúdo público, a URL assinada de leitura citada em 05 §7, que fica reservada a arquivos privados.
- Pedido não depende da foto: o snapshot guarda rótulos e chaves visuais.

## 9. Contratos REST

Base `/api/v1`. JSON em camelCase, centavos e gramas inteiros, ISO-8601 com offset. Listas com paginação por cursor (`?cursor=&limit=` → `items`, `nextCursor`). Mudança incompatível cria `/v2`. OpenAPI é o contrato e gera o cliente TypeScript. Os caminhos substituem os provisórios de 03 §8, para `admin` significar só Super Admin.

| Operação | Função |
|---|---|
| `POST /public/sessions` | troca token por sessão C0 |
| `GET /public/shops/{slug}` · `GET /public/catalog` | perfil; catálogo do atendimento com `catalogRevision` |
| `GET /public/availability?from&to&mode` | datas e faixas (indicativo) |
| `GET/PUT /public/draft` | rascunho com `version` |
| `POST /public/price-preview` · `POST /public/quotes` | prévia (com `clientSeq`, aceita incompleta) e cotação (exige completa) |
| `POST /public/verification/otp` · `/otp/confirm` · `/manual` | verificação; `/manual` grava a intenção de envio |
| `POST /public/orders` (Idempotency-Key) | envio |
| `GET /public/orders/current` · `POST .../cancel` | acompanhamento |
| `POST /public/orders/current/revisions/{n}/decision` | aceite ou recusa de revisão e total específicos |
| `/shop/auth/**`, `/shop/team`, `/shop/settings`, `/shop/media` | acesso e loja |
| `/shop/catalog/**`, `/shop/price-books/{id}/publish`, `/shop/price-books/{id}/simulate` | catálogo e preço |
| `/shop/schedule/**`, `/shop/capacity-blocks` | agenda |
| `/shop/attendances` (+ `/revoke`, `/regenerate`, `/confirm-phone`) | links |
| `GET/POST /shop/orders`; `POST /shop/orders/{id}/{confirm,decline,cancel,advance}`; `POST /shop/orders/{id}/revisions` | pedidos |
| `/shop/customers/{id}/{export,anonymize}` | titular |
| `/platform/tenants/{id}/{approve,reject,suspend,reactivate,close}`, `/platform/metrics`, `/platform/audit` | plataforma |

**Preço (R14, R16):** o navegador envia o `sizeId`, nunca o peso; o servidor deriva `requestedWeightG` do Tamanho. A prévia aceita configuração incompleta e responde `complete: false`, `missingGroups[]` e total rotulado como parcial, sem piso ou teto (sem Tamanho, não há linha base). Combinação inválida continua rejeitada. Cotação e envio exigem configuração completa.

**Erros** em `application/problem+json` (RFC 9457 [VERIFICAR suporte no Spring em uso]):

```json
{ "type": "about:blank", "title": "Data indisponível", "status": 409,
  "code": "SLOT_UNAVAILABLE", "requestId": "req_x",
  "errors": [ { "field": "fulfillment.at", "code": "CAPACITY_FULL" } ] }
```

| HTTP | `code` |
|---|---|
| 400 / 401 / 403 | `VALIDATION_ERROR` / `UNAUTHENTICATED`, `OTP_REQUIRED` / `FORBIDDEN` |
| 404 | `NOT_FOUND` (inclui recurso de outro tenant), `LINK_UNAVAILABLE` (inválido, expirado ou revogado: resposta única) |
| 409 | `SLOT_UNAVAILABLE`, `CATALOG_CHANGED`, `QUOTE_EXPIRED`, `REVISION_CONFLICT`, `INVALID_STATE`, `VERSION_CONFLICT`, `IDEMPOTENCY_KEY_REUSED`, `CAPACITY_CONFLICT` |
| 422 | `INVALID_COMBINATION`, `INCOMPLETE_CONFIGURATION`, `OPTION_UNAVAILABLE`, `PRICING_UNAVAILABLE`, `LEAD_TIME_VIOLATION` |
| 429 | `RATE_LIMITED` com `Retry-After` |

## 10. Observabilidade

- Logs JSON com `requestId`, `tenantId`, rota, ator (ID) e latência; lista de proibidos de 05 §9, com teste automatizado.
- Métricas (Micrometer [VERIFICAR]): latência da cotação (p95 até 800 ms, RNF-02), erros, `SLOT_UNAVAILABLE`, funil de 01 §8, OTP enviado x verificado e consumo do teto, atraso e mortos do outbox, atraso de jobs, divergência de capacidade, pool de conexões.
- Alertas: indisponibilidade, negação cross-tenant, pico de falha de link, teto de SMS, job parado, backup falho. Health checks separados de vida e prontidão. Rastreamento de erros com remoção de PII; sem session replay.

## 11. Ambientes, CI/CD e backup

| Ambiente | Características |
|---|---|
| local | Docker Compose: PostgreSQL com os mesmos papéis, storage compatível com S3 [VERIFICAR opção e licença], e-mail capturado, SMS falso |
| staging | igual a produção em escala mínima; só dados sintéticos; SMS com lista permitida |
| produção | banco gerenciado com PITR [PREMISSA], segredos em cofre do provedor, região a definir [VERIFICAR transferência internacional] |

**CI** (provedor a definir; o diretório ainda não é um repositório git): formatação e tipos → testes unitários → integração com PostgreSQL real como `mc_app` (Testcontainers [VERIFICAR]) → testes A x B e de concorrência → arquitetura de módulos → compatibilidade do OpenAPI → E2E mobile 360 px e acessibilidade → varredura de segredos e dependências → imagens versionadas.
**CD:** deploy automático em staging; produção com aprovação manual. Migrações como passo separado com `mc_owner`, só para frente, em expandir/contrair, para permitir voltar a imagem anterior.
**Backup:** diário + PITR, cifrado, retenção de 30 dias, cópia em conta ou região separada, storage versionado. Restauração testada antes do piloto e a cada trimestre; reaplicar o registro de exclusões após restaurar. RPO 15 min e RTO 4 h [PREMISSA]; disponibilidade 99,5% (RNF-11).

## 12. ADRs propostos

| ADR | Decisão | Alternativas descartadas |
|---|---|---|
| 0001 (existente) | Monólito modular | microserviços; serverless por função |
| 0002 | 10 módulos com dependências verificadas na CI | 13 módulos; pacotes por camada técnica |
| 0003 | Banco e schema compartilhados, `tenant_id` + FK composta + RLS | schema ou banco por tenant; só filtro na aplicação |
| 0004 | Mesma origem via proxy reverso | CORS entre domínios; BFF no Next.js |
| 0005 | Sessão opaca no PostgreSQL | JWT; Redis; provedor de identidade externo |
| 0006 | Token no fragmento e sessão C0/C1 | token no caminho; conta de cliente |
| 0007 | Capacidade por contador travado por dia + livro de reservas | `SERIALIZABLE` com retentativa; contar reservas sem trava; trava distribuída |
| 0008 | Outbox e jobs em tabelas do PostgreSQL | broker; `@Async` sem persistência; Quartz [VERIFICAR] |
| 0009 | Motor de preço só no servidor | duplicar em TypeScript; motor de regras genérico |
| 0010 | Snapshot em revisões JSONB imutáveis, PII à parte | referenciar catálogo vivo; versionar todo o catálogo |
| 0011 | Upload por URL assinada com quarentena | upload pela API; URL informada pela loja |
| 0012 | Registro versionado de chaves visuais em `contracts/` | SVG enviado pela loja; chaves só no frontend |

## 13. Decisões em aberto e riscos

| ID | Pergunta | Opções | Recomendação | O que muda no produto |
|---|---|---|---|---|
| AR-02 | Base por tamanho pode ser preço fixo? | (a) só `PER_KG` (03); (b) `PER_KG` ou `FIXED` | (b) | (a) obriga quem vende por tamanho a inventar preço por kg |
| AR-03 | R14 fixa o peso cobrado no Tamanho. E a faixa de peso mín–máx de 02? | (a) um peso declarado e faixa derivada da tolerância; (b) faixa declarada define piso e teto | (a) | uma só faixa na tela; muda o cadastro de tamanhos |
| AR-04 | Suporte da plataforma acessa dados da loja no MVP? (05 §3) | (a) não; (b) leitura temporária auditada | (a) | (b) adiciona tela, aviso, policy e testes |
| AR-05 | Papel Produção (05) além de dona e atendente (01)? | (a) dois expostos, três no modelo; (b) três | (a) | menos telas e testes no MVP |

**Riscos:** esquecer o contexto de tenant em job ou SQL nativo; tabelas globais de roteamento crescerem e receberem PII; processo único acumulando API, jobs e recodificação de imagem (memória); contadores de capacidade divergirem do livro de reservas; dependência de um provedor de SMS no caminho do envio.
