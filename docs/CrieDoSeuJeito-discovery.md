# Crie do Seu Jeito — Discovery consolidado

**Seu bolo. Sua criação. Sua experiência.**

2026-12-07 · Status: **proposta para aprovação**. Etapas 1 e 2 implementadas.
Este é o ponto de entrada; o detalhe está em `discovery/`. Em conflito, vale `discovery/12-decisoes-do-cliente.md`, depois `07-reconciliacao.md`.
Primeira loja: **Primeiro Pedaço**.
Nada foi validado com confeiteiras, em aparelhos ou com apoio jurídico. Os diagramas Mermaid não foram renderizados.

## 1. Produto no MVP

- **Cliente:** escreve no WhatsApp da loja, recebe pelo menu o link pessoal, escolhe data, monta o bolo, pode anexar fotos de referência e envia. Sem cadastro, código ou pagamento.
- **Confeiteira:** conecta o WhatsApp por QR, monta o menu de atendimento, cuida de catálogo, preços, agenda, pedidos e Instagram.
- **Super Admin:** aprova, suspende e acompanha empresas.
- **Escopo:** um bolo por pedido, até 3 andares, redondo ou quadrado, sabores por andar, até 3 fotos de referência.
- **Fora:** pagamento online, API oficial do WhatsApp, SMS, cobrança automática de assinatura, outros formatos.

## 2. Arquitetura (detalhe: `discovery/12` §2–3; `08` para tenant, envio e capacidade)

```mermaid
flowchart LR
  WA[WhatsApp] <--> API
  B[Navegador] --> RP[Proxy reverso]
  RP --> WEB[Next.js]
  RP -->|/api| API[Go: HTTP, chat, jobs, outbox]
  API --> DB[(PostgreSQL com RLS)]
  API --> S3[(Storage S3)]
```

Monólito modular, uma instância de API, sem Redis e sem broker.

| Módulo | Responsabilidade |
|---|---|
| `identity` | usuários, MFA, sessões, papéis |
| `tenant` | empresa, perfil, políticas, Instagram, plano |
| `chat` | sessão de WhatsApp por loja e menu configurável |
| `catalog` | tamanhos, andares, opções, compatibilidade, alergênicos |
| `pricing` | tabelas versionadas, motor puro, cotação |
| `scheduling` | agenda, antecedência, capacidade |
| `attendance` | link pessoal, sessão do cliente, rascunho |
| `ordering` | envio, estados, revisões, propostas |
| `notification`, `media`, `platform` | avisos; imagens; Super Admin |

Pontos que sustentam o resto:

- **Tenant** vem da sessão ou do link, é aplicado por transação, reforçado por RLS forçada e FKs compostas com `tenant_id`.
- **Link:** `/{slug}/a#{token}`, um por loja e telefone; no banco, hash para busca e token cifrado para reenvio. Expira e pode ser revogado.
- **Preço:** só o servidor calcula. O desenho muda na hora; o preço exibido é o último confirmado pelo servidor.
- **Envio:** idempotente, com trava por dia de produção, para dois pedidos não ocuparem a última vaga.
- **Configurador:** estado, validação, renderer, animação e preço separados. SVG por camadas, com vista em corte para massa e recheio.

## 3. Modelo de dados (detalhe: `discovery/09`)

```mermaid
erDiagram
  TENANT ||--|| STORE_PROFILE : configura
  TENANT ||--o{ PRODUCT : oferece
  PRODUCT ||--o{ CAKE_SIZE : tamanhos
  PRODUCT ||--o{ SELECTION_GROUP : grupos
  SELECTION_GROUP ||--o{ CATALOG_OPTION : opcoes
  TENANT ||--o{ PRICE_BOOK : versiona
  PRICE_BOOK ||--o{ PRICE_RULE : regras
  TENANT ||--o{ ATTENDANCE : gera
  ATTENDANCE ||--o| ATTENDANCE_DRAFT : rascunho
  ATTENDANCE ||--o{ QUOTE : cota
  ATTENDANCE |o--o{ CUSTOMER_ORDER : gera
  CUSTOMER_ORDER ||--o{ ORDER_REFERENCE_MEDIA : fotos
  CAKE_SIZE ||--|{ CAKE_SIZE_TIER : andares
  CUSTOMER_ORDER ||--|{ ORDER_REVISION : snapshots
  CUSTOMER_ORDER ||--o| ORDER_PII : dados_pessoais
  TENANT ||--o{ CAPACITY_DAY : agenda
  CAPACITY_DAY ||--o{ CAPACITY_RESERVATION : consome
```

- Dinheiro em centavos, peso em gramas.
- `order_revision` é imutável (estimativa, confirmação, alteração, final) e não contém dado pessoal.
- Dados pessoais ficam à parte, para poderem ser apagados sem destruir o histórico.
- Migrações em ordem, cada uma já com RLS. Sai tudo o que era de OTP (`12` §4).

## 4. Fluxos de navegação (detalhe: `discovery/01` §5; `12` §3–4)

