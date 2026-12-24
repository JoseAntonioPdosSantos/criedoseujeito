# Arquitetura — confiança, segurança e reputação

Decisão: [0042](../decisions/0042-confianca-e-reputacao.md).

## Onde está o quê

| Parte | Código (`backend/internal`) |
|---|---|
| Catálogo CNAE 2.3, categorias comerciais e compatibilidade | `cnae` |
| Consulta de CNPJ (BrasilAPI, Serpro, cache e descanso após falhas) | `registry` |
| Motor de confiança e risco, cenários do simulador | `trust` |
| Códigos de contato, cofre (AES + HMAC), WhatsApp oficial | `verify` |
| Turnstile | `antiabuse` |
| Publicação, eventos, coleta de fatos, casos, auditoria, central | `safety` |
| Entrega, avaliações, listagens, moderação, selos | `reputation` |
| Rotas por área | `httpapi/{comum,usuario,loja,painel,admin}` |
| Esquema | `db/migrations/046_trust_and_reputation.sql` |

Telas: `apps/painel` (cadastro, `publicacao.js`, `reputacao`, onboarding), `apps/loja/avaliacoes.js`,
`apps/usuario/src/feedback.ts`, `apps/admin/central.*`.

## Estados

- **Conta:** criada (e-mail confirmado quando `MC_SIGNUP_CONFIRM_EMAIL=on`).
- **Publicação:** `PENDING` (falta item) → `READY` → `PUBLISHED`; `IN_REVIEW` (uma pessoa precisa olhar); `BLOCKED`.
  Separados da situação comercial (`tenant.status`), que já existia.
- **CNPJ:** situação da Receita, data da consulta e fonte; desatualizado após 35 dias; reconsulta a cada 30.
- **Entrega:** declarada pela loja; respondida pelo cliente (`RECEIVED`, `PROBLEM`, `NOT_RECEIVED`), com a evidência
  (`LINK`, `EMAIL`, `PHONE`).
- **Avaliação:** `PENDING`, `PUBLISHED`, `HIDDEN`, `REJECTED`.
- **Denúncia e caso:** aberto, em análise, aguardando, resolvido, arquivado, contestado, com controle de versão.

## O que uma publicação exige

CPF do responsável; celular confirmado quando há canal de envio (ou `MC_REQUIRE_PHONE=on`); e-mail confirmado quando a
confirmação está ligada; para PJ, o CNPJ. Vai para análise: CNPJ não consultado ou não ativo, CNPJ já usado em outra
loja, documento ligado a loja bloqueada e, só com `MC_TRUST_MODE=review`, faixa de risco alta.

Loja não publicada ou bloqueada não aparece na vitrine nem aceita pedidos (a condição está na consulta que abre o link e
na da vitrine). A dona continua vendo a prévia e gerenciando o que já existe; quem já pediu continua vendo os pedidos,
respondendo sobre a entrega e reclamando.

## Dados

Tabelas com `tenant_id` têm RLS forçado. `trust_event`, `trust_snapshot`, `trust_case`, `trust_audit` e
`cnae_override` são lidas e escritas pelo papel `mc_platform` (sem `BYPASSRLS`). `trust_audit` não tem permissão de
alterar nem apagar. `account_identity` é da pessoa, não da loja: CPF cifrado e marcado com HMAC da chave
`MC_LINK_KEY`.

## Eventos

`shop.signed_up`, `publication.requested`, `company.checked`, `contact.changed`, `catalog.published`, `order.created`,
`order.decided`, `delivery.declared`, `delivery.answered`, `review.sent`, `review.moderated`, `complaint.sent`,
`complaint.updated`, `reassess.requested`. Gravados com chave única na transação do fato, sem dado pessoal. O `worker`
reavalia as lojas com eventos pendentes; após 5 falhas o evento é separado (contado na central).

Visitas não são eventos: contam-se em `shop_visitor`, por uma marca que muda a cada dia.

## Regras

`trust.Assess` é a única função, usada pela avaliação real e pelo simulador. `PolicyVersion = 1`. Os pesos estão em
`trust/engine.go`. Faixas de risco: 0–24 normal, 25–49 monitorar, 50–74 revisar, 75+ prioridade; as duas últimas exigem
pelo menos um sinal forte.

## Papéis da central

`VIEWER` lê; `ANALYST` cuida de casos, denúncias, avaliações e reavaliação; `ADMIN` publica, bloqueia, registra
comprovações, encerra acessos e altera a compatibilidade CNAE. O papel está em `platform_admin.role` (padrão `ADMIN`
para quem já existia). Ainda não há comando para criar `ANALYST` ou `VIEWER`: altera-se a coluna no banco.

## Privacidade e retenção

Contato de reclamação apagado 90 dias após encerrar; códigos após 1 dia; visitas após 100 dias; eventos após 180 e
avaliações internas da central (snapshots) após 1 ano; comentário de entrega apagado e nome da avaliação anonimizado junto com o pedido.
Auditoria não é apagada. A base legal e os textos de Termos e Privacidade **precisam de revisão jurídica**.

## Operação e retorno

- A migração 046 só acrescenta. Lojas antigas ficam publicadas.
- Desligar a exigência: `MC_PUBLICATION_GATE=off` e reiniciar.
- Voltar o código: a versão anterior funciona com o esquema novo (colunas com valor padrão). **Atenção:** lojas criadas
  privadas ou bloqueadas apareceriam, pois o código antigo não lê `published` nem `blocked`.
- Correções de esquema são para frente (nova migração).

## Limites conhecidos

- Limites de tentativas ficam na memória de cada programa e zeram ao reiniciar.
- Não há provedor de prova de identidade: a comprovação é registrada à mão por um administrador.
- Sem WAF. Sem fotos nas avaliações. Sem exportação automática dos dados de quem tem loja.
