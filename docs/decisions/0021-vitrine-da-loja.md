# 0021 — Vitrine pública da loja

Status: proposta, em teste na branch `feature/vitrine-da-loja`.

## Contexto

Cada loja já tinha um endereço com o seu nome (`/nome-da-loja`, gerado do nome no cadastro), mas ele só abria com o link pessoal do WhatsApp. A confeiteira não tinha uma página para divulgar, por exemplo, na bio do Instagram.

## Decisão

- `GET /{slug}` mostra a vitrine: logo e cores publicados, cidade, sobre, produtos oferecidos (nome e resumo, sem preços), Instagram e o botão "Fazer meu pedido pelo WhatsApp" (`wa.me/<número da loja>?text=menu`, que aciona o menu do bot, que responde com o link pessoal).
- A vitrine não cria pedido, sessão nem cookie, e não mostra preço. O pedido continua exigindo o link do WhatsApp, com telefone verificado (decisão 0020).
- API pública sem sessão: `GET /api/v1/public/shops/{slug}` e `.../branding/assets/{id}`, com limite por endereço. Só lojas `ATIVA` respondem; o resto é 404. Só o que a loja publicou é lido (catálogo publicado, identidade publicada).
- A rota só atende formato de endereço de loja (`[a-z0-9-]`); `/robots.txt` e afins seguem 404. Endereços reservados ganharam `conta`, `loja`, `lojas` e `vitrine`.
- O botão só aparece com WhatsApp publicado nos dados da loja e cardápio publicado.

## Limites

- Lojas já cadastradas com um endereço agora reservado continuam funcionando (a reserva vale só para novos cadastros), mas a página `/conta` tem prioridade.
- O endereço sai do nome no cadastro e a dona pode corrigi-lo depois ([0044](0044-nome-e-endereco-da-loja.md)).
- O número de WhatsApp da loja passa a ser público, por escolha dela ao preenchê-lo.
