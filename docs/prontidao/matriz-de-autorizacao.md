# Matriz de autorização da identidade do cliente

Comportamento atual (0061). O risco A3 está aberto e um desenho novo está em confirmação com o dono; ele não está aqui. Atores: **An** anônimo; **L** sessão por link não confirmada;
**C** sessão por link confirmada (código da loja ou mensagem à plataforma); **S** sessão com e-mail e senha. "própria" =
só o que é da conta da sessão. Nenhum identificador enviado pelo navegador escolhe a loja ou a conta; id alheio e
inexistente recebem a mesma resposta. Outra conta nunca é alcançada por rota nenhuma. **Chave** = o que a contenção
desliga (`503`).

## Conta do cliente (`/api/v1/account`)

| Método e rota | An | L | C | S | Chave |
|---|---|---|---|---|---|
| `POST /login` | com e-mail e senha | - | - | - | - |
| `POST /logout` | 204 | própria | própria | própria | - |
| `GET /me`, `GET, POST, DELETE /photo`, `PUT /profile`, `PUT /timezone` | 401 | própria | própria | própria | - |
| `GET /shops`, `GET /orders`, `GET /orders/{shop}/{protocol}` | 401 | só a loja do link | todas | todas | `space`: C e S ficam como L (S, sem loja de link, não vê nenhuma) |
| `POST /shops/{slug}/open` | 401 | só a loja do link | todas | todas | `space` |
| `PUT /handle` | 401 | 403 | própria, uma vez | própria, uma vez | `space` |
| `GET /sessions` | 401 | própria | própria | própria | - |
| `DELETE /sessions` | 401 | só outras sessões de link não confirmadas e as da loja do link | todas as outras | todas as outras | `space`: C continua podendo |
| `POST /code` (pede código à loja), `POST /confirm` | 401 | confirma | 204 | 204 | `space` |
| `POST, GET /proof` (`confirm`), `POST /proof/confirm` | 401 | própria | própria | própria | `platform_proof`; `POST /proof/confirm` também `space` |
| `PUT /credentials`, `DELETE /` | 401 | com código da loja | com código da loja | com a senha atual (ou código da loja) | - |
| `POST /proof` (`number`), `GET, POST /number`, `POST /number/code`, `/number/verify` | 401 | 403 | 403 | própria, com senha e prova do número novo | `number_change` |
| `GET /gifts`; revogar consentimento, convite ou autorização; resgatar; gostos | 401 | própria | própria | própria | `gifts` (desligada) |
| conceder consentimento, convidar, `GET, PUT /health` | 401 | 409 | 409 | própria | `gifts`, `health` (desligadas) |

## Vitrine (`/api/v1/public/shops/{slug}`)

| Rota | Quem | Controle | Chave |
|---|---|---|---|
| `POST /code`, `POST /session` | anônimo | limite por endereço, telefone e loja; código de uso único | - |
| `POST, GET /proof`, `POST /proof/session` | anônimo | cookie `__Host-`, loja conferida, uso único, limite por endereço | `platform_proof` |

## Painel e administração

Não mudaram nesta rodada; ver `docs/ecossistema/revisao-de-seguranca.md`. Os limites de tentativa do painel passaram a
ser duráveis, com os mesmos números.
