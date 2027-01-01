# 0057 — Conta universal: @, Meu Espaço, pedidos de todas as lojas e sessões

## Contexto

A conta do cliente já existe (0020): uma por telefone verificado, ligada às lojas por `account_shop`, com entrada pelo
link do WhatsApp ou por e-mail e senha. Faltavam o identificador @, o histórico entre lojas e o controle das sessões.
Nada disso cria outro provedor de login nem cadastro sem telefone verificado.

## Identificador @

- É o identificador permanente do cliente, como o telefone (decisão do proprietário). Continua opcional para quem não
  escolheu. Escolhido em Perfil. Não é credencial, não prova posse de nada e não há busca, diretório,
  sugestão nem consulta de disponibilidade: o único jeito de saber se um @ está livre é tentar ficar com ele.
- Forma: 3 a 20 caracteres, `a-z`, `0-9`, ponto e sublinhado; começa por letra, termina por letra ou número, sem dois
  separadores juntos. Só ASCII, conferido antes de passar para minúsculas (o símbolo Kelvin viraria um `k`).
- Parecidos contam como o mesmo (`handle_key`, único no banco): sem separadores, `0` vira `o`, `1` e `i` viram `l`,
  `rn` vira `m`, `vv` vira `w`. Custo aceito: alguns nomes diferentes passam a colidir.
- Reservados: nomes que pareceriam a plataforma (admin, suporte, oficial, pix e outros), qualquer um que contenha
  "criedoseujeito" e o endereço de qualquer loja.
- **Escolhido uma única vez:** nunca é alterado (nem os pontos) nem removido, e nunca vai para outra pessoa. A API exige
  `permanent: true`, a tela avisa e pede a marcação antes de criar, e o banco garante: a aplicação só pode ler e inserir
  em `account_handle` e `account_handle_claimed` (migração 060).
- Criá-lo exige sessão com senha ou confirmada por código: sendo para sempre, um link repassado não basta.
- **Exclusão de conta:** o texto é apagado com a conta; o SHA-256 da chave fica, sem prazo e sem ligação com a conta,
  para impedir o reuso. **Para revisão jurídica:** base legal, prazo e compatibilidade com o direito de eliminação.
- Em uso, já usado, reservado e endereço de loja dão a mesma resposta (`409 HANDLE_UNAVAILABLE`).
- Limite: 10 tentativas por hora por conta e 30 por endereço IP.
- Migrações 057 e 060 (a 059 está reservada). A 060 move o @ para tabelas próprias e remove as colunas criadas na 057,
  que nunca foram publicadas.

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

## Sessão aberta por link: só a loja do link, até o código

- A sessão aberta por link guarda a loja que a abriu (`account_session.opened_by`). Até confirmar o código, visão geral,
  lista, filtro, detalhe, lojas e "abrir loja" (e com ele "pedir de novo") só alcançam essa loja. Das outras não saem
  itens, valores, datas, contagens nem nomes; qualquer outro endereço em "abrir" recebe o mesmo `403 CODE_REQUIRED`.
- O código é o mesmo mecanismo das mudanças de conta, enviado só pelo WhatsApp da loja que abriu a sessão
  (`POST /api/v1/account/confirm`). Sem saber qual é a loja, ou sem envio, nada mais é mostrado.
- Cadastrar senha com o código também confirma a sessão. Sessão por e-mail e senha não muda.
- Abrir o link de outra loja sobre uma sessão não confirmada a substitui por uma sessão daquela loja.
- A entrada pela vitrine com código **não** conta como confirmação: o código lá é apresentado como o de fazer pedido.
  Aceitar esse código também é uma mudança pequena, se o proprietário preferir.
- Sessões por link abertas antes da migração não têm a loja registrada: não mostram pedido até confirmar (não há como
  enviar o código) e vencem em um dia; abrir o link de novo resolve.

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
| `PUT /api/v1/account/handle` `{handle, permanent}` | `200 {handle}`; `403 CODE_REQUIRED`; `422`; `409 HANDLE_UNAVAILABLE` ou `HANDLE_PERMANENT`; `429` |
| `POST /api/v1/account/confirm` `{code}` | `204`; `403 CODE_REQUIRED`; `429` |
| `GET /api/v1/account/orders?shop=&status=&cursor=` | `200 {orders, next}`; `422` |
| `GET /api/v1/account/orders/{shop}/{protocol}` | `200`; `404` |
| `GET /api/v1/account/sessions` | `200 {sessions}` |
| `DELETE /api/v1/account/sessions` | `204` |

Todas pedem a sessão da conta (`401`) e recusam outra origem (`403`). `GET /api/v1/account/me` passa a trazer `handle` e `allShops`;
`GET /api/v1/account/shops`, `available`; `GET /api/v1/public/me`, `cartKey`.

## O que ficou de fora

- **Endereços salvos:** o endereço hoje é informado em cada pedido e fica só nele. Um cadastro na conta coletaria um
  dado que nada usa enquanto o fechamento do pedido não o oferecer.
- **Exportação dos dados:** depende de definição jurídica do alcance (gate G2); já era pendência em 0008.
- **Preferências, alergias, presentes e o convite inicial:** fase D3. Uma nova seção é um link no menu, uma área na
  página e uma linha em `VIEWS` (`apps/usuario/telas/conta.js`).
- **Troca de telefone e fusão de contas:** não há prova adequada definida.

## Riscos conhecidos

- **Link encaminhado.** Quem tem o link ainda entra na conta e vê o que é da loja daquele link (endereço e observações
  inclusive, pela API da própria loja). As outras lojas pedem o código. Foto e nome continuam editáveis por ele.
- **Número reatribuído** continua herdando a conta (0020).
- O resumo de um @ curto pode ser descoberto por tentativa: é dado pseudônimo, não anônimo.
- Os limites de tentativa ficam na memória do programa.

## Reverter

Voltar o código da fase inteira (antes da 057): as colunas e tabelas novas podem ficar. Não há volta parcial entre a
057 e a 060.
