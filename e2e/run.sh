#!/bin/sh
# Browser tests against a server of their own, on a database created and
# dropped here. Needs the development database (make up) and Google Chrome.
set -eu
cd "$(dirname "$0")/.."
root=$PWD
work=$root/e2e/.server
mkdir -p "$work"
set -a; . ./.env; set +a
# Playwright needs a current Node; the system one may be old.
if [ "$(node -p 'const m = +process.versions.node.split(".")[0]; m >= 18 && m % 2 === 0' 2>/dev/null)" != true ]; then
  newest=$(ls -d "$HOME"/.nvm/versions/node/v2[024]*/bin 2>/dev/null | sort -V | tail -1) # long-term releases only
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
rm -rf "$work/mail"
export MC_MAIL_DIR=$work/mail
# Outside services have stand-ins of the tests only: codes to phones are written to a folder and the
# company register is a small server of made-up companies.
rm -rf "$work/sms"
export MC_SMS_DIR=$work/sms MC_CNPJ_PROVIDER=brasilapi MC_CNPJ_URL=http://127.0.0.1:8098
export MC_SHOP_DOMAIN=criedoseujeito.example
export MC_UPLOAD_DIR=$work/uploads MC_WORKER_SOCKET=$work/run/worker.sock MC_RUN_DIR=$work/run
export MC_LOGIN_IP_LIMIT=300 MC_SIGNUP_IP_LIMIT=300 MC_LINK_IP_LIMIT=300 MC_ADDR=127.0.0.1:8099 MC_PUBLIC_URL=http://127.0.0.1:8099 MC_SHOP_PASSWORD=senha-de-teste-e2e
export MC_PASSWORD_PEPPER=segredo-so-dos-testes-0123456789abcdef
# Gifts and allergies are off, whatever the .env says: presentes.spec turns them on in a set of programs of its own.
export MC_FEATURE_GIFTS= MC_FEATURE_HEALTH=
# The shop's guide too: guia.spec turns it on in programs of its own.
export MC_FEATURE_GUIDE=
export MC_FEATURE_MCP=
# The search between shops, buying through assistants and their changes: descoberta.spec turns them on in its own programs.
export MC_FEATURE_DISCOVER= MC_FEATURE_COMMERCE= MC_FEATURE_MCP_WRITE= MC_FEATURE_MCP_ALERTS=
# Personal space, kitchen protection, campaigns, quotes and party plans (decisions 0068 to 0072): espaco.spec turns them on.
export MC_FEATURE_PERSONAL= MC_FEATURE_PROTECT= MC_FEATURE_GROWTH= MC_FEATURE_RFQ= MC_FEATURE_EVENTS= MC_CAMPAIGN_DIR=
# Supplies, demand and integrations (decisions 0073 to 0075), also turned on by espaco.spec alone.
export MC_FEATURE_SUPPLY= MC_FEATURE_SUPPLY_GROUP= MC_FEATURE_INTELLIGENCE= MC_FEATURE_CONNECT= MC_WEBHOOK_TEST_HOSTS= MC_CONNECT_SANDBOX=

(cd backend && go build -o "$work/bin/" ./cmd/...)
"$work/bin/ferramentas" migrate
"$work/bin/ferramentas" create-shop -slug tela -name "Loja de Teste" -email tela@exemplo.test >/dev/null
"$work/bin/ferramentas" load-catalog -slug tela -file "$root/docs/product/catalogo-ficticio.json" >/dev/null
"$work/bin/ferramentas" create-shop -slug padaria -name "Padaria de Teste" -email padaria@exemplo.test >/dev/null
"$work/bin/ferramentas" load-catalog -slug padaria -file "$root/docs/product/catalogo-ficticio.json" >/dev/null
"$work/bin/ferramentas" create-shop -slug balcao -name "Balcão de Teste" -email balcao@exemplo.test >/dev/null
"$work/bin/ferramentas" load-catalog -slug balcao -file "$root/docs/product/catalogo-ficticio.json" >/dev/null
# empty: the simulator tests fill it themselves, without spending a signup
"$work/bin/ferramentas" create-shop -slug estudio -name "Casa de Bolos" -email estudio@exemplo.test >/dev/null
"$work/bin/ferramentas" create-shop -slug envio -name "Loja do Envio" -email envio@exemplo.test >/dev/null
"$work/bin/ferramentas" load-catalog -slug envio -file "$root/docs/product/catalogo-ficticio.json" >/dev/null
"$work/bin/ferramentas" create-shop -slug pronta -name "Vitrine de Teste" -email pronta@exemplo.test >/dev/null
"$work/bin/ferramentas" load-catalog -slug pronta -file "$root/docs/product/catalogo-ficticio.json" >/dev/null
for n in 1 2; do
  "$work/bin/ferramentas" create-shop -slug conta$n -name "Doceria $n" -email conta$n@exemplo.test >/dev/null
  "$work/bin/ferramentas" load-catalog -slug conta$n -file "$root/docs/product/catalogo-ficticio.json" >/dev/null
done
# the password of this one is changed by the recovery test
"$work/bin/ferramentas" create-shop -slug esqueci -name "Loja do Esquecido" -email esqueci@exemplo.test >/dev/null
# contracts: a shop whose plan the test changes
"$work/bin/ferramentas" create-shop -slug contrato -name "Loja do Contrato" -email contrato@exemplo.test >/dev/null
"$work/bin/ferramentas" create-shop -slug modelos -name "Casa dos Modelos" -email modelos@exemplo.test >/dev/null
"$work/bin/ferramentas" load-catalog -slug modelos -file "$root/docs/product/catalogo-ficticio.json" >/dev/null
# the templates of the shop page: a bakery and a shop of another niche
for s in moldes joias; do
  "$work/bin/ferramentas" create-shop -slug $s -name "Loja $s" -email $s@exemplo.test >/dev/null
  "$work/bin/ferramentas" load-catalog -slug $s -file "$root/docs/product/catalogo-ficticio.json" >/dev/null
