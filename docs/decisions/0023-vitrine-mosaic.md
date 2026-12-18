# 0023 — Vitrine Mosaic: categorias, destaques e catálogo consultado no servidor

Status: em teste na branch `feature/vitrine-da-loja`. Evolui a 0021 e a 0022 sem criar outro sistema.

## Contexto

A vitrine listava todos os produtos de uma vez. Com lojas de dezenas ou centenas de produtos isso não serve: faltam busca, categorias, ordenação, filtro e paginação, e não havia como a loja escolher o que aparece em destaque.

## Decisão

- **Dados da loja.** `product.Type` ganha `category` (texto, até 40 caracteres, opcional) e `featured` (bool). Ficam no mesmo documento de catálogo, publicados junto, sem migração de banco. O editor de produto ganha "Categoria na loja" (com as categorias já usadas sugeridas) e "Destaque na loja".
- **Categorias** são só as que têm ao menos um produto oferecido hoje; a ordem é a do primeiro produto de cada uma. Não há categoria vazia nem subcategoria (nada no modelo as representa).
- **Destaques**: só produtos marcados pela loja, oferecidos e publicados, na ordem da loja, no máximo 3 (1 principal + 2 secundários, layout para 1, 2 ou 3). Nunca por preço nem sorteio. O módulo só aparece na página inicial (sem busca, categoria nem filtro) e some se não houver destaque.
- **Catálogo no servidor**: `GET /api/v1/public/shops/{slug}/products?q&categoria&ordem&min&max&pagina&por` devolve `{items,total,page,perPage,hasMore}`. Busca sem acento/caixa sobre todo o catálogo; `total` é a contagem filtrada real; 24 por página (máx. 60). Produto sem preço base ("sob consulta") fica fora do filtro de preço e por último na ordenação por preço, nunca como zero. `GET /shops/{slug}` passou a devolver só o resumo (contagem, categorias, destaques, faixa de preço quando há 2+ preços comparáveis), não a lista.
- **Preço**: o valor mostrado é o "preço base" do produto; o total continua calculado no servidor na montagem. Nada de preço novo no front.
- **Tema**: tokens publicados pela loja; a página confere o contraste dos pares pintados (ação, destaque, texto) e troca o texto para branco/preto se não chegar a 4,5:1. Sem logo, iniciais.
- **Endereço** guarda busca, categoria, ordem e preço (`?q=&categoria=&ordem=&min=&max=`); voltar do navegador desfaz o último passo. A paginação é incremental ("Mostrar mais").
- **Pedido** inalterado: código no WhatsApp da loja (0022). Sem WhatsApp, vê-se o catálogo e há aviso; nenhum pedido é autorizado.

## Limites

- Não foram encontrados mockups do Mosaic em `referencias/` (a pasta não existe); a implementação segue a especificação e a imagem em `novo design/`.
- Foto: só a que a loja subiu; sem foto, letra inicial em fundo neutro.
- Limites de requisição: 1200 consultas/15 min por endereço para dados e 6000 para imagens.
