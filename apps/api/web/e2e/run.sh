#!/bin/sh
# Browser tests against a server of their own, on a database created and
# dropped here. Needs the development database (make up) and Google Chrome.
set -eu
cd "$(dirname "$0")/../../../.."
root=$PWD
work=$root/apps/api/web/.server
mkdir -p "$work"
set -a; . ./.env; set +a
# Playwright needs a current Node; the system one may be old.
if [ "$(node -p 'process.versions.node.split(".")[0]' 2>/dev/null || echo 0)" -lt 18 ]; then
  newest=$(ls -d "$HOME"/.nvm/versions/node/v2*/bin 2>/dev/null | sort -V | tail -1)
  [ -n "$newest" ] || { echo "instale o Node 20 ou mais novo"; exit 1; }
  PATH=$newest:$PATH
fi

sql() { docker compose --env-file "$root/.env" -f "$root/infra/compose.yml" exec -T db psql -U postgres -v ON_ERROR_STOP=1 -q "$@"; }
db() { echo "$1" | sed 's#/[^/?]*?#/mc_e2e?#'; }
sql -c "DROP DATABASE IF EXISTS mc_e2e WITH (FORCE)" -c "CREATE DATABASE mc_e2e OWNER mc_owner"
sql -d mc_e2e -c "CREATE SCHEMA wa AUTHORIZATION mc_chat"
MC_DATABASE_URL=$(db "$MC_DATABASE_URL") MC_MIGRATE_DATABASE_URL=$(db "$MC_MIGRATE_DATABASE_URL")
MC_CHAT_DATABASE_URL=$(db "$MC_CHAT_DATABASE_URL")
export MC_DATABASE_URL MC_MIGRATE_DATABASE_URL MC_CHAT_DATABASE_URL
export MC_UPLOAD_DIR=$work/uploads
export MC_ADDR=127.0.0.1:8099 MC_PUBLIC_URL=http://127.0.0.1:8099 MC_SHOP_PASSWORD=senha-de-teste-e2e

(cd apps/api && go build -o "$work/criedoseujeito" ./cmd/criedoseujeito)
"$work/criedoseujeito" migrate
"$work/criedoseujeito" create-shop -slug tela -name "Loja de Teste" -email tela@exemplo.test >/dev/null
"$work/criedoseujeito" load-catalog -slug tela -file "$root/docs/product/catalogo-ficticio.json" >/dev/null
"$work/criedoseujeito" create-shop -slug padaria -name "Padaria de Teste" -email padaria@exemplo.test >/dev/null
"$work/criedoseujeito" load-catalog -slug padaria -file "$root/docs/product/catalogo-ficticio.json" >/dev/null
"$work/criedoseujeito" create-shop -slug balcao -name "Balcão de Teste" -email balcao@exemplo.test >/dev/null
"$work/criedoseujeito" load-catalog -slug balcao -file "$root/docs/product/catalogo-ficticio.json" >/dev/null
# empty: the simulator tests fill it themselves, without spending a signup
"$work/criedoseujeito" create-shop -slug estudio -name "Casa de Bolos" -email estudio@exemplo.test >/dev/null
"$work/criedoseujeito" create-shop -slug envio -name "Loja do Envio" -email envio@exemplo.test >/dev/null
"$work/criedoseujeito" load-catalog -slug envio -file "$root/docs/product/catalogo-ficticio.json" >/dev/null
"$work/criedoseujeito" create-shop -slug pronta -name "Vitrine de Teste" -email pronta@exemplo.test >/dev/null
"$work/criedoseujeito" load-catalog -slug pronta -file "$root/docs/product/catalogo-ficticio.json" >/dev/null
MC_ADMIN_PASSWORD=senha-de-teste-e2e "$work/criedoseujeito" create-admin -email chefe@exemplo.test >/dev/null
"$work/criedoseujeito" serve > "$work/server.log" 2>&1 &
server=$!
trap 'kill $server; sql -c "DROP DATABASE mc_e2e WITH (FORCE)"' EXIT
timeout 30 sh -c 'until curl -sf http://127.0.0.1:8099/readyz; do sleep 0.2; done'

cd apps/api/web
node e2e/seed.mjs > "$work/link.txt"
node e2e/seed-padaria.mjs > "$work/link-padaria.txt"
npx playwright test "$@"
