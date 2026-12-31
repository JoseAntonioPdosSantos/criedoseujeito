# 0053 — Endereço público no cadastro

Data: 2026-12-31. Estado: aceita.

## Contexto

O cadastro mostrava uma "prévia" do endereço montada com o host em que a página estava
aberta (um túnel provisório aparecia como se fosse o endereço da loja) e, se o endereço
fosse tomado entre a consulta e a criação, a loja nascia com outro sem aviso.

## Decisão

- O domínio anunciado vem do servidor (`shopDomain` em `signup/options`): `MC_SHOP_DOMAIN`,
  ou o host de `MC_PUBLIC_URL` quando não é provisório. Senão, só o caminho.
- A tela envia o endereço que mostrou como disponível (`slug`, opcional). O servidor só
  aceita o endereço do próprio nome ou uma das variações dele, e o guarda no cadastro que
  espera o código do e-mail.
- Se o endereço foi tomado, o cadastro responde `409 SLUG_TAKEN` e nada é criado. Sem
  `slug` (clientes antigos, administração) continua o sufixo automático.
- A consulta `signup/slug` passa a ter limite por IP (600 por hora). Consultar não reserva.
- Plano padrão fechado responde `503 SIGNUP_UNAVAILABLE`, com mensagem clara e erro no log,
  em vez de "Erro interno".

## Consequências

- Uma falha na consulta não impede o cadastro: o servidor escolhe o primeiro endereço livre.
- Os endereços das lojas existentes não mudam. Não há migração.
