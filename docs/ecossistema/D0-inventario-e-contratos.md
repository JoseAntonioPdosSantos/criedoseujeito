# Ecossistema de lojas e consumidores — D0: inventário e contratos

Base: `main` em `556083a` (31/12/2026). Especificação: kit do ecossistema, revisão 2 (fora do repositório).

## 1. O que já existe e é reaproveitado

| Área | Já existe | Onde | Falta |
|---|---|---|---|
| Vitrine | busca, categorias, destaques, filtros, ordenação, "mostrar mais", URL, avaliações, denúncia, edição pela dona | `apps/loja/`, `httpapi/loja/storefront*.go` (0021–0024) | templates estruturais, entradas para o montador |
| Marca | rascunho, prévia, publicação, histórico, restauração, contraste, temas de cor | `internal/branding`, `apps/painel/aparencia.*` (0014, 0035) | escolha de template |
| Montador | etapas, SVG/3D, preço no servidor, carrinho, agenda, envio idempotente, repetir | `apps/usuario/src/` | entrada pela vitrine sem link, conferida caso a caso |
| Conta | conta global por telefone verificado, `account_shop`, sessão LINK ou senha, nome, foto, fuso, lojas, exclusão | `internal/account`, `apps/usuario/telas/conta.*` (0020) | @, pedidos entre lojas, preferências, onboarding, sessões |
| Retenção | apagamento por prazo e a pedido | `internal/retention` (0008) | não muda |
| Alergênicos | `contains`, `mayContain`, `allergensReviewed` por opção | `internal/product`, `apps/usuario/src/allergens.ts` | perfil do consumidor e avaliação no servidor |
| Gestão | menu único, papéis OWNER, ATTENDANT, PRODUCTION | `apps/painel/nav.js`, `httpapi/painel/routes.go` | grupo "Desenvolvimento do negócio" e Guia |
| Administração | papéis VIEWER, ANALYST, ADMIN, auditoria | `httpapi/admin/`, `internal/safety` | curadoria editorial |

## 2. Contratos comuns

- **Template** é estrutura, não cor. Valores: `atelier`, `gallery`, `essential`, `studio` e `classic` (a vitrine atual).
  Fica na configuração de marca versionada, com o mesmo rascunho, publicação e restauração. Sem escolha publicada, loja
  que já existia usa `classic` e loja nova usa `atelier`. Nenhum plano restringe templates (gate G6).
- **Um só motor** de catálogo, preço, montador, carrinho e envio. Template não tem rota nem regra própria.
- **Chaves** (variáveis de ambiente, desligadas por padrão): `MC_FEATURE_GIFTS` (presentes), `MC_FEATURE_HEALTH` (dados
  de alergia do consumidor, exige `GIFTS` para uso em presente) e `MC_FEATURE_GUIDE` (Guia da Loja e curadoria).
  Desligada: a API responde 404 e a tela não mostra a função. Os testes as ligam.
- **Migrações** reservadas: 056 templates, 057 identidade, 058 presentes, 059 Guia. Decisões 0056 a 0059.
- **Identidade:** a conta do consumidor nunca vale como acesso à gestão ou à administração. O @ não é credencial.
- **Histórico** entre lojas só a partir de vínculo já provado (`account_shop`), consultando cada loja no seu próprio
  contexto de RLS. Nada apagado é reconstruído. Nenhum pedido aparece como pago.
- **Guia** só na gestão autenticada; curadoria só na administração; publicação exige autor, revisor e publicador
  distintos quando houver pessoas para isso. Conteúdo real não é publicado por este trabalho (gate G5).

## 3. Gates que continuam abertos

G1 (jurídico e dados sensíveis), G2 (retenção), G3 (alcance do presente por @), G4 (segurança alimentar), G5
(curadores e fontes), G6 (planos), G7 (aprovação visual). O que depende deles fica desligado.

## 4. Fases

D1 templates e montador · D2 conta e identidade · D3 presentes · D4 Guia e curadoria · D5 segurança e QA · D6 PR.
