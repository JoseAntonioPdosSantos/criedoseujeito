# Crie do Seu Jeito

**Seu bolo. Sua criação. Sua experiência.**

SaaS para confeiteiras receberem encomendas de bolos montados pelo cliente.
Especificação: [docs/CrieDoSeuJeito-discovery.md](docs/CrieDoSeuJeito-discovery.md).

## Estado

| Etapa | Situação |
|---|---|
| 1. Fundação: API em Go, PostgreSQL com RLS, login, configurações da loja | pronta |
| 2. WhatsApp: QR, menu configurável, link pessoal | pronta no código; falta ler o QR com um celular |
| 3. Catálogo e preço | pronta com dados fictícios; falta a tabela real |
| 4. Configurador: desenho, data, fotos | prontos (fotos: ver decisão 0007) |
| 5. Pedido e agenda | envio, confirmação e recusa prontos; faltam proposta e estados de produção |
| 6 e 7 | ver o plano na especificação |
| Identidade visual por empresa (logo, cores, aparência; login institucional) | pronta (decisão 0014) |

A página do cliente tem seis etapas (data, tamanho, sabores, cobertura, decoração e
revisão), com bolo em 3D e desenho de reserva, e envia o pedido. O painel da loja
continua provisório.

## Rodando

Precisa de Docker, `make` e Go (o 1.22+ baixa sozinho a versão do `go.mod`).

```bash
make run     # gera .env, sobe o PostgreSQL (porta 5442), migra, sobe o worker e serve em 127.0.0.1:8090
make shop SLUG=primeiro-pedaco NAME="Primeiro Pedaço" EMAIL=dona@exemplo.com
make check   # formatação, vet e todos os testes
```

`make shop` mostra a senha gerada uma única vez.

São vários programas (decisão 0038): um `proxy`, o único aberto à rede (`MC_ADDR`), um para cada área (`usuario`,
`loja`, `painel`, `admin`), atrás dele, e o `worker`, que mantém as sessões do WhatsApp e apaga dados vencidos. Eles se
falam por *sockets* locais (`MC_RUN_DIR`, padrão `data/run`; `MC_WORKER_SOCKET`, padrão `data/worker.sock`) e precisam
do mesmo `MC_UPLOAD_DIR`. Só um `worker` roda por banco. Reiniciar uma área não derruba as outras nem o WhatsApp; com o
`worker` parado, o site segue no ar e as lojas aparecem sem WhatsApp. Migrações e comandos de administração estão em
`backend/cmd/ferramentas`.

### Em serviço: Docker

Tudo roda em contêineres (`infra/compose.yml` e `infra/compose.app.yml`): o banco, um por programa e as migrações. Eles
voltam sozinhos quando a máquina liga ou um programa cai. Só o `proxy` abre porta, e só para a própria máquina.

Uma instância é uma pasta com um `instance.env` (`MC_PUBLIC_URL`, e opcionalmente `MC_PORT`, `MC_DB` e `MC_SHOP_DOMAIN`); ali ficam as
fotos, os backups e os *sockets*. As senhas vêm do `.env` do repositório.

```bash
sh infra/publicar.sh <pasta>            # constrói, faz backup, migra e recria só o que mudou
sh infra/compose.sh <pasta> ps          # e logs, restart, stop...
sh infra/compose.sh <pasta> run --rm migrate create-admin -email a@b.c
```

Fica **uma cópia do banco por instância**, em `backup/`: a feita pela última publicação, com o estado de antes dela.
As anteriores (`<banco>-AAAAMMDD-HHMMSS.dump`) são apagadas só depois de a nova ser gravada e lida de volta e de a
publicação ficar pronta; se um passo falhar, nada é apagado. A cópia **não é criptografada** e não inclui as fotos.

`make run` continua rodando os programas direto na máquina, para desenvolver, com o banco que o `.env` indicar: por
padrão `mc_dev`, separado do banco de qualquer instância.
`make down` apaga o contêiner do banco, inclusive o de uma instância publicada.

## Funções desligadas

Várias funções vêm desligadas e só ligam com a variável `MC_FEATURE_*` igual a `on`. A lista completa, com a decisão de
cada uma e as pastas que algumas usam, está em [.env.example](.env.example); em serviço, as mesmas variáveis passam por
`infra/compose.app.yml`. Para desligar na hora, sem reiniciar, as que aceitam: `ferramentas switch <nome> off`. Nenhuma
deve ser ligada para pessoas reais antes das revisões que a sua decisão pede.

