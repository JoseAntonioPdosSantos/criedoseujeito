# 0038 — Vários projetos no mesmo repositório

Estado: **aceita**. Data: 2026-12-21. Etapas 1 a 5 feitas.
Ajusta a 0001 (monólito modular) e complementa a 0005 (página do cliente em TypeScript).

Vocabulário desta decisão: **usuário** é quem encomenda o bolo; **cliente** é a confeiteira, dona da loja.

## Contexto

Há um só projeto, `apps/api`: um módulo Go, um binário, um processo, um PostgreSQL. Ele serve a API e todas as telas. O
código cresceu (só `internal/httpapi` tem cerca de 15 mil linhas, contando os testes) e separar depois ficará mais caro.
É preciso dividir agora, sem sair deste repositório, sem duplicar código e publicando tudo na mesma máquina.

## Decisão

**Fronts e back-ends separados por área, sobre um núcleo de regras escrito uma única vez.**

```
apps/                 fronts
  usuario/            montagem do bolo e conta
  loja/               vitrine pública
  painel/             painel da confeiteira, cadastro e primeiros passos
  admin/              administração da plataforma
packages/
  marca/              cores, fontes e logotipos
  comum/              código de tela usado por mais de um front
backend/              um módulo Go
  cmd/usuario/        back-end do app do usuário
  cmd/loja/           back-end da vitrine
  cmd/painel/         back-end do painel e da importação
  cmd/admin/          back-end da administração
  cmd/worker/         WhatsApp e limpeza de dados (uma única instância)
  cmd/ferramentas/    migrações e comandos de administração
  internal/           regras de negócio e o que é comum às áreas
  proto/              contrato gRPC do WhatsApp
e2e/                  testes de navegador, que atravessam as áreas
infra/                proxy, banco e publicação
```

Cada back-end é um programa próprio, com as rotas e o front da sua área. Todos compilam os mesmos pacotes de catálogo,
preço, pedido, agenda e identidade: **não há cópia de regra**. Uma área não importa o código de rotas de outra; um teste
confere isso.

### Rotas por área

| Área | API | Telas |
|---|---|---|
| usuario | `/api/v1/account/*`; `/api/v1/public/` (sessões, `me`, catálogo, preço, disponibilidade, pedidos, fotos, pronta entrega) | `/{slug}/a`, `/conta` |
| loja | `/api/v1/public/shops/*` | `/{slug}` |
| painel | `/api/v1/shop/*`, `/api/v1/import/*`, `/api/v1/public/signup`, `/api/v1/public/branding*` | `/painel*`, `/cadastro` |
| admin | `/api/v1/admin/*` | `/admin` |

Um proxy na frente entrega cada caminho ao seu programa. **O endereço público continua um só**, então cookies, proteção
contra CSRF e política de conteúdo seguem como estão. Os endereços das páginas e da API não mudam; os dos arquivos de
apoio (`/assets/…`) ganham o nome da área.

### Comunicação

- **Telas e back-ends:** REST, como hoje. GraphQL só entra quando uma tela precisar combinar dados que o REST atende mal;
  hoje não há esse caso.
- **Entre back-ends:** as regras são usadas como biblioteca, sem rede. **gRPC** só com o `worker`, que é o dono das
  sessões do WhatsApp: painel, loja e usuário pedem a ele estado, pareamento e envio. O canal é um *socket* local, com
  permissão só para o usuário do serviço; em mais de uma máquina, passa a exigir TLS mútuo. A loja (tenant) vem da sessão
  autenticada de quem chama, nunca do navegador.

### O simulador usa o app verdadeiro

O painel abre o próprio app do usuário num quadro, no mesmo endereço, com um link de prévia. Não existe cópia do app no
painel, e é assim que continua.

### Banco

Um só PostgreSQL, com as migrações num lugar e o isolamento por RLS de hoje. A separação é de código e de publicação,
não de dados.

## Alternativas

| Alternativa | Por que não |
|---|---|
| Serviço central de regras, chamado por gRPC pelos demais | Pedido, agenda e preço precisam da mesma transação, então o serviço central seria o sistema de hoje com intermediários na frente; mais contratos e mais pontos de falha |
| Um banco por serviço | Exigiria copiar dados e coordenar transações entre serviços |
| Só separar pastas | Não permite publicar nem escalar uma área sozinha |
| Reescrever os fronts em Next.js junto | Duas mudanças grandes ao mesmo tempo; decidir à parte |

## Etapas

Uma por vez, cada uma numa branch e num PR, sem mudar o que se vê na tela.

| Etapa | O que muda | Como se confirma |
|---|---|---|
| 1 | Só mudança de lugar: `apps/api` vira `backend/`, o front TypeScript vira `apps/usuario`, os testes de navegador vão para `e2e/`; ajusta `Makefile` e CI | `make check`, `make web` sem diferença, `make e2e` |
| 2 | `internal/httpapi` dividido por área, com o comum à parte; ainda um binário | Testes passam; a lista de rotas não muda |
| 3 | WhatsApp e limpeza vão para o `worker`, atrás de gRPC | Parear, receber e enviar num número de teste; publicar o resto sem derrubar a sessão |
| 4 | Um binário por área, proxy e roteiro de publicação em `infra/` | Testes de navegador através do proxy; reiniciar uma área não derruba as outras |
| 5 | Fronts em `apps/loja`, `apps/painel` e `apps/admin`, com `packages/marca` e `packages/comum` | Páginas iguais; a CI recusa arquivo gerado desatualizado |

