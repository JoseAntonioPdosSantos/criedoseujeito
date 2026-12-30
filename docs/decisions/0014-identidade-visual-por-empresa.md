# 0014 — Identidade visual por empresa (Crie do Seu Jeito)

Estado: **implementada** (2026-12-12). Origem: kit `criedoseujeito/` (agente de design system, logo e paleta).

## Decisão

1. O produto passa a se chamar **Crie do Seu Jeito**. Código, módulo Go (`criedoseujeito/api`), comando (`cmd/criedoseujeito`),
   textos e documentos foram renomeados. **Ficaram de fora de propósito:** o banco `meucake` e o projeto do compose (renomear criaria
   um volume novo e vazio), o prefixo `MC_` das variáveis e os papéis `mc_*` do Postgres. A pasta raiz do repositório também.
2. **Uma identidade institucional fixa** (logo, nome, paleta, Plus Jakarta Sans) em `assets/marca.css`: login, cadastro, administração
   da plataforma e qualquer tela sem empresa. Nenhuma configuração de empresa chega nelas (não chamam a API de identidade).
3. **Cada empresa publica a sua identidade**: nome, logo, ícone e quatro cores (principal, secundária, destaque, fundo), mais
   preferências só da gestão (cantos e densidade). A mesma revisão publicada vale para o painel e para o app do cliente; as
   preferências da gestão **não** entram na projeção pública.
4. **A assinatura "Plataforma Crie do Seu Jeito" é fixa**, sem opção de ocultar, no espaço da empresa e no app do cliente: não é white label.
5. O projeto **já era multi-tenant** (RLS). O kit pedia para não criar tenancy: não criamos nada além de três tabelas de identidade,
   com o mesmo `tenant_id` + RLS do resto.

> Depois: o banco `meucake` saiu do projeto (desenvolvimento usa `mc_dev`). O nome do projeto do compose continua.

## Modelo (migração 014)

`brand_draft` (rascunho, `revision` otimista), `brand_revision` (publicações **imutáveis**, trigger bloqueia UPDATE/DELETE; a vigente é a de
maior `version`; restaurar cria uma nova com `source_version`) e `brand_asset` (logo/ícone como PNG regravado, no banco, ≤ 30 por empresa).

## API

Painel (`/api/v1/shop/...`): `GET theme` (leve, lido pelas telas), `GET branding`, `PUT branding/draft`, `POST branding/validate`
(devolve achados, tokens derivados e pares de contraste), `POST branding/assets?kind=logo|icon` (corpo = imagem), `GET branding/assets/{id}`,
`POST branding/publish`, `restore`, `reset`. Escrever e publicar: dono. Ler: dono e atendente.
Cliente: `GET /api/v1/public/branding` e `.../assets/{id}`, **resolvidos pela sessão do link** (nunca por um id enviado), só a revisão
publicada, `Cache-Control: no-cache` + `ETag` (revalida a cada abertura; troca sem novo link nem deploy).

## Segurança

Só cores `#RRGGBB` e presets nomeados; nada vira CSS/HTML/link. O cliente (`tema.js`, `brand.ts`) só aplica chaves conhecidas, valores
hexadecimais e logo da própria rota de imagens. Upload: PNG/JPEG, ≤ 5 MB e 4096², decodificado e **regravado** (sem metadados nem conteúdo ativo);
**SVG recusado**. Imagem de rascunho não é pública; a de outra empresa devolve 404 (RLS). Nada é gravado sem `tenant_id` do servidor.

## Cores e acessibilidade

O servidor deriva os tokens (`branding.Resolve`): texto, hover, foco, bordas, texto sobre cada cor, tom de destaque legível. **O contraste é
garantido por construção** (teste com 400 paletas aleatórias plausíveis). Publicar é bloqueado se a cor principal não contrasta 4,5:1 com o
fundo ou se o fundo é escuro (modo escuro é evolução). Secundária fraca é só aviso. A tela mostra cada par com a razão e "passa / abaixo do mínimo".

**Desvio do kit:** `--text-secondary` virou `#706173` (o `#786C7C` do kit dá 4,26:1 sobre as superfícies tingidas e reprovava no axe).

## Interface

"Aparência e marca" (`/painel/aparencia`): identidade, logo/ícone, cores (seletor + HEX), cantos e densidade, prévia (gestão / app do cliente,
computador / celular), antes e depois, verificação de contraste, salvar rascunho, publicar (com confirmação), voltar ao padrão e histórico com restaurar.
O painel sem identidade publicada mostra o nome da loja (iniciais) sobre a paleta da plataforma.

## Limites conhecidos

- A prévia usa os mesmos tokens e classes, mas **não é a tela real** do app do cliente (não há rascunho público para isso, de propósito).
- O logo enviado é gravado sobre branco (transparência vira branco); funciona em fundos claros com `mix-blend-mode: multiply`.
- Favicon da plataforma: o kit não trouxe; não foi inventado. O ícone da empresa troca o `rel=icon` só no painel.
- O 3D do bolo e as cores semânticas (sucesso, alerta, erro) não são tematizados.
- Densidade compacta só vale em telas largas (alvos de toque no celular).
- Teste em celular real e CAPTCHA/recuperar senha continuam pendentes (ver fase anterior).

## Testes

`internal/branding` (contraste WCAG, validação, derivação, paridade com o CSS), `httpapi/branding_test.go` (publicar, isolamento A/B, rascunho
privado, 304, não vazamento de gestão, conflito, restaurar, imutabilidade no banco), `web/src/brand.test.ts`, e `e2e/tema.spec.mjs`
(login institucional nas telas globais, logout/refresh/link antigo, A e B em sessões independentes, mesma URL recebe a revisão nova,
mudar só a gestão não muda a compra, axe nas telas).

> Depois (2026-12-30): o projeto do Docker e as imagens passaram de `meucake` para `criedoseujeito`. Uma máquina que
> já rodava o sistema executa `sh infra/trocar-volume.sh` uma vez, antes de `make up` ou de publicar.
