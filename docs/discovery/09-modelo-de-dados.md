# Crie do Seu Jeito — Modelo de dados (discovery)

> **Parcialmente superado** por `12-decisoes-do-cliente.md`, que prevalece.

Data: 2026-12-07 · Status: proposta. PostgreSQL + Flyway (versões [VERIFICAR]). Fluxos em `08-arquitetura.md`. SQL ilustrativo; prazos são [PREMISSA].

## 1. Convenções

- `id uuid` aleatório. Tabelas tenant-scoped: `tenant_id uuid NOT NULL`, `PRIMARY KEY (id)`, `UNIQUE (tenant_id, id)`.
- **Toda FK entre tabelas tenant-scoped é composta:** `FOREIGN KEY (tenant_id, x_id) REFERENCES x (tenant_id, id)`. Assim o banco impede referência cruzada, que a RLS não verifica.
- Índices começam por `tenant_id`; toda FK tem índice.
- Dinheiro `bigint` em centavos, peso `integer` em gramas, percentual em pontos-base. Instantes `timestamptz`; dia de produção `date` no fuso da loja.
- Estados em `text` + `CHECK` (não `ENUM` nativo). `created_at`, `updated_at` em todas; `version int` nas editadas concorrentemente. Colunas padrão omitidas abaixo.
- Sem exclusão física de catálogo usado em pedido (`status = ARQUIVADA`). Sem `ON DELETE CASCADE` a partir de pedido.

**Marcas:** **R** = RLS habilitada e forçada · **G** = global, sem RLS, sem dado de negócio · **R+P** = RLS com policy adicional para `mc_platform`.

## 2. Papéis e RLS

| Papel | Uso | Direitos |
|---|---|---|
| `mc_owner` | Flyway | dono; não usado em runtime |
| `mc_app` | API | DML mínimo; `NOSUPERUSER NOBYPASSRLS` |
| `mc_platform` | Super Admin | tabelas de plataforma e métricas agregadas; sem acesso a clientes e pedidos |
| `mc_maintenance` | purga de retenção e encerramento | `DELETE` nas tabelas imutáveis, sempre por tenant |

Policy padrão conforme 05 §5.2 (`USING` e `WITH CHECK` sobre `current_setting('app.tenant_id', true)`). `order_revision`, `order_event` e `audit_log`: `mc_app` só `SELECT` e `INSERT`.

**Exceções explícitas** (lista permitida no teste de catálogo do banco, que exige RLS em toda outra tabela com `tenant_id`): `tenant`, `membership`, `staff_invite`, `link_route`, `outbox_event`, `scheduled_job`. São necessárias antes de existir contexto; guardam IDs, hashes e dados de acesso, nunca dados de cliente final.

## 3. Identidade, empresa e plataforma

```mermaid
erDiagram
  APP_USER ||--o{ MEMBERSHIP : tem
  TENANT ||--o{ MEMBERSHIP : possui
  TENANT ||--o{ STAFF_INVITE : convida
  TENANT ||--|| STORE_PROFILE : configura
  TENANT ||--|| SUBSCRIPTION : assina
  PLAN ||--o{ SUBSCRIPTION : define
  TENANT ||--o{ MEDIA_ASSET : envia
```

