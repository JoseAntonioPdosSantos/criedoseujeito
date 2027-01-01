COMPOSE = docker compose --env-file .env -f infra/compose.yml
LOAD    = set -a && . ./.env && set +a

.PHONY: env up down migrate run proto shop catalog test check web e2e sdk
BUN = $(shell command -v bun || echo $(HOME)/.bun/bin/bun)

env: ## completa o .env com senhas e chaves aleatórias (não sobrescreve)
	@sh infra/gen-env.sh .env

up: env
	@sh infra/trocar-volume.sh conferir
	$(COMPOSE) up -d --wait db
	$(COMPOSE) exec -T db sh /docker-entrypoint-initdb.d/init.sh

down:
	$(COMPOSE) down

migrate: up
	$(LOAD) && cd backend && go run ./cmd/ferramentas migrate

# O worker, as quatro áreas e o proxy, juntos; Ctrl+C encerra todos.
run: migrate
	$(LOAD) && sh infra/rodar.sh

proto: ## gera o código do contrato gRPC (o resultado é versionado)
	cd backend && go run github.com/bufbuild/buf/cmd/buf@v1.57.0 generate proto --template proto/buf.gen.yaml

# make shop SLUG=primeiro-pedaco NAME="Primeiro Pedaço" EMAIL=dona@exemplo.com
shop: migrate
	$(LOAD) && cd backend && go run ./cmd/ferramentas create-shop -slug "$(SLUG)" -name "$(NAME)" -email "$(EMAIL)"

# make catalog SLUG=primeiro-pedaco FILE=docs/product/catalogo-ficticio.json
catalog: migrate
	$(LOAD) && cd backend && go run ./cmd/ferramentas load-catalog -slug "$(SLUG)" -file "$(abspath $(FILE))"

test: up
	$(LOAD) && cd backend && go test -count=1 ./...

check: up
	cd backend && test -z "$$(gofmt -l .)" && go vet ./...
	$(LOAD) && cd backend && go test -count=1 -race ./...

web: ## monta as telas de todas as áreas (o resultado é versionado)
	$(BUN) apps/montar.ts
	cd apps/usuario && $(BUN) install --frozen-lockfile && $(BUN) build.ts && $(BUN) --bun node_modules/typescript/bin/tsc --noEmit

e2e: up ## testes de navegador, com servidor e banco próprios
	cd e2e && $(BUN) install --frozen-lockfile
	sh e2e/run.sh

sdk: ## testa os kits para desenvolvedores (Go e TypeScript)
	cd sdk/go && go vet ./... && go test ./...
	cd sdk/typescript && $(BUN) test
