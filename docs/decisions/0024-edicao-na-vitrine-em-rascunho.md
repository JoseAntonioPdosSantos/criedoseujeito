# 0024 — Edição na própria vitrine, em rascunho

Status: em teste na branch `feature/vitrine-da-loja`. Altera a 0022 (foto) e a 0023 (categoria e destaque).

## Contexto

Trocar foto, categoria e destaque pelo editor de produto era confuso: o editor tem dezenas de campos de preço e etapas e a confeiteira não via o resultado.

## Decisão

- Quando quem abre `/{slug}` tem a sessão da dona **daquela loja** (`GET /api/v1/shop/storefront-edit` responde e o `slug` confere), a página mostra uma faixa de dona e um botão "Editar" em cada produto: foto, categoria e destaque. Visitante e funcionário sem papel de dona não veem nada disso; todas as rotas continuam exigindo a sessão (dona) no servidor.
- **Tudo em rascunho até publicar.** Categoria e destaque são do catálogo (rascunho/publicado como sempre). A foto passa a ter estado: `product_image.state` (`published`|`draft`), migração 020. Enviar uma foto grava `draft`; remover grava um rascunho vazio (marca de remoção) enquanto houver foto publicada. A vitrine pública e o cardápio do cliente só leem `published`.
- "Publicar alterações" usa a publicação do catálogo e, na mesma transação, promove os rascunhos de foto. Mudança só de foto (catálogo igual ao publicado, ou sem rascunho de catálogo) também publica.
- O editor de produto continua com o campo de foto; agora também grava rascunho.
- Na vitrine da dona, o card mostra a foto do rascunho e a etiqueta "Rascunho" no que difere do publicado.

## Limites

- Descartar um rascunho de foto só enviando outra foto ou removendo; não há "desfazer tudo" ainda.
- Fotos existentes antes da migração viram `published`.