## E-mail

A conta do cliente (e-mail e senha, decisão 0063) depende de e-mail: confirmar o endereço e "Esqueci a senha". Defina
`MC_SMTP_URL` e `MC_MAIL_FROM` no `.env`; em desenvolvimento e teste, `MC_MAIL_DIR=<pasta>` grava cada mensagem num
arquivo e nada é enviado. Os links usam `MC_PUBLIC_URL`. Sem e-mail configurado, a conta é criada mas não se confirma,
e "Esqueci a senha" responde que não foi possível.

## Catálogo e preços

```bash
make catalog SLUG=primeiro-pedaco FILE=docs/product/catalogo-ficticio.json
```

Carrega os **preços fictícios** como rascunho (substitui o rascunho atual). No painel,
em **Catálogo e preços**, dá para editar e simular. Para publicar é preciso conferir
os alergênicos de cada item comestível; o arquivo fictício vem sem eles de propósito.

## Telas

Cada área tem o seu front: `apps/usuario` (o app do cliente em TypeScript e three.js, mais a conta), `apps/loja`,
`apps/painel` e `apps/admin`. O que é de mais de uma fica em `packages/marca` (cores, fontes, logotipos) e
`packages/comum`. `make web` monta tudo em `backend/internal/web/assets`, que é **gerado e versionado**: `go build` não
depende de ferramentas de front. Edite as fontes, nunca as cópias; um teste e a CI recusam cópia desatualizada.

```bash
make web   # depois de mudar uma tela: monta, compila e confere os tipos (precisa do bun 1.1.43)
make e2e   # testes de navegador (Node 20+ e Google Chrome), com banco próprio
```

Mais detalhes em `docs/decisions/0005-pagina-do-cliente-e-3d.md`.

## Testando o WhatsApp

1. `make shop ...` e `make run`, depois abra <http://127.0.0.1:8090/painel>.
2. Em **WhatsApp → Conectar**, leia o QR com um **número de teste** (a conexão não é
   oficial e o número pode ser bloqueado).
3. De outro celular, mande "oi" para esse número e escolha a opção 1.

O link recebido aponta para `127.0.0.1`: ele só abre no próprio computador. Abrir
no celular precisa de um endereço **HTTPS** (hospedagem ou túnel) em `MC_PUBLIC_URL`,
porque o navegador recusa o cookie de sessão em `http` fora do próprio computador.

`MC_SHOP_DOMAIN` (ex.: `criedoseujeito.com.br`) é o domínio comercial mostrado no
cadastro como endereço das lojas. Sem ele vale o host de `MC_PUBLIC_URL`, a não ser que
seja provisório (túnel `trycloudflare.com`, IP, `localhost`): aí a tela mostra só
`/nome-da-loja`. Configurar o nome não cria DNS nem certificado; o domínio precisa
apontar para a instância antes.

**Presentes e alergias** (decisão 0058) vêm desligados: `MC_FEATURE_GIFTS=on` e `MC_FEATURE_HEALTH=on` os ligam, e não
devem ser ligados para pessoas reais antes da revisão jurídica e de segurança alimentar. Para desligar na hora, sem
reiniciar: `ferramentas switch gifts off` (ou `health`); `ferramentas switch gifts env` volta ao que o ambiente diz.

**Guia da Loja** (decisão 0059) vem desligado: `MC_FEATURE_GUIDE=on` o liga, e não deve ser ligado para lojas reais antes
de haver revisores jurídico e técnico do conteúdo. Para desligar na hora: `ferramentas switch guide off`.

**Contenção da identidade do cliente** (decisão 0061): o que é de todas as lojas, a confirmação por mensagem à
plataforma e a troca de número vêm **ligados**. Para desligar, use `MC_FEATURE_SPACE=off`,
`MC_FEATURE_PLATFORM_PROOF=off` ou `MC_FEATURE_NUMBER_CHANGE=off` (qualquer valor diferente de vazio ou `on` também
desliga); na hora e em todas as instâncias: `ferramentas switch space|platform-proof|number-change off`, e `env` devolve
ao que a variável diz. Os pedidos nas lojas e a exclusão da conta continuam.

