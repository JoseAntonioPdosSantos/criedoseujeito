# MeuCake

**Seu bolo. Sua criação. Sua experiência.**

SaaS para confeiteiras receberem encomendas de bolos montados pelo cliente.
Especificação: [docs/MeuCake-discovery.md](docs/MeuCake-discovery.md).

## Estado

| Etapa | Situação |
|---|---|
| 1. Fundação: API em Go, PostgreSQL com RLS, login, configurações da loja | pronta |
| 2. WhatsApp: QR, menu configurável, link pessoal | próxima |
| 3 a 7 | ver o plano na especificação |

Ainda não há telas: a etapa 1 é só a API.

## Rodando

Precisa de Docker, `make` e Go (o 1.22+ baixa sozinho a versão do `go.mod`).

```bash
make run     # gera .env, sobe o PostgreSQL (porta 5442), migra e serve em 127.0.0.1:8090
make shop SLUG=primeiro-pedaco NAME="Primeiro Pedaço" EMAIL=dona@exemplo.com
make check   # formatação, vet e todos os testes
```

`make shop` mostra a senha gerada uma única vez.

## API

| Rota | Quem |
|---|---|
| `POST /api/v1/shop/auth/login` | equipe da loja |
| `POST /api/v1/shop/auth/logout` · `GET /api/v1/shop/me` | sessão |
| `GET /api/v1/shop/settings` | sessão |
| `PUT /api/v1/shop/settings` | só a dona |
| `GET /healthz` · `GET /readyz` | monitoramento |

## Isolamento entre lojas

- A loja vem da sessão; nada enviado pelo navegador a define.
- Dados de loja ficam em tabelas com RLS forçada, acessadas por `db.WithTenant`.
- A API se recusa a subir com um usuário de banco que consiga ignorar a RLS.
- Tabela nova precisa de RLS ou entrar na lista de exceções de
  `internal/db/db_test.go`, senão o teste falha.
- Tabelas globais (`tenant`, `app_user`, `membership`, `staff_session`) não têm
  RLS: toda consulta a elas precisa filtrar a loja.

## Antes de publicar na internet

- Definir o proxy: o limite de tentativas de login usa o IP da conexão.
- HTTPS obrigatório (o cookie de sessão é `Secure`).
- Backup do banco com restauração testada.
