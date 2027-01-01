# 0056 — Modelos da vitrine

Status: implementada na branch `feat/ecossistema`, ainda não publicada. Aprovação visual pendente (gate G7).

## Contexto

A vitrine (0021 a 0024) tinha uma só composição. O ecossistema pede quatro composições por loja (Atelier, Gallery,
Essential e Studio) sem criar quatro lojas, um segundo montador, outro motor de preço ou outro envio.

## Decisão

- **Modelo é estrutura, não cor.** Valores aceitos: `classic` (a página como era), `atelier`, `gallery`, `essential`,
  `studio`. A paleta e a marca continuam independentes.
- **Fica na configuração de marca** (`storefrontTemplate` no documento de `brand_draft` e `brand_revision`), com o mesmo
  rascunho, publicação, histórico, restauração e controle de revisão. "Voltar ao padrão" limpa cores e logo e mantém o
  modelo.
- **Quem nunca escolheu** usa `tenant.storefront_default` (migração 056): `classic` para as lojas que já existiam,
  `atelier` para as novas. Nenhum plano restringe modelos (gate G6). Não há chave de ligar/desligar: o padrão das lojas
  existentes é a própria proteção, e voltar atrás é publicar `classic`.
- **Valor desconhecido** é recusado ao salvar. Se já estiver gravado (versão mais nova, por exemplo), é ignorado na
  leitura, com aviso no log sem dado pessoal, e vale o padrão da loja.
- **Uma só página.** `vitrine.html` e `vitrine.js` são os mesmos; o modelo vira `body[data-tpl]` e o CSS rearranja os
  mesmos componentes. O Essential ainda leva os destaques para depois da lista.
- **Capa.** Nome, texto e cidade que a loja cadastrou e uma foto que ela enviou (destaque primeiro). Só o Studio usa o
  desenho do produto quando não há foto, identificado como ilustração. Nada é inventado.
- **Montador.** O botão aparece só quando há produto com desenho (mesma regra do app: atributo `sponge` ou `frosting`) e
  a loja pode receber pedido. "Montar meu bolo" só quando todos os montáveis são bolos; senão, "Começar minha criação".
  Com mais de um, a página pergunta qual. Sem nenhum, "Explorar catálogo". O caminho é o da 0022: sessão existente ou
  código no WhatsApp, e então `/{slug}/a?produto=`.
- **Volta à vitrine.** Quem saiu da vitrine para o montador vê "Voltar à vitrine" e volta ao mesmo filtro e posição
  (endereço e rolagem em `sessionStorage`, sem dado pessoal).
- **Prévia.** `/{slug}?previa=rascunho` mostra o rascunho da marca só para a dona ou a atendente daquela loja; para
  qualquer outra pessoa é a página publicada. `&vitrine=` experimenta um modelo, só dentro da prévia. Na prévia a página
  não conta visita, não pede, não envia avaliação nem denúncia e não segue links. O painel a abre num quadro sem
  formulários e sem janelas novas (`sandbox="allow-scripts allow-same-origin"`).

## Mapa do que foi reaproveitado

| Necessidade | Reaproveitado | Novo |
|---|---|---|
| Rascunho, publicação, restauração | `internal/branding`, rotas `/api/v1/shop/branding*` | campo do modelo |
| Dados da vitrine | `GET /api/v1/public/shops/{slug}` e `/products` | `template`, `builders`, `heroPhotoUrl`, `draftPreview` |
| Entrada no montador | 0022 (`/code`, `/session`, `/{slug}/a?produto=`) | botão da capa e escolha entre montáveis |
| Montador, preço, carrinho, envio | `apps/usuario` | nada, fora o link de volta e o título neutro |
| Prévia | a própria vitrine | parâmetro de rascunho e quadro no painel |

Nenhuma rota nova.

## O que não foi feito

- **Montar sem confirmar o telefone.** Catálogo, preço, agenda e envio exigem sessão de cliente. Não existe caminho
  público seguro, e não se criou sessão nem link falso. Abrir um contexto de visitante muda segurança e limites de abuso
  e precisa de decisão própria. Decidido depois pelo proprietário: o visitante só visualiza; para fazer pedido precisa ter conta. Com o WhatsApp da loja desligado, o botão leva à conversa, como já era.
- Tela de detalhe do produto com galeria, alergênicos no cartão da vitrine e sacola no cabeçalho: não existiam; os
  alergênicos continuam no montador e na cotação, e a sacola no app do pedido.
- Escolha de tipografia pela loja.

## Consequências

- A vitrine passou a aceitar ser emoldurada pelo próprio endereço (`frame-ancestors 'self'`, antes `'none'`), para a
  prévia. Outros endereços continuam recusados.
- Três correções visíveis também no `classic`: a cidade sobre o fundo suave ganhou contraste legível; o desenho usado no
  lugar de uma foto ausente deixou de ser um bolo; e, no celular, o botão dos destaques menores não quebra mais a
  palavra "Personalizar".
- Para voltar o código atrás, a coluna nova não atrapalha a versão anterior. Uma versão anterior que salve a marca
  perde a escolha de modelo do rascunho.
