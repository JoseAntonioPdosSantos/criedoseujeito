# Matriz de autorização da identidade do cliente

Comportamento atual (0063). Atores: **An** anônimo; **L** só link ou código de uma loja, sem login (sessões antigas
"confirmadas" por código entram aqui); **N** e-mail e senha, e-mail não confirmado; **S** e-mail e senha, confirmado.
"própria" = só o que é da conta da sessão. Nenhum identificador enviado pelo navegador escolhe a loja ou a conta; id
alheio e inexistente recebem a mesma resposta. Outra conta nunca é alcançada por rota nenhuma. **Chave** = o que a
contenção desliga (`503`).

## Conta do cliente (`/api/v1/account`)

| Método e rota | An | L | N | S | Chave |
|---|---|---|---|---|---|
| `POST /login` | com e-mail e senha | - | - | - | - |
| `POST /logout` | 204 | própria | própria | própria | - |
| `GET /me` | 401 | só: final do telefone, se há senha, a loja do link | própria | própria | - |
| `POST /email/confirm`, `/password/check`, `/password/reset` | com o token do e-mail | idem | idem | idem | - |
| `POST /password/forgot` | resposta igual exista ou não | idem | idem | idem | - |
| `POST /code` | 401 | só se ainda não há senha | 403 | 403 | `space` |
| `PUT /credentials` | 401 | só cria, se ainda não há senha, com o código | própria, com a senha atual | própria, com a senha atual | - |
| `POST /email/resend` | 401 | 403 | própria, limitado | 204 | - |
| `GET, POST, DELETE /photo`, `PUT /profile`, `PUT /timezone` | 401 | 403 | própria | própria | - |
| `PUT /handle`, `GET /handle/suggestions` | 401 | 403 | própria (o @ é um só) | própria | `space` |
| `GET /shops`, `/orders`, `/orders/{shop}/{protocol}`; `POST /shops/{slug}/open` | 401 | 403 | só a loja de onde o navegador veio | todas | `space`: N e S ficam sem as outras lojas |
| `GET, DELETE /sessions` | 401 | 403 | própria | própria | - |
| `DELETE /` | 401 | 403 | 403 | própria, com a senha atual | - |
| `POST, GET /proof` (`number`), `GET, POST /number`, `POST /number/code`, `/number/verify` | 401 | 403 | 403 | própria, com senha e prova do número novo | `number_change` |
| `/gifts*`, `/health`, `/privacy*` | 401 | 409 `NEED_PASSWORD` ou 403 | própria | própria | `gifts`, `health` (desligadas) |

## Pedidos na loja (`/api/v1/public`)

| Rota | L (sessão da loja) | Também logado como a mesma pessoa, e-mail confirmado |
|---|---|---|
| `GET /orders` | só em andamento, sem endereço | tudo da loja |
| Avaliar, confirmar entrega, reclamar | só em andamento | qualquer pedido próprio da loja |
| Enviar pedido | sim | sim |

Logado como outra pessoa: a sessão da conta não muda e a loja trata o link como L.

## Vitrine (`/api/v1/public/shops/{slug}`)

| Rota | Quem | Controle | Chave |
|---|---|---|---|
| `POST /code`, `POST /session` | anônimo | limite por endereço, telefone e loja; código de uso único | - |
| `POST, GET /proof`, `POST /proof/session` | anônimo | cookie `__Host-`, loja conferida, uso único, limite por endereço | `platform_proof` |

## Painel e administração

Não mudaram nesta rodada; ver `docs/ecossistema/revisao-de-seguranca.md`. Os limites de tentativa do painel passaram a
ser duráveis, com os mesmos números.
