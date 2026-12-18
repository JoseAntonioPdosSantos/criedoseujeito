# 0025 — Configuração padrão da plataforma no banco, cópia por loja

Status: em teste na branch `feature/configuracao-por-loja`.

## Contexto

O menu do robô de uma loja nova (palavras-gatilho, textos, pausa), o ponto de partida do catálogo, o período de teste e os textos que o sistema envia em nome da loja (código de verificação, nota do link pessoal) estavam escritos no código Go ou no SQL. Mudar qualquer um exigia nova versão do sistema, e lojas sem menu salvo liam o molde do código a cada mensagem.

## Decisão

- Nova tabela global `platform_default (key, value jsonb, version)`, preenchida pela migração 021 com os valores que antes estavam no código. Chaves: `chat_menu`, `catalog` (modelo de preço inicial) e `shop` (`trialDays`).
- **Cada loja tem a sua cópia.** `signup_shop` (cadastro) e `create-shop` (linha de comando) copiam `chat_menu` para a loja e usam `shop.trialDays` no período de teste. A migração também copia o molde para as lojas que ainda não tinham menu salvo. Se uma loja ainda assim não tiver menu, a primeira leitura grava a cópia: não há mais menu embutido no código.
- Mudar o molde não altera lojas que já têm a sua cópia; só as novas.
- As mensagens enviadas pelo sistema (`messages.orderLinkNote`, `noInstagram`, `orderCode` com `{loja}`, `{codigo}`, `{minutos}`) fazem parte do menu da loja. Menus salvos antes disso são preenchidos pela migração e, se faltar algo, pela leitura (sempre a partir do banco).
- API do administrador da plataforma: `GET /api/v1/admin/defaults`, `GET` e `PUT /api/v1/admin/defaults/{key}`, com validação por chave. O `PUT` grava por função `SECURITY DEFINER` (o papel da API só lê a tabela) e sobe a versão.
- Removidos do código: `chat.Template()` e `catalog.Template()` (agora `catalog.NewDocument(policy)` e `StartingDocument(tx)`).

## O que continua no código, e por quê

Parâmetros operacionais e de segurança da plataforma, iguais para todas as lojas e que não são escolha de cliente: limites de requisição (`NewLimiter`), validade de sessões e links, validade e tentativas do código, prazos de retenção (LGPD), tamanhos máximos e endereços reservados. Seguem como constantes revisadas em código. Se alguma deve variar por loja ou plano, vira configuração em outra decisão.

## Pendente (não feito aqui)

- Tela do administrador para editar os padrões (hoje só a API).
- Padrões de porção (`DefaultPortion`), dimensionamento (`DefaultSizing`) e paleta inicial de marca (`branding.Default*`): ainda valores de código usados quando a loja não definiu os seus.
- Textos fixos das telas (rótulos, avisos) continuam no front; não são configuração de loja.

## Atualização: texto de apresentação da loja

O molde `shop` ganhou `aboutText` (migração 022): a frase do topo da vitrine. A loja nova recebe uma cópia em `store_profile.about_text` (função `signup_shop` e `create-shop`) e a confeiteira edita em **Painel → WhatsApp e menu → Apresentação da loja**, junto com a cidade. Texto vazio não mostra frase nenhuma. O administrador muda o molde por `PUT /api/v1/admin/defaults/shop` (o corpo substitui o molde inteiro: enviar `trialDays` e `aboutText`).