## Vendo como o cliente

No painel, em **Enviar um link à mão**, gere um link e abra-o no mesmo computador.
Para ver em tamanho de celular, use F12 e `Ctrl+Shift+M`. O catálogo precisa estar
publicado.

## Recebendo pedidos

No painel, em **Agenda**, confira a agenda e toque em **Salvar agenda**: sem
isso o cliente monta o bolo, mas não envia. Os pedidos aparecem na mesma tela para
confirmar ou recusar. Detalhes em `docs/decisions/0006-pedido-e-agenda.md`.
O limite de pedidos aguardando resposta é definido para cada cliente, em **Pedidos**
(0 = sem limite, o padrão).

O cliente pode anexar até 3 fotos de referência. Elas ficam na pasta privada `MC_UPLOAD_DIR`
(padrão `data/uploads`, fora do git) e só a loja do pedido as abre. Veja
`docs/decisions/0007-fotos-de-referencia.md`. Faça cópia dessa pasta junto com o banco.

Dados pessoais de pedidos são apagados sozinhos (90 dias depois de um pedido confirmado, 30
depois de um recusado ou vencido) e a dona pode apagar os de um cliente em **Pedidos**.
Veja `docs/decisions/0008-retencao-e-apagamento.md`.

## API

| Rota | Quem |
|---|---|
| `POST /api/v1/shop/auth/login` | equipe da loja |
| `POST /api/v1/shop/auth/logout` · `GET /api/v1/shop/me` | sessão |
| `GET /api/v1/shop/settings` | sessão |
| `PUT /api/v1/shop/settings` | só a dona |
| `GET /api/v1/shop/menu` · `PUT` | equipe lê; só a dona altera |
| `GET /api/v1/shop/whatsapp` · `POST .../pair` · `.../logout` | só a dona |
| `GET/POST /api/v1/shop/links` · `POST .../{id}/revoke` | dona e atendente |
| `PUT /api/v1/shop/links/{id}/limit` · `POST .../{id}/erase` | só a dona |
| `GET /api/v1/shop/catalog` · `POST .../preview` | dona e atendente |
| `PUT /api/v1/shop/catalog` · `POST .../publish` | só a dona |
| `POST /api/v1/public/sessions` · `GET /api/v1/public/me` | cliente, pelo link |
| `GET /api/v1/public/catalog` · `POST /api/v1/public/price-preview` | cliente, pelo link |
| `POST /api/v1/public/availability` · `GET/POST /api/v1/public/orders` | cliente, pelo link |
| `POST /api/v1/public/photos` · `DELETE .../photos/{id}` | cliente, pelo link |
| `GET /api/v1/shop/orders` · `POST .../{id}/decision` · `GET .../{id}/photos/{foto}` | dona e atendente |
| `GET /api/v1/shop/schedule` · `PUT` | equipe lê; só a dona altera |
| `GET /healthz` · `GET /readyz` | monitoramento |

## Isolamento entre lojas

- A loja vem da sessão; nada enviado pelo navegador a define.
- Dados de loja ficam em tabelas com RLS forçada, acessadas por `db.WithTenant`.
- A API se recusa a subir com um usuário de banco que consiga ignorar a RLS.
- Tabela nova precisa de RLS ou entrar na lista de exceções de
  `internal/db/db_test.go`, senão o teste falha.
- Tabelas globais (`tenant`, `app_user`, `membership`, `staff_session`,
  `chat_device`, `link_route`, `customer_session`) não têm RLS: toda consulta a
  elas precisa filtrar a loja.
- As chaves das sessões do WhatsApp ficam no esquema `wa`, com um usuário de banco
  próprio, que não lê dados das lojas.
- Só pode existir **uma instância** da API: ela mantém as sessões do WhatsApp.

## Antes de publicar na internet

- Definir o proxy: o limite de tentativas de login usa o IP da conexão.
- HTTPS obrigatório (o cookie de sessão é `Secure`).
- Backup do banco com restauração testada (o esquema `wa` guarda credenciais do
  WhatsApp) e das chaves `MC_LINK_KEY` e `MC_PASSWORD_PEPPER`, guardadas à parte.
  Sem a `MC_PASSWORD_PEPPER` certa ninguém entra com a senha (decisão 0046).