| Tabela | Marca | Colunas essenciais e regras |
|---|---|---|
| `app_user` | G | `email citext UNIQUE`, `password_hash`, `mfa_secret_enc`, `is_platform_admin bool`, `status`, `email_verified_at` |
| `mfa_recovery_code`, `password_reset` | G | `user_id`, `token_hash UNIQUE`, `expires_at`, `used_at` |
| `spring_session*` | G | esquema do Spring Session [VERIFICAR] |
| `tenant` | G | `slug UNIQUE`, `display_name`, `status` (PENDENTE, ATIVA, REJEITADA, SUSPENSA, ENCERRADA), `status_reason`, `timezone`, `currency char(3) default 'BRL'` |
| `membership` | G | `user_id`, `tenant_id`, `role` (OWNER, ATTENDANT, PRODUCTION), `status`; `UNIQUE (user_id, tenant_id)` |
| `staff_invite` | G | `tenant_id`, `email`, `role`, `token_hash UNIQUE`, `expires_at`, `used_at` |
| `store_profile` | R | `tenant_id UNIQUE`, endereço de retirada, `logo_media_id`, `hold_ttl_hours`, `min_response_hours`, `min_lead_hours`, `horizon_days`, `cutoff_time`, `quote_ttl_hours CHECK 1..168`, `link_ttl_days CHECK 1..30`, textos de política, `allergen_note_extra`, `instagram_username CHECK ~ '^[A-Za-z0-9._]{1,30}$'`, `instagram_enabled`, `instagram_label`, `instagram_placements text[]`, `catalog_revision int` |
| `plan` | G | `code UNIQUE`, `name`, limites (`otp_daily_cap`) |
| `subscription` | R+P | `tenant_id UNIQUE`, `plan_id`, `billing_status`, `notes` (R9: manual) |
| `media_asset` | R | `object_key UNIQUE`, `purpose`, `status` (QUARANTINE, PUBLISHED, REJECTED), `mime`, `bytes`, `width`, `height` |
| `tenant_daily_metric` | R+P | `tenant_id`, `day`, `metric`, `value`; `UNIQUE (tenant_id, day, metric)` |

A URL do Instagram é montada no servidor a partir do usuário (05 T13); não se armazena URL livre.

## 4. Catálogo e preço

```mermaid
erDiagram
  PRODUCT ||--o{ CAKE_SIZE : oferece
  PRODUCT ||--o{ SELECTION_GROUP : pergunta
  SELECTION_GROUP ||--o{ CATALOG_OPTION : contem
  CATALOG_OPTION ||--o{ OPTION_VARIANT : varia
  CATALOG_OPTION ||--o{ OPTION_ALLERGEN : declara
  CATALOG_OPTION ||--o{ COMPATIBILITY_RULE : origem
  PRICE_BOOK ||--o{ PRICE_RULE : contem
  CAKE_SIZE ||--o{ PRICE_RULE : precifica
  CATALOG_OPTION ||--o{ PRICE_RULE : precifica
  DELIVERY_ZONE ||--o{ PRICE_RULE : taxa
```

| Tabela | Marca | Colunas essenciais e regras |
|---|---|---|
| `product` | R | `name`, `status` (RASCUNHO, ATIVA, PAUSADA, ARQUIVADA) |
| `cake_size` | R | `product_id`, `label`, `shape_key CHECK IN ('round','square')`, dimensões, `height_class`, `sponge_layers`, `filling_layers`, `weight_nominal_g NOT NULL` (peso cobrado, R14), `weight_min_g`, `weight_max_g` (informativos, 08 AR-03; `min <= nominal <= max`), `servings_min/max`, `slice_note`, `lead_days`, `capacity_points CHECK >= 1`, `message_max_chars`, `status` |
| `cake_size_tier` | R | `size_id`, `position`; um registro no MVP (R8) |
| `selection_group` | R | `product_id`, `type` (MASSA, RECHEIO, COBERTURA, ACABAMENTO, COR, DECORACAO, TOPPER, MENSAGEM, ADICIONAL), `label`, `min_select`, `max_select` (`0 <= min <= max`), `position`; `UNIQUE (tenant_id, product_id, type)`. RECHEIO `max <= 2`, MASSA `= 1` (serviço) |
| `catalog_option` | R | `group_id`, `name`, `description`, `media_id`, `visual_key`, `color_key`, `visual_zone`, `lead_days`, `extra_points CHECK >= 0`, `allergen_review` (NAO_INFORMADO, REVISADO), `reviewed_by`, `reviewed_at`, `status` |
| `option_variant` | R | `option_id`, `name`, `visual_key`, `color_key`, `status` |
| `allergen` | G | lista controlada [VERIFICAR norma vigente] |
| `option_allergen` | R | `option_id`, `variant_id NULL`, `allergen_code`, `other_text`, `presence` (CONTEM, PODE_CONTER) |
| `compatibility_rule` | R | `source_option_id`, `kind` (EXCLUI, EXIGE, APENAS_TAMANHOS), `target_option_id` ou `target_size_id` (`CHECK` de exatamente um, coerente com `kind`), `customer_message` |
| `delivery_zone` | R | `name`, `active` |
| `price_book` | R | `version`, `status` (DRAFT, PUBLISHED, RETIRED), `variation_mode` (BY_ACTUAL_WEIGHT, FIXED_PRICE), `tolerance_bps CHECK 0..2000`, `policy_text`, `published_at`; `UNIQUE (tenant_id, version)` |
| `price_rule` | R | `price_book_id`, `type` (PER_KG, FIXED, PER_UNIT, DELIVERY_ZONE, ON_REQUEST), `size_id`/`option_id`/`zone_id` (exatamente um), `is_base bool`, `amount_cents CHECK >= 0` (nulo só em ON_REQUEST), `included_qty` |
| `quote` | R | `attendance_id`, `price_book_id`, `catalog_revision`, `engine_version`, `config_hash`, `config jsonb`, `lines jsonb`, `totals jsonb`, `total_cents`, `floor_cents`, `ceiling_cents`, `is_partial`, `expires_at`; sem `UPDATE` |

