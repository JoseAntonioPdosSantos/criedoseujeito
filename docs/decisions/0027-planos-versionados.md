# 0027 — Planos versionados e limites por plano

Status: aceita (2026-12-16)

Contexto: os limites de produtos e fotos estavam fixos no código (100 e 120). Eles devem vir do plano de cada cliente, e os planos mudam em campanhas e ao longo do ano.

## Decisões

- **Planos** (`plan`) e **versões** (`plan_version`) são tabelas globais (migração 024) e **toda a regra fica no código Go** (`internal/plans`): versão seguinte, plano aberto ou fechado, entrada em plano, plano padrão. O banco só guarda dados e permissões. Exceções que não carregam regra: `signup_shop` (já existia e continua criando loja e dono; agora recebe a versão do plano já escolhida pelo código) e `admin_write_subscription` (só grava a assinatura que o código decidiu, porque o papel da API não escreve em `subscription` direto). Cada versão tem nome, descrição, valor, limites (`maxProducts`, `maxProductPhotos`), **início** e **fim opcional**.
- **Editar um plano cria a versão seguinte.** Quem já está no plano continua na versão que assinou; só quem entra depois recebe a nova. Mover uma empresa para a versão atual é um ato explícito do administrador ("Passar para a atual").
- **Quem pode entrar num plano:** ele precisa estar **ativo** e a versão atual precisa estar **dentro da vigência** (início já passou e o fim, se houver, não). Fechar o plano (`active = false`) ou passar da data de fim **só fecha para novos clientes**; quem já está nele fica. Para tirar alguém, o administrador troca o plano da empresa. Sem data de fim, o plano fica aberto enquanto estiver ativo.
- **Plano de quem se cadastra:** `defaultPlan` do molde `shop` (ADR 0025), validado como plano aberto. A assinatura nova é criada por `new_subscription`, usada pelo cadastro público e pelo cadastro feito pelo administrador. Migração cria o plano `inicial` (100 produtos, 120 com foto) e passa todas as empresas para ele.
- **Limites na prática:**
  - Salvar o catálogo recusa (422, `PLAN_LIMIT`) quando o total passa do limite **e** é maior que o que o rascunho já tinha. Loja acima do limite (plano ficou menor) **mantém o que tem, pode editar, e só não cria novos** até voltar ao limite.
  - Foto de produto: trocar a foto de quem já tem é sempre permitido; foto em mais um produto além do limite é recusada.
  - O teto fixo do documento (1000) é só proteção de tamanho.
- A assinatura continua guardando `price_cents` (valor combinado com a empresa, pode diferir do plano) e `plan` (nome do plano, para listagens).
- Painel da loja: `GET /api/v1/shop/plan` e a linha "N de LIMITE produtos" na lista de produtos. Painel da plataforma: seção **Planos** (criar, editar = nova versão, fechar/reabrir, clientes por versão) e seleção de plano na assinatura da empresa.

## Fora do escopo
Cobrança automática por plano, upgrade feito pela própria loja e outros limites (pedidos, equipe): entram como novas chaves em `limits`.
