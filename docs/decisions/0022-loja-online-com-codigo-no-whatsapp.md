# 0022 — Loja online: página própria, código no WhatsApp e fotos

Status: proposta, em teste na branch `feature/vitrine-da-loja`. Refina a 0021.

## Contexto

A vitrine (0021) só mostrava a loja e mandava o cliente para o WhatsApp. O mockup "Casa de Bolos" pede uma loja de verdade: cabeçalho com a marca, "Meu pedido", busca e cartões com foto, descrição, preço base e "Escolher →". O telefone verificado (0020) segue obrigatório: sem ele não há conta nem link seguro.

## Decisão

- `/{slug}` é a loja: marca e cores da loja, "Faça seu pedido", busca (com 5 produtos ou mais), cartões com a foto da confeiteira (ou o desenho 3D), descrição e "Preço base R$ x" (só o preço base publicado; o preço do pedido continua sendo do servidor).
- **Navegar não exige nada. Pedir exige um telefone que a pessoa tem.** Ao tocar em "Escolher →" ou "Meu pedido", a loja pede o WhatsApp, e o WhatsApp da própria loja envia um código de 6 números. O código certo abre a mesma sessão, o mesmo link verificado e a mesma conta que o link do robô (`Ensure(..., verified=true)`), e leva a `/{slug}/a?produto=<id>`, direto no produto escolhido.
- Código: guardado só como hash (sha256 com loja e telefone), vale 10 minutos, uso único, morre após 5 erros, 60 s entre envios ao mesmo número. Cada erro é contado dentro da transação que confirma o resultado (o resultado "errado" não é erro de Go: senão a transação desfaz a contagem e o código seria adivinhável).
- Abuso (cada código é uma mensagem da loja a um desconhecido): limite por endereço (10/h), por telefone (3/h, contado só quando uma mensagem sai) e por loja (300/dia). Só envia se a loja tem WhatsApp conectado e cardápio publicado. Falha no envio apaga o código.
- Quem já confirmou o telefone nesta loja entra direto.
- **Fotos**: a confeiteira envia uma foto por produto no editor de produto (JPEG, PNG ou WebP). O servidor decodifica, reduz a 1000 px e grava de novo como JPEG, sem metadados. Tabela `product_image` com RLS, até 80 por loja. A foto só é servida publicamente para produtos que a loja oferece hoje. A mesma foto aparece no menu do cliente.
- `/{slug}/a` sem link nem sessão agora também oferece "Ver a loja e pedir".

## Limites e riscos

- O código sai do número do WhatsApp da loja (não oficial, `whatsmeow`): muitos códigos a desconhecidos podem levar o WhatsApp a restringir o número da loja. Os limites reduzem, não eliminam.
- Se o WhatsApp da loja estiver desconectado, a loja mostra o aviso e ninguém consegue pedir pelo site; o cliente ainda pode usar o botão de conversa.
- O endereço continua por caminho (`/casadebolos`), não por subdomínio (`casadebolos.criedoseujeito.com.br`): depende de domínio e DNS curinga.
- Sem fila de espera de envio: o código é enviado na própria requisição (até 20 s).