Índices-chave:
- `price_book`: `UNIQUE (tenant_id) WHERE status='PUBLISHED'` e outro para `DRAFT`.
- `price_rule`: `UNIQUE (tenant_id, price_book_id, size_id) WHERE is_base`; unicidade por alvo e tipo. A exigência de base única por tamanho ativo é validada na publicação. Se a base pode ser `FIXED` depende de 08 AR-02.
- Trigger bloqueia alterar ou apagar regra de livro que não esteja em `DRAFT`.
- Texto da mensagem **não** entra em `quote.config`; só o indicador de que existe.
- `quote.config` guarda `size_id` e o peso derivado dele no servidor (R14). Só há cotação de configuração completa; a prévia parcial (R16) não é persistida. `is_partial` refere-se apenas a itens `ON_REQUEST`.

## 5. Atendimento e agenda

```mermaid
erDiagram
  ATTENDANCE ||--|| LINK_ROUTE : roteia
  ATTENDANCE ||--o| ATTENDANCE_DRAFT : guarda
  ATTENDANCE ||--o{ OTP_CHALLENGE : verifica
  ATTENDANCE ||--o{ QUOTE : cota
  WEEKLY_SCHEDULE ||--o{ TIME_WINDOW : divide
  CAPACITY_DAY ||--o{ CAPACITY_RESERVATION : consome
  CAPACITY_DAY ||--o{ CAPACITY_SLOT : detalha
```

| Tabela | Marca | Colunas essenciais e regras |
|---|---|---|
| `attendance` | R | `origin` (SHOP_LINK; reservado para PUBLIC, R1), `status` (ATIVO, EM_USO, UTILIZADO, EXPIRADO, REVOGADO), `customer_name`, `expected_phone_e164`, `expires_at`, `revoked_at`, `phone_verified_at`, `verification_method` (SMS, MANUAL), `verified_by`, `created_by` |
| `link_route` | G | link `/{slug}/a#{token}` (R13); `token_hash bytea PK` (SHA-256), `tenant_id`, `attendance_id`; FK composta; regenerar substitui a linha |
| `attendance_draft` | R | `attendance_id UNIQUE`, `fulfillment jsonb`, `selections jsonb`, `message_text`, `notes`, `version` |
| `otp_challenge` | R | `attendance_id`, `channel`, `code_hmac`, `attempts CHECK <= 5`, `expires_at`, `consumed_at`; um ativo por atendimento (índice único parcial) |
| `rate_counter` | G | `scope` (PHONE, IP, TENANT, ATTENDANCE, PLATFORM), `key_hmac`, `window_start`, `count`; `PK (scope, key_hmac, window_start)`; incremento atômico por `UPSERT` |
| `weekly_schedule` | R | `weekday`, `mode` (PICKUP, DELIVERY), `open`, `capacity_points`; `UNIQUE (tenant_id, weekday, mode)`; os pontos do dia são compartilhados entre modalidades (usar o maior valor aberto) [PREMISSA] |
| `time_window` | R | `schedule_id`, `starts_at time`, `ends_at time` (`>` início), `max_orders NULL` |
| `date_exception` | R | `day`, `kind` (BLOCK, OVERRIDE), `capacity_points`, `windows jsonb`, `reason`; `UNIQUE (tenant_id, day, kind)`. Precedência: BLOCK > OVERRIDE > grade |
| `capacity_day` | R | `day`, `held_points`, `confirmed_points` (ambos `>= 0`); `UNIQUE (tenant_id, day)` |
| `capacity_slot` | R | `day`, `window_start`, `used_orders >= 0`; `UNIQUE (tenant_id, day, window_start)` |
| `capacity_reservation` | R | `day`, `window_start`, `order_id NULL`, `revision_no`, `kind` (BASE, PROPOSAL, BLOCK), `status` (HELD, CONFIRMED, RELEASED), `points >= 0`, `expires_at` (`NOT NULL` se HELD), `forced bool`, `force_reason` (`NOT NULL` se forced) |

