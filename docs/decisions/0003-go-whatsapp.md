# ADR 0003 --- Go no backend e WhatsApp não oficial

Status: Aceito (2026-12-07). Substitui a stack Java do ADR 0001; o monólito modular continua.

## Decisão

Backend em Go com PostgreSQL e RLS; telas em Next.js; WhatsApp via `whatsmeow`, como no Vorgan.

## Consequências

-   Reaproveita pareamento, tratamento de números e menu do Vorgan.
-   Sem custo de SMS.
-   O número da loja pode ser bloqueado pelo WhatsApp; é preciso envio manual como plano B.
-   Uma única instância mantém as sessões.

Detalhe: `docs/discovery/12-decisoes-do-cliente.md`.
