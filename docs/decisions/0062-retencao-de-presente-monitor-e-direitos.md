# 0062 — Presente retido, direitos independentes das funções, monitor só com fixtures

Estado: aceito para a rodada de prontidão (E-V2-08 a 13 e 19). Não muda como o cliente entra nem o que o link ou o
código da loja permitem.

## Presente confirmado

- A conferência é um instante (`order_gift.checked_at`). O pedido fica retido se, depois dele, mudou: a permissão,
  o que a pessoa declarou ou autorizou, o catálogo publicado, um insumo ou uma ficha técnica.
- É calculado na leitura, sem estado novo. A loja vê só que precisa reconferir, nunca o motivo.
- Retido, não pode ser marcado como entregue. Reconferir passa pelo mesmo julgamento do aceite; cancelar é sempre
  possível.
- Escolha conservadora: qualquer publicação ou insumo da loja retém, sem tentar saber se toca o pedido. Custa
  reconferências a mais.

## Pessoas

- Bloquear encerra a permissão e faz um convite novo responder como inexistente, sem gastar o convite.
- Pedidos com `X-Choosing-For` têm limite por conta e permissão (300 por hora). Reduz abuso; **não impede** deduzir
  uma alergia comparando o que some do cardápio. A liberação de presentes com alergias continua bloqueada.
- Direitos (ver, copiar, revogar) não dependem das funções ligadas e exigem sessão com senha.

## Guia

Ninguém atribui função a si mesmo, nem o administrador. Com um administrador só, ele não terá função: é preciso um
segundo. E-mails de colegas aparecem só para administrador. O aviso de alergênicos a revisar é só do dono; o aviso
no pedido da cozinha não mudou.

## Monitor

`internal/regmonitor` não tem cliente de rede: lê só fixtures, desligado (`MC_FEATURE_GUIDE_MONITOR`). A lista de
endereços permitidos já existe; um leitor real precisa ainda recusar redirecionamento para fora dela e endereços
internos (SSRF), e depende do gate G5.

## Outro endereço de loja

A sessão do link vale para uma loja. Em `/{outra}/a` a página diz "Link indisponível" e não mostra nada da loja da
sessão.
