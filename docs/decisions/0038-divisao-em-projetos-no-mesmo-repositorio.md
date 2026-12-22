# 0038 — Vários projetos no mesmo repositório

Estado: **proposta**, aguardando revisão. Data: 2026-12-21. Nenhum código foi movido.
Complementa a 0001 (monólito modular) e a 0005 (página do cliente em TypeScript).

## Como está hoje

Há **um** projeto, `apps/api`: um módulo Go, um binário, um processo. Ele serve a API e todas as telas, embutidas nele.

| Parte | Onde fica | Como é feita |
|---|---|---|
| Servidor (API, WhatsApp, retenção, migrações) | `apps/api/internal` | Go |
| Montagem do produto pelo cliente (`/{slug}/a`) | `apps/api/web` → `internal/web/assets/app` | TypeScript e three.js, compilado com bun |
| Vitrine da loja e conta do cliente | `internal/web/assets` | HTML e JavaScript sem compilação |
| Painel da loja, cadastro e administração | `internal/web/assets` | HTML e JavaScript sem compilação |

Ou seja: não existe hoje um projeto de front separado, nem um app do cliente com back e front próprios. O que o cliente
usa está dividido entre dois jeitos de fazer front, e o "back" dele são as rotas `/api/v1/public` e `/api/v1/account`
do mesmo servidor.

## Decisão proposta

**Dividir o front em projetos; manter um só back-end, organizado por área.**

```
apps/
  api/        servidor Go (todas as áreas)
  cliente/    montagem, vitrine e conta
  painel/     painel da loja, cadastro e primeiros passos
  admin/      administração da plataforma
packages/
  marca/      cores, fontes e logotipos
  comum/      JavaScript usado por mais de um front (dinheiro, desenhos, editor de produto)
e2e/          testes de navegador, que atravessam todos
infra/
docs/
```

### O cliente não ganha um back-end próprio

Um segundo servidor para o cliente usaria as mesmas tabelas, o mesmo catálogo, o mesmo cálculo de preço, a mesma agenda
e os mesmos pedidos que o painel. O resultado seria regra duplicada (e preço divergente) ou um serviço chamando o outro,
além de duas publicações em ordem certa e duas superfícies para isolar por loja. Isso contraria o CLAUDE.md (sem
microsserviços no MVP) sem um problema que o justifique.

A separação que se quer no back-end é de **código**: hoje `internal/httpapi` reúne as rotas de cliente, loja,
administração e importação, com cerca de 15 mil linhas contando os testes. Elas passam a ser pacotes por área, sobre os
mesmos pacotes de domínio, no mesmo binário.

### Um só endereço

Os fronts são separados no código, mas continuam compilados para dentro de `apps/api/internal/web/assets` e servidos pelo
Go (o `go:embed` não alcança arquivos fora do módulo). Endereços, cookies, proteção contra CSRF, política de conteúdo e o
simulador (que abre a página do cliente num quadro do mesmo endereço) ficam como estão. Não há CORS nem publicação nova.

## Alternativas

| Alternativa | Ganho | Custo | Avaliação |
|---|---|---|---|
| Só arrumar pastas dentro de `apps/api` | Muito pouco trabalho | Os fronts continuam presos ao servidor | Não atende ao pedido |
| **Fronts separados, um back-end** | Fronteiras claras sem operar mais nada | Mover arquivos e ajustar compilação e testes | **Recomendada** |
| Back-end do cliente separado | Publicar e escalar o cliente sozinho | Regras duplicadas ou chamadas entre serviços | Sem motivo hoje |
| Cada front publicado sozinho (outro endereço) | Publicar telas sem o servidor | CORS, cookies entre domínios, versões incompatíveis | Sem motivo hoje |
| Reescrever em Next.js junto | Uma só tecnologia de front, como diz o CLAUDE.md | Reescrita de todas as telas ao mesmo tempo que a mudança | Decidir à parte |

## Etapas

Uma por vez, cada uma numa branch e num PR, sem mudar o que o usuário vê.

| Etapa | O que muda | Como se confirma |
|---|---|---|
| 1 | `apps/api/web` vira `apps/cliente`; os testes de navegador vão para `e2e/`; ajusta `Makefile`, CI e `.gitignore` | `make check`, `make web` sem diferença no resultado, `make e2e` |
| 2 | Cria `packages/marca` e `packages/comum`, com um passo que copia para o servidor | Páginas iguais; a CI recusa cópia desatualizada |
| 3 | Vitrine e conta vão para `apps/cliente` | Mesmos endereços; testes de vitrine e conta |
| 4 | Painel vai para `apps/painel` e administração para `apps/admin`; `web.go` passa a registrar por pasta | Teste que confere todos os endereços de hoje |
| 5 | `internal/httpapi` dividido em `public`, `shop`, `admin` e `importacao`, com o que é comum à parte | `go test ./...`; a lista de rotas não muda |

A etapa 4 é a maior, porque `web.go` lista cada arquivo à mão. Antes de mover, ela precisa do teste que fixa os endereços.

## Fica para depois

- **WhatsApp em processo próprio.** É a divisão de back-end com motivo concreto: hoje só pode haver uma instância do
  servidor, porque ela guarda as sessões, e cada publicação as derruba. Exige um canal entre os dois processos (parear,
  enviar, estado). Vale uma decisão própria quando as quedas ou a necessidade de várias instâncias incomodarem.
- **Next.js e React.** O CLAUDE.md os cita como referência e a 0005 adiou. Com os fronts separados, cada um pode migrar
  sozinho. Até lá, o CLAUDE.md e `docs/architecture/architecture.md` descrevem algo diferente do código.

## Riscos

- Mover muitos arquivos atrapalha trabalho paralelo; a regra de uma branch ativa por vez já evita isso.
- Os arquivos compilados são versionados: depois de cada etapa é preciso rodar `make web` e conferir.
- Nenhuma etapa tem migração de banco. Voltar atrás é reverter o PR.