Índices: `UNIQUE (tenant_id, order_id, kind) WHERE status <> 'RELEASED' AND order_id IS NOT NULL`; `(tenant_id, day) WHERE status='HELD'`.

## 6. Controle de capacidade (anti-overbooking)

O limite continua nas tabelas de configuração; `capacity_day` guarda apenas o consumo e serve de **ponto único de trava**.

```sql
INSERT INTO capacity_day (id, tenant_id, day) VALUES (:id, :t, :day)
  ON CONFLICT (tenant_id, day) DO NOTHING;
SELECT held_points, confirmed_points FROM capacity_day
 WHERE tenant_id = :t AND day = :day FOR UPDATE;
-- já com a trava: ler bloqueio/exceção/grade e validar
-- held + confirmed + :points <= limite efetivo (e max_orders da faixa)
-- então: UPDATE contadores; INSERT capacity_reservation; mesma transação do pedido
```

- Não há `CHECK (consumo <= limite)`: a loja pode forçar acima, com registro (01 §6.7). A garantia vem de **toda** escrita de consumo passar pelo serviço `scheduling`.
- Transições: confirmar move HELD → CONFIRMED; recusar, expirar ou cancelar marca RELEASED e decrementa uma única vez (`UPDATE ... WHERE status <> 'RELEASED'`). Em produção ou pronto, liberar é opção da loja.
- Proposta no mesmo dia: `PROPOSAL` segura só o excedente `max(0, novo − atual)`. Em outro dia, segura o total. No aceite, a anterior é liberada e a proposta assume o total como `BASE`.
- Troca de data trava os dois dias em ordem crescente.
- Reduzir capacidade não altera reservas; o painel mostra o conflito.
- Reconciliação diária compara contadores com a soma das reservas e apenas alerta.
- Aceite: N envios simultâneos para a última vaga geram exatamente 1 pré-reserva (RNF-06), inclusive quando `capacity_day` ainda não existe.

## 7. Pedido, snapshot e PII

```mermaid
erDiagram
  CUSTOMER ||--o{ CUSTOMER_ORDER : faz
  ATTENDANCE |o--o| CUSTOMER_ORDER : gera
  ATTENDANCE ||--o{ SUBMISSION_INTENT : aceita
  CUSTOMER_ORDER ||--|{ ORDER_REVISION : versiona
  ORDER_REVISION ||--o| REVISION_DECISION : recebe
  CUSTOMER_ORDER ||--o{ ORDER_EVENT : historico
  CUSTOMER_ORDER ||--o| ORDER_PII : dados
  CUSTOMER_ORDER ||--o| ORDER_DIETARY_NOTE : alergia
  CUSTOMER_ORDER ||--o{ DEPOSIT_NOTE : anota
```

