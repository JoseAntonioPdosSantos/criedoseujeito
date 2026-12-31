# Implantação, migração e retorno (decisão 0051)

## Pré-requisitos

- Backup do banco antes de migrar: a migração 052 não tem volta automática.
- PostgreSQL com a extensão `btree_gist` disponível.

## Ordem

1. `ferramentas migrate` (cria as tabelas e o catálogo inicial em preparação; não altera preço, limite ou
   assinatura existente; plano que já exista com o mesmo código fica como está).
2. `ferramentas contracts` — lista as lojas sem contrato, **sem gravar**. Confira a contagem e os preços.
3. `ferramentas contracts -apply` — abre os contratos, sem aceite e sem cobrança. Pode repetir.
4. Subir os serviços. O `worker` roda a rotina de hora em hora e **também** abre contratos que faltarem: para
   conferir antes, pare o worker entre os passos 1 e 3.

## Chaves (todas desligadas)

| Chave | Onde | Efeito |
|---|---|---|
| `paidContracting` | Regras comerciais | a dona contrata plano pago |
| `issueInvoices` | Regras comerciais | gera cobrança a cada renovação |
| `restrictLate` | Regras comerciais | restringe e encerra por atraso |
| `disableExcess` | Regras comerciais | desativa produtos além do limite |
| `MC_BILLING_SANDBOX_SECRET` | ambiente do serviço `painel` | liga o webhook de teste (16 caracteres ou mais) |

O `compose.app.yml` não repassa o segredo de sandbox: o webhook fica desligado no Docker.

## Webhook de teste

`POST /api/v1/public/billing/sandbox`, cabeçalho `X-Signature` = HMAC-SHA256 do corpo em hexadecimal:
`{"eventId","invoiceId","shopId","amountCents","currency":"BRL","status":"PAID"|"FAILED"}`. Não é um provedor real.

## Retorno

Os dados anteriores continuam em `subscription`; o código antigo ignora as tabelas novas. Para voltar: publicar a
versão anterior dos programas. Atenção: a versão anterior não conhece limites próprios (`subscription.limits`) nem
restrição, e voltaria a aplicar os da versão do plano. Para desfazer o esquema, restaure o backup.

## Acompanhar

- Registro do worker: `contracts sweep`, `contract sweep`, `contract notices`.
- Contratos → Visão geral: aceites pendentes, cobranças vencidas, renovações em 30 dias.
- `contract_event` com `PAYMENT_TO_RECONCILE`: pagamento a conciliar à mão.
