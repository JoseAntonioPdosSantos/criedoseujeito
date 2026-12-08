# Arquitetura de Referência

## Estilo

Monólito modular inicialmente. Separação por domínio, contratos
explícitos e dependências direcionadas para dentro do domínio/aplicação.

## Stack

Go, PostgreSQL com RLS, migrações SQL, Next.js, React, TypeScript, SVG/CSS/Framer Motion. Docker.
Object Storage para mídia. Redis somente se necessário.

## Módulos

identity, tenant, membership, catalog, cake-builder, pricing, booking,
availability, order, notification, social-profile, analytics,
subscription.

## Fronteiras importantes

-   Cake Builder não é o motor de preço.
-   Renderer não é fonte de verdade do pedido.
-   Pricing calcula no servidor e retorna cotação
    identificada/versionada.
-   Order guarda snapshot imutável de escolhas e preço.
-   Availability revalida capacidade em transação.
-   Social Profile pertence ao tenant.

## Dados

Toda tabela de negócio tenant-scoped inclui tenant_id, índices adequados
e proteção de acesso. Considerar PostgreSQL Row-Level Security como
defesa adicional, não substituta de autorização na aplicação.

## Integrações

WhatsApp: compartilhamento de link no MVP; API oficial posteriormente.
Instagram: link público de perfil configurável; não presumir API ou DM
automatizada.