| Tabela | Marca | Colunas essenciais e regras |
|---|---|---|
| `customer` | R, PII | `name`, `phone_e164`, `email`, `anonymized_at`; `UNIQUE (tenant_id, phone_e164)`. Sem identidade entre lojas |
| `submission_intent` | R, PII | R15: `attendance_id`, `quote_id`, `fulfillment jsonb`, `accepted_total_cents`, `accepted_ceiling_cents`, `acceptance jsonb` (textos e versões), `contact jsonb` (nome, endereço, mensagem, observação), `verification_code_hmac`, `status` (PENDING, SUBMITTED, FAILED, CANCELLED, EXPIRED), `failure_code`, `expires_at` (não além da cotação), `order_id NULL`; `UNIQUE (tenant_id, attendance_id) WHERE status='PENDING'` |
| `customer_order` | R | `protocol` (`UNIQUE (tenant_id, protocol)`, não sequencial), `customer_id`, `attendance_id NULL` (`UNIQUE (tenant_id, attendance_id)`), `source` (ONLINE, MANUAL), `status` (ENVIADO, AGUARDANDO_CLIENTE, CONFIRMADO, EM_PRODUCAO, PRONTO, CONCLUIDO, RECUSADO, EXPIRADO, CANCELADO), `current_revision_no`, `pending_revision_no`, `fulfillment_at`, `mode`, `hold_expires_at`, `confirmed_at`, `version` |
| `order_revision` | R, imutável | `order_id`, `revision_no`, `type` (ESTIMATE, CONFIRMED, CHANGE, FINAL), `snapshot jsonb`, `snapshot_hash`, `total_cents >= 0`, `floor_cents`, `ceiling_cents`, `final_weight_g`, `actor_type`, `actor_id`; `UNIQUE (tenant_id, order_id, revision_no)` |
| `revision_decision` | R | `order_id`, `revision_no UNIQUE por pedido`, `decision` (PENDING, ACCEPTED, REJECTED, LAPSED), `accepted_total_cents`, `channel` (CUSTOMER_PAGE, DECLARED_BY_SHOP), `expires_at`, `decided_at` |
| `order_event` | R, imutável | `order_id`, `from_status`, `to_status`, `actor_type`, `actor_id`, `reason`, `amount_cents`, `occurred_at` |
| `order_pii` | R, PII | `order_id UNIQUE`, `contact_name`, `phone_e164`, `email`, `address jsonb`, `message_text`, `notes`, `anonymized_at` |
| `order_dietary_note` | R, sensível | `attendance_id UNIQUE`, `order_id NULL` (preenchido no envio; permite a intenção de R15), `content_enc bytea`, `key_id`, `consent_version`, `consented_at`, `revoked_at`, `purge_after`. Criada, porém **desligada** por flag de plataforma até revisão jurídica (R7) |
| `deposit_note` | R | `order_id`, `amount_cents`, `received_on`, `received bool`; não altera total (R9) |

Índices: `customer_order (tenant_id, status, fulfillment_at)`, `(tenant_id, fulfillment_at)`, `(tenant_id, customer_id)`.

**Snapshot** (03 §5 e 02 §7): IDs e rótulos; tamanho com peso, porções, camadas, prazo e pontos; seleções, regras aplicadas, alergênicos exibidos e texto do aviso; linhas, totais, política e aceite; versões de catálogo, tabela, motor e registro visual; modalidade, data e rótulo da região; textos de política aceitos.
**Nunca no snapshot:** nome, telefone, e-mail, endereço, mensagem do bolo, observação, alergia, motivo em texto livre do cliente. O mesmo vale para `order_event.reason`, restrito a texto da loja sem dados pessoais (orientado na interface; tratar como potencialmente pessoal na eliminação).

`FINAL` acima do teto cria `revision_decision` PENDING sem mudar `status`; sem aceite, o valor devido é `ceiling_cents`.

## 8. Infraestrutura transacional

| Tabela | Marca | Colunas essenciais e regras |
|---|---|---|
| `idempotency_key` | R | `scope_id`, `key`, `request_hash`, `response_status`, `response_body jsonb` (sem PII), `expires_at`; `UNIQUE (tenant_id, scope_id, key)` |
| `outbox_event` | G | `tenant_id`, `type`, `aggregate_id`, `payload` só IDs, `status`, `attempts`, `next_attempt_at`, `locked_until`; índice parcial em pendentes |
| `scheduled_job` | G | `tenant_id`, `kind`, `ref_id`, `run_at`, `locked_until`, `done_at`; `UNIQUE (kind, ref_id) WHERE done_at IS NULL` |
| `notification_delivery` | R | `event_id`, `channel`, `recipient_ref`, `status`, `sent_at`; `UNIQUE (tenant_id, event_id, channel, recipient_ref)` |
| `panel_notification` | R | `type`, `ref_id`, `read_at` |
| `audit_log` | R+P | `tenant_id NULL`, `actor_type`, `actor_id`, `role`, `action`, `target_type`, `target_id`, `ip`, `request_id`, `reason`, `result`, `changes jsonb` sem PII. `INSERT` permite tenant nulo; leitura da loja só do próprio |
| `erasure_log` | G | `tenant_ref`, `entity`, `entity_id`, `executed_at`; só IDs, para reaplicar após restauração |

