COMPOSE = docker compose --env-file .env -f infra/compose.yml
LOAD    = set -a && . ./.env && set +a

.PHONY: env up down migrate run shop catalog test check

env: ## completa o .env com senhas e chaves aleatórias (não sobrescreve)
	@sh infra/gen-env.sh .env

up: env
	$(COMPOSE) up -d --wait db
	$(COMPOSE) exec -T db sh /docker-entrypoint-initdb.d/init.sh

down:
	$(COMPOSE) down

migrate: up
	$(LOAD) && cd apps/api && go run ./cmd/meucake migrate

run: migrate
	$(LOAD) && cd apps/api && go run ./cmd/meucake serve

# make shop SLUG=primeiro-pedaco NAME="Primeiro Pedaço" EMAIL=dona@exemplo.com
shop: migrate
	$(LOAD) && cd apps/api && go run ./cmd/meucake create-shop -slug "$(SLUG)" -name "$(NAME)" -email "$(EMAIL)"

# make catalog SLUG=primeiro-pedaco FILE=docs/product/catalogo-ficticio.json
catalog: migrate
	$(LOAD) && cd apps/api && go run ./cmd/meucake load-catalog -slug "$(SLUG)" -file "$(abspath $(FILE))"

test: up
	$(LOAD) && cd apps/api && go test -count=1 ./...

check: up
	cd apps/api && test -z "$$(gofmt -l .)" && go vet ./...
	$(LOAD) && cd apps/api && go test -count=1 -race ./...