done
# two brands and one customer of both: the spec prepares them itself
for s in jornada1 jornada2; do
  "$work/bin/ferramentas" create-shop -slug $s -name "Loja $s" -email $s@exemplo.test >/dev/null
  "$work/bin/ferramentas" load-catalog -slug $s -file "$root/docs/product/catalogo-ficticio.json" >/dev/null
done
# the person's space and the shop pages of decisions 0068 to 0072
"$work/bin/ferramentas" create-shop -slug espaco -name "Doceria do Espaço" -email espaco@exemplo.test >/dev/null
"$work/bin/ferramentas" load-catalog -slug espaco -file "$root/docs/product/catalogo-ficticio.json" >/dev/null
# presents: the spec reviews its menu itself
"$work/bin/ferramentas" create-shop -slug presente -name "Ateliê do Presente" -email presente@exemplo.test >/dev/null
"$work/bin/ferramentas" load-catalog -slug presente -file "$root/docs/product/catalogo-ficticio.json" >/dev/null
# the shop's guide and its curation
"$work/bin/ferramentas" create-shop -slug guia -name "Loja do Guia" -email guia@exemplo.test >/dev/null
"$work/bin/ferramentas" load-catalog -slug guia -file "$root/docs/product/catalogo-ficticio.json" >/dev/null
# readiness: two shops of one customer, one with nothing on sale and one with very many products
for s in prontidao1 prontidao2 lotada; do
  "$work/bin/ferramentas" create-shop -slug $s -name "Loja $s" -email $s@exemplo.test >/dev/null
  "$work/bin/ferramentas" load-catalog -slug $s -file "$root/docs/product/catalogo-ficticio.json" >/dev/null
done
# emulated phones and keyboard: a shop of its own
"$work/bin/ferramentas" create-shop -slug aparelhos -name "Loja Aparelhos" -email aparelhos@exemplo.test >/dev/null
"$work/bin/ferramentas" load-catalog -slug aparelhos -file "$root/docs/product/catalogo-ficticio.json" >/dev/null
"$work/bin/ferramentas" create-shop -slug vazia -name "Loja vazia" -email vazia@exemplo.test >/dev/null
"$work/bin/ferramentas" create-shop -slug confianca -name "Confeitaria Confiança" -email confianca@exemplo.test >/dev/null
"$work/bin/ferramentas" load-catalog -slug confianca -file "$root/docs/product/catalogo-ficticio.json" >/dev/null
"$work/bin/ferramentas" create-shop -slug mosaico -name "Mosaico" -email mosaico@exemplo.test >/dev/null
"$work/bin/ferramentas" load-catalog -slug mosaico -file "$root/docs/product/catalogo-ficticio.json" >/dev/null
# assistants: the spec connects one to this shop, in programs of its own
"$work/bin/ferramentas" create-shop -slug assistente -name "Ateliê do Assistente" -email assistente@exemplo.test >/dev/null
"$work/bin/ferramentas" load-catalog -slug assistente -file "$root/docs/product/catalogo-ficticio.json" >/dev/null
# the search between shops: the spec reviews the menu and opts in itself
for s in vitrine1 vitrine2; do
  "$work/bin/ferramentas" create-shop -slug $s -name "Loja $s" -email $s@exemplo.test >/dev/null
  "$work/bin/ferramentas" load-catalog -slug $s -file "$root/docs/product/catalogo-ficticio.json" >/dev/null
done
"$work/bin/ferramentas" create-shop -slug busca -name "Confeitaria da Busca" -email busca@exemplo.test >/dev/null
"$work/bin/ferramentas" load-catalog -slug busca -file "$root/docs/product/catalogo-ficticio.json" >/dev/null
MC_ADMIN_PASSWORD=senha-de-teste-e2e "$work/bin/ferramentas" create-admin -email chefe@exemplo.test >/dev/null
# As in service: the worker, one program for each area and the proxy in front.
node e2e/specs/cnpj-stub.mjs &
pids=$!
trap 'kill $pids; wait || true; sql -c "DROP DATABASE mc_e2e WITH (FORCE)"' EXIT
for p in worker usuario loja painel admin proxy; do
  "$work/bin/$p" > "$work/$p.log" 2>&1 &
  pids="$pids $!"
done
timeout 30 sh -c 'until curl -sf http://127.0.0.1:8099/readyz && [ -S "$MC_WORKER_SOCKET" ]; do sleep 0.2; done'

cd e2e
node specs/seed.mjs > "$work/link.txt"
node specs/seed-padaria.mjs > "$work/link-padaria.txt"
node specs/seed-modelos.mjs > "$work/link-modelos.txt"
# The robot has no WhatsApp: it stands in for the shop's bot, which sends a link to
# the number that wrote and so makes it a verified one, with the person's account.
node specs/seed-conta.mjs > "$work/links-conta.json"
node specs/seed-mosaico.mjs > /dev/null
sql -d mc_e2e -c "
  WITH made AS (INSERT INTO customer_account (phone, name) VALUES ('+5581900009999', 'Dona Rita') RETURNING id)
  UPDATE customer_link SET phone_verified = true, account_id = (SELECT id FROM made) WHERE phone = '+5581900009999'" \
  -c "INSERT INTO account_shop (account_id, tenant_id, link_id) SELECT account_id, tenant_id, id FROM customer_link WHERE phone = '+5581900009999'"
npx playwright test "$@"