## 9. Retenção (todos [VERIFICAR] com jurídico; base em 05 §8.2)

| Dado | Prazo | Ação |
|---|---|---|
| `attendance_draft`, nome e telefone em `attendance`, cotações sem pedido | 30 dias após expirar o link | apagar |
| `order_pii` | 12 meses após a entrega (ou encerramento) | anonimizar |
| `customer` | quando não restar pedido com PII | anonimizar (telefone nulo; unicidade permite vários nulos) |
| `order_dietary_note` | 30 dias após a entrega ou na revogação; sem pedido, junto com o rascunho | apagar a linha |
| `order_revision`, `order_event` | prazo comercial/fiscal a definir | manter sem PII |
| `submission_intent` | `contact` apagado ao ser enviada; demais estados, 30 dias | limpar ou apagar |
| `otp_challenge` / `rate_counter` | 1 dia / 30 dias | apagar |
| `audit_log` | 12 meses | apagar por `mc_maintenance` |
| `idempotency_key`, outbox e jobs concluídos | 7 a 30 dias | apagar |
| Mídia em quarentena órfã | 24 h | apagar |
| Tenant ENCERRADO | 30 dias para exportar | eliminar, salvo o que tiver obrigação de guarda |

## 10. Ordem das migrações Flyway

Papéis e banco são criados antes, por script de bootstrap fora do Flyway. Cada migração entrega suas tabelas **já com constraints, índices, RLS e grants**; nunca "RLS depois".

| Versão | Conteúdo | Épico |
|---|---|---|
| V001 | extensões, função de tenant atual, funções de trigger | E1 |
| V002 | identidade, sessões, `tenant`, `membership`, convites | E1 |
| V003 | `audit_log`, `idempotency_key`, outbox, jobs | E1 |
| V004 | `store_profile`, `media_asset`, `plan`, `subscription`, métricas | E1, E2 |
| V005 | catálogo e `allergen` com carga de referência | E3 |
| V006 | `delivery_zone`, `price_book`, `price_rule` | E3 |
| V007 | agenda e capacidade (sem FK para pedido ainda) | E4 |
| V008 | atendimento, `link_route`, rascunho, OTP, contadores, `quote` | E5, E6 |
| V009 | cliente, intenção de envio, pedido, revisões, PII, alergia; FK de reserva para pedido | E7 |
| V010 | entregas e avisos, `erasure_log` | E8, E10 |

- Só para frente; mudanças em expandir/contrair. Backfill com `FORCE` ativo itera por tenant e confere contagens (05 §5.2).
- O template de catálogo (02 §8) é criado pela aplicação no onboarding, não por migração.
- Testes de migração: banco vazio e atualização a partir da versão anterior; teste de catálogo que exige RLS forçada e FK composta.

## 11. Pontos a validar

- 08 AR-02 (base fixa) e AR-03 (faixa de peso) alteram `cake_size` e `price_rule` antes de V005/V006.
- `customer` único por telefone junta pessoas que compartilham número; se for problema no piloto, remover a unicidade e permitir mesclar.
- Pontos diários compartilhados entre retirada e entrega: confirmar com confeiteiras.
- JSONB de snapshot precisa de campo `schemaVersion` e leitura compatível com versões antigas.

## 12. Ajustes pós-revisão (07 R17–R23, prevalecem sobre as seções acima)

| Tabela | Ajuste |
|---|---|
| `attendance` | separar `build_expires_at` e `access_expires_at` (R17) |
| `link_route` | regenerar para acompanhamento mantém o `attendance_id` (R18) |
| `submission_intent` | nova coluna `session_ref`; `phone_verified_at` é só histórico (R21) |
| `store_profile` | `whatsapp_e164`, `cover_media_id`, `brand_color` e derivadas, `about_text`, `city`, galeria (R20) |
| `tenant` | `suspension_kind` (BILLING, ABUSE) (R22) |
| `cake_size` | remover `weight_min_g`/`weight_max_g`; fica `weight_nominal_g` (R23) |
| `price_rule` | regra base pode ser `PER_KG` ou `FIXED` (R23) |
| `catalog_option` | `max_quantity` e `edible` (11, I12) |
