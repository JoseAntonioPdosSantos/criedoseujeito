# 0057 — Conta universal: @, Meu Espaço, pedidos de todas as lojas e sessões

## Contexto

A conta do cliente já existe (0020): uma por telefone verificado, ligada às lojas por `account_shop`, com entrada pelo
link do WhatsApp ou por e-mail e senha. Faltavam o identificador @, o histórico entre lojas e o controle das sessões.
Nada disso cria outro provedor de login nem cadastro sem telefone verificado.

## Identificador @

- Opcional, escolhido pela pessoa em Perfil. Não é credencial, não prova posse de nada e não há busca, diretório,
  sugestão nem consulta de disponibilidade: o único jeito de saber se um @ está livre é tentar ficar com ele.
- Forma: 3 a 20 caracteres, `a-z`, `0-9`, ponto e sublinhado; começa por letra, termina por letra ou número, sem dois
  separadores juntos. Só ASCII, conferido antes de passar para minúsculas (o símbolo Kelvin viraria um `k`).
- Parecidos contam como o mesmo (`handle_key`, único no banco): sem separadores, `0` vira `o`, `1` e `i` viram `l`,
  `rn` vira `m`, `vv` vira `w`. Custo aceito: alguns nomes diferentes passam a colidir.
- Reservados: nomes que pareceriam a plataforma (admin, suporte, oficial, pix e outros), qualquer um que contenha
  "criedoseujeito" e o endereço de qualquer loja.
- Troca: uma vez a cada 30 dias (mudar só pontos e sublinhados não conta). O antigo, ou o de uma conta excluída, nunca
  vai para outra pessoa; quem o deixou pode tê-lo de volta. Fica só o SHA-256 da chave (`account_handle_retired`).
- Em uso, deixado, reservado e endereço de loja dão a mesma resposta (`409 HANDLE_UNAVAILABLE`).
- Limite: 10 tentativas por hora por conta e 30 por endereço IP.
- Migração 057, aditiva.

## Pedidos de todas as lojas

- Lojas lidas: as de `account_shop` com link não revogado nem apagado. O tenant nunca vem do pedido HTTP.
- Cada loja é consultada dentro da própria transação com RLS; o resultado é juntado e ordenado por data de criação.
  O cursor só diz onde a página anterior acabou. 10 por página; até 100 lojas por conta.
- Loja fora do ar ou suspensa continua no histórico, sem "abrir" nem "pedir de novo".
- Um pedido que não é da pessoa, de outra loja ou inexistente responde o mesmo `404`.
- Valor: "confirmado" só com pedido aceito, sem item a calcular nem faixa de peso em aberto; nos demais, "estimado".
  Nunca "pago": a plataforma não recebe o pagamento.
- Endereço, frase e observações só são mostrados a quem entrou com e-mail e senha.
- O que a retenção apagou (0008) não é reconstruído; os prazos não mudam.
- "Pedir de novo" abre a loja e usa o montador que já existe (`/{loja}/a?repetir=PROTOCOLO`), com preço e opções de
  hoje. Vale para os 20 pedidos mais recentes de cada loja.

## Sessões e troca de pessoa no mesmo aparelho

- Segurança lista as sessões abertas (data e forma de entrada; nada do aparelho é coletado) e encerra as outras,
  inclusive as sessões de loja abertas em outro lugar.
- Entrar de novo substitui a sessão que o navegador tinha. Sair da conta ou excluí-la encerra também a loja aberta
  dela. Entrar numa conta encerra a loja que estava aberta de outra conta.
- O carrinho e a montagem em andamento, guardados na aba por loja, ganham a marca do link (`cartKey`, um resumo que
  não identifica a pessoa). Se a marca muda, são descartados.

## API

| Rota | Resposta |
|---|---|
| `PUT /api/v1/account/handle` `{handle}` | `200 {handle}`; `422`; `409 HANDLE_UNAVAILABLE` ou `HANDLE_TOO_SOON`; `429` |
| `GET /api/v1/account/orders?shop=&status=&cursor=` | `200 {orders, next}`; `422` |
| `GET /api/v1/account/orders/{shop}/{protocol}` | `200`; `404` |
| `GET /api/v1/account/sessions` | `200 {sessions}` |
| `DELETE /api/v1/account/sessions` | `204` |

Todas pedem a sessão da conta (`401`) e recusam outra origem (`403`). `GET /api/v1/account/me` passa a trazer `handle`;
`GET /api/v1/account/shops`, `available`; `GET /api/v1/public/me`, `cartKey`.

## O que ficou de fora

- **Endereços salvos:** o endereço hoje é informado em cada pedido e fica só nele. Um cadastro na conta coletaria um
  dado que nada usa enquanto o fechamento do pedido não o oferecer.
- **Exportação dos dados:** depende de definição jurídica do alcance (gate G2); já era pendência em 0008.
- **Preferências, alergias, presentes e o convite inicial:** fase D3. Uma nova seção é um link no menu, uma área na
  página e uma linha em `VIEWS` (`apps/usuario/telas/conta.js`).
- **Troca de telefone e fusão de contas:** não há prova adequada definida.

## Riscos conhecidos

- **Link encaminhado.** Desde 0020 quem tem o link entra na conta e abre as outras lojas dela. Agora vê também, num só
  lugar, itens, valores e datas de todas. Ocultar endereço e observações em Meu Espaço não impede que a pessoa abra a
  loja e os leia pela API da loja. Alternativa a decidir: pedir o código do WhatsApp antes de mostrar outras lojas.
- **Número reatribuído** continua herdando a conta (0020).
- O resumo de um @ curto pode ser descoberto por tentativa: é dado pseudônimo, não anônimo.
- Os limites de tentativa ficam na memória do programa.

## Reverter

Voltar o código. A migração 057 é aditiva e pode ficar.
