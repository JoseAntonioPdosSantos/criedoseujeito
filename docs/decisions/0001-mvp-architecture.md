# ADR 0001 --- Monólito Modular para o MVP

Status: Proposto. Stack do backend substituída pelo ADR 0003 (Go).

## Contexto

O produto precisa validar experiência, precificação, catálogo e pedidos
com custo operacional controlado.

## Decisão

Adotar monólito modular Java/Spring Boot, PostgreSQL e frontend Next.js.
Renderer visual em SVG modular + CSS/Framer Motion.

## Consequências

-   Menor complexidade operacional.
-   Transações mais simples para pedido e capacidade.
-   Limites de domínio explícitos facilitam extração futura.
-   Não iniciar com microserviços ou 3D complexo.
