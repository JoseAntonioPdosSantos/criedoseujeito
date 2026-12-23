COMPOSE = docker compose --env-file .env -f infra/compose.yml
LOAD    = set -a && . ./.env && set +a

.PHONY: env up down migrate run proto shop catalog test check web e2e
BUN = $(shell command -v bun || echo $(HOME)/.bun/bin/bun)

env: ## completa o .env com senhas e chaves aleatórias (não sobrescreve)
	@sh infra/gen-env.sh .env

up: env
	$(COMPOSE) up -d --wait db
	$(COMPOSE) exec -T db sh /docker-entrypoint-initdb.d/init.sh

down:
	$(COMPOSE) down

migrate: up
	$(LOAD) && cd backend && go run ./cmd/criedoseujeito migrate

# O worker (WhatsApp e limpeza) e a API, juntos; Ctrl+C encerra os dois.
run: migrate
	$(LOAD) && cd backend && { go run ./cmd/worker & go run ./cmd/criedoseujeito serve; kill $$! 2>/dev/null; wait; }

proto: ## gera o código do contrato gRPC (o resultado é versionado)
	cd backend && go run github.com/bufbuild/buf/cmd/buf@v1.57.0 generate proto --template proto/buf.gen.yaml

# make shop SLUG=primeiro-pedaco NAME="Primeiro Pedaço" EMAIL=dona@exemplo.com
shop: migrate
	$(LOAD) && cd backend && go run ./cmd/criedoseujeito create-shop -slug "$(SLUG)" -name "$(NAME)" -email "$(EMAIL)"

# make catalog SLUG=primeiro-pedaco FILE=docs/product/catalogo-ficticio.json
catalog: migrate
	$(LOAD) && cd backend && go run ./cmd/criedoseujeito load-catalog -slug "$(SLUG)" -file "$(abspath $(FILE))"

test: up
	$(LOAD) && cd backend && go test -count=1 ./...

check: up
	cd backend && test -z "$$(gofmt -l .)" && go vet ./...
	$(LOAD) && cd backend && go test -count=1 -race ./...

web: ## recompila a página do cliente (o resultado é versionado)
	cd apps/usuario && $(BUN) install --frozen-lockfile && $(BUN) build.ts && $(BUN) --bun node_modules/typescript/bin/tsc --noEmit

e2e: up ## testes de navegador, com servidor e banco próprios
	cd e2e && $(BUN) install --frozen-lockfile
	sh e2e/run.sh