A etapa 3 vem antes da 4 porque só um processo pode ser dono das sessões do WhatsApp.

## Consequências

- Passam a ser seis peças para publicar e acompanhar (quatro back-ends, o `worker` e o proxy), na mesma máquina.
- Mudança num pacote comum exige recompilar e republicar todos os back-ends.
- Os limites de tentativas continuam na memória de cada programa. Antes de rodar mais de uma cópia de uma área, eles e
  as fotos em pasta local precisam ir para um lugar compartilhado.
- Nenhuma etapa tem migração de banco. Voltar atrás é reverter o PR.

## Etapa 2 (feita)

`internal/httpapi` ficou com a montagem do handler e os testes, que passam pelo handler inteiro. As rotas estão em
`httpapi/usuario`, `httpapi/loja`, `httpapi/painel` e `httpapi/admin`, cada uma com o seu `Register`; o que mais de uma
usa (sessões, cookies, leitura e resposta, foto de produto, biblioteca inicial) está em `httpapi/comum`. A lista de
rotas e a área de cada uma estão em `httpapi/testdata/routes.txt`, conferidas por teste, assim como a regra de que uma
área não importa outra. Os limites de tentativas que valem para mais de uma área (login e link) continuam
compartilhados; na etapa 4 passam a ser um por programa.

## Etapa 3 (feita)

- `backend/cmd/worker` é dono das sessões do WhatsApp, das respostas do atendimento e da limpeza de dados. Uma trava
  no banco impede um segundo `worker`.
- A API pede a ele estado, pareamento e envio por gRPC (`backend/proto/whatsapp.proto`, `make proto`), num *socket*
  local que só o usuário do serviço abre (0600, em pasta 0700). Em mais de uma máquina, passa a exigir TLS mútuo.
- `internal/whatsapp` tem só os tipos; `whatsapp/sessions` usa o whatsmeow e `whatsapp/rpc` é a chamada. Um teste
  confere que a API não carrega o whatsmeow, e ela deixou de precisar da senha do banco das sessões
  (`MC_CHAT_DATABASE_URL`).
- Com o `worker` parado, o site funciona, as lojas aparecem sem WhatsApp, os avisos de pedido ficam para envio à mão
  e a tela de conexões informa que não conseguiu falar com o WhatsApp.
- Na publicação, o `worker` sobe antes e com o mesmo `.env` e a mesma pasta de fotos da API.

Falta confirmar com um número de teste: parear, receber, enviar e reiniciar a API sem derrubar a sessão.

## Etapa 4 (feita)

- Programas em `backend/cmd`: `usuario`, `loja`, `painel`, `admin`, `worker`, `proxy` e `ferramentas` (migrações e
  comandos de administração). `cmd/criedoseujeito` deixou de existir. Um teste confere que cada área só carrega as
  próprias rotas e que só o `worker` carrega o whatsmeow.
- O proxy é um programa Go do próprio repositório (`internal/proxy`), sem dependência nova. A tabela de caminhos é
  testada contra `testdata/routes.txt` e contra os arquivos que cada página pede.
- As áreas escutam em *sockets* locais (0600, em pasta 0700). Só o proxy os abre, por isso elas aceitam dele o endereço
  de quem chamou (`X-Real-IP`), usado nos limites de tentativas. O que o navegador mandar nesse cabeçalho é substituído.
- Os arquivos de apoio passaram a `/assets/{área}/`. O endereço é reescrito ao servir; os arquivos continuam num lugar
  só até a etapa 5.
- Uma área parada responde 503; as outras seguem.

## Etapa 5 (feita)

- As telas estão em `apps/usuario` (o app e a conta, em `telas/`), `apps/loja`, `apps/painel` e `apps/admin`;
  `packages/marca` tem cores, fontes e logotipos, e `packages/comum` o que mais de uma área usa.
- O Go só embute arquivos de dentro de `backend/`, então `make web` (`apps/montar.ts`) os monta em
  `internal/web/assets/{usuario,loja,painel,admin,comum}`, gerado e versionado. Um teste e a CI recusam cópia
  desatualizada ou sem fonte.
- Cada área serve só a sua pasta e a comum, em `/assets/{área}/`. O endereço continua reescrito ao servir, porque o
  arquivo comum não sabe qual área o pede.
- Os programas compartilham o pacote `internal/web`, então cada binário carrega os arquivos de todas as áreas, embora
  só sirva os seus. Separar também o embutido fica para quando o tamanho importar.
- Os fronts que eram HTML e JavaScript continuam assim: reescrevê-los é outra decisão.

## Em serviço: Docker

- Cada programa tem a sua imagem (`backend/Dockerfile`, um só build) e o seu contêiner (`infra/compose.app.yml`), sem
  root, com o sistema de arquivos só para leitura. As migrações rodam num contêiner próprio antes dos programas.
- Banco e programas usam `restart: unless-stopped`: voltam quando a máquina liga ou quando um deles cai.
- Os *sockets* e as fotos ficam em pastas da instância, montadas nos contêineres que precisam delas.
- `infra/publicar.sh <pasta>` constrói, faz backup, migra e recria só os contêineres cuja imagem mudou;
  `infra/compose.sh <pasta>` cuida deles.