```mermaid
flowchart TD
  A[Cliente escreve no WhatsApp] --> M[Menu da loja]
  M -- fazer pedido --> B[Recebe o link pessoal]
  M -- falar com a confeiteira --> H2[Robô pausa]
  B --> C[Data e modalidade]
  C --> D[Montagem: andares, sabores, cobertura, decoração, fotos]
  D --> E[Revisão, contato e aceite]
  E --> G{Revalidação}
  G -- data indisponível --> C
  G -- preço ou item mudou --> E
  G -- ok --> H[Protocolo, pré-reserva e aviso no WhatsApp]
  H --> I{Confeiteira}
  I -- confirma --> J[Produção, pronto, concluído]
  I -- propõe --> K[Cliente aceita ou recusa]
  I -- recusa ou expira --> L[Vaga liberada]
  K -- aceita --> J
```

- **Confeiteira:** cadastro → aprovação → conectar WhatsApp → menu, catálogo, preço e agenda → tratar pedidos.
- **Super Admin:** login com MFA → fila de aprovação → empresas, planos, métricas, auditoria.
- **Pedido:** `ENVIADO → CONFIRMADO → EM_PRODUCAO → PRONTO → CONCLUIDO`, com `AGUARDANDO_CLIENTE`, `RECUSADO`, `EXPIRADO` e `CANCELADO`.
- Se uma proposta sobre pedido já confirmado for recusada ou expirar, vale a versão confirmada.

## 5. Design system (detalhe e wireframes: `discovery/04`)

| Papel | Cor |
|---|---|
| Marfim (fundo) / creme (palco do bolo) | `#FBF7F0` / `#F4ECDF` |
| Cacau (texto) / taupe | `#2E1E17` / `#6B574C` |
| Rosa queimado (ação) | `#9E4A52` |
| Dourado (só ornamento) | `#B08D4F` |

- Fraunces nos títulos, Inter na interface. Base 360 px, alvos de 44 px, WCAG 2.2 AA como meta.
- A confeiteira personaliza logo, capa e uma cor; o servidor ajusta a cor se o contraste falhar.
- A marca da loja domina a tela do cliente; "feito com Crie do Seu Jeito" fica discreto.
- Linguagem: "estimativa", "ainda não confirmado", "ilustração".

## 6. Plano de implementação (em entregas pequenas)

| Etapa | Entrega | Pronta quando |
|---|---|---|
| **1. Fundação** ✔ 2026-12-08 | git, CI, API em Go, PostgreSQL com RLS, login, comando que cria a loja | testes loja A × loja B negam acesso |
| **2. WhatsApp** (código pronto 2026-12-08, falta teste com celular) | QR, menu configurável, link pessoal | cliente de teste recebe o link e o recebe de novo |
| **3. Catálogo e preço** (pronta com dados fictícios 2026-12-08; ver `discovery/13`) | andares, opções, os dois modelos de preço | uma tabela real da Primeiro Pedaço calcula certo |
| **4. Configurador** (desenho e data prontos 2026-12-08, faltam as fotos) | desenho do bolo, data, fotos de referência | jornada completa em 360 px |
| **5. Pedido e agenda** (envio, confirmação e avisos 2026-12-08; ver decisão 0006) | envio, confirmação, proposta, avisos | sem sobrevenda nem pedido duplicado |
| **6. Painel e plataforma** | operação diária, Instagram, Super Admin | critérios de aceite de `01` §7 |
| **7. Piloto** | hospedagem, privacidade, backup | restauração testada; textos revisados |

A cada etapa a especificação afetada é fechada (inclusive os itens importantes de `11`) antes do código. Sem prazo estimado.

Testes, gates de CI e definição de pronto: `discovery/11` parte B.

## 7. Riscos principais

| Risco | Resposta |
|---|---|
| WhatsApp bloquear o número da loja (conexão não oficial) | só responder quem escreveu; sem disparos; envio manual como plano B |
| Robô atrapalhar conversas pessoais da loja | ignorar grupos; pausar quando a loja responder |
| Link repassado a outra pessoa | avisos no WhatsApp do titular; expiração e revogação |
| Preço real não caber no modelo | validar com a tabela da Primeiro Pedaço antes da etapa 3 |
| Andares e fotos ampliam o escopo | limites de 3; entram desde o modelo de dados |
| Desenho não representar decoração elaborada | foto de referência e aviso de ilustração |
| Cadastro de catálogo trabalhoso | modelo inicial pronto |
| Acesso cruzado entre lojas | RLS, FK composta, testes A × B |
| Alergênico errado; direito do consumidor; LGPD | revisão obrigatória, avisos claros, parecer antes do piloto |
| Nome "Crie do Seu Jeito" não verificado | checar INPI, domínio e redes |

## 8. O que ainda falta de você

1. Tabela real da Primeiro Pedaço antes do piloto (até lá, `product/catalogo-ficticio.json`).
2. Onde hospedar (um servidor seu, como o do Vorgan, ou nuvem).

Seguem como recomendação, até você dizer o contrário: campo de alergia do cliente desligado até parecer jurídico; suspensão por cobrança bloqueia só o que é novo; assinatura cobrada fora da plataforma.

## Índice

`discovery/` 01 produto · 02 domínio · 03 precificação · 04 design · 05 segurança e LGPD · 06 comercial · 07 reconciliação · 08 arquitetura · 09 modelo de dados · 10 frontend · 11 qualidade e revisão · **12 decisões do cliente** · 13 catálogo e preço

Os documentos antigos em `product/`, `design/` e `architecture/` não foram alterados e ainda usam "Cake Studio".
