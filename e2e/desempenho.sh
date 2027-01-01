#!/bin/sh
# Laboratory measurements of the shop page with 100 products, the builder and "Meu Espaço" (E-V2-16), on a server
# and a database of their own. Not part of the suite: run it on an idle machine.
#
#   sh e2e/desempenho.sh [source tree] [label]
#
# The source tree is what is built and served (default: this copy; a git worktree of an older version to compare).
# The result goes to e2e/.server/desempenho-<label>.json. Needs make up and Google Chrome; uses port 8099.
set -eu
cd "$(dirname "$0")/.."
root=$PWD
tree=${1:-$root}
label=${2:-atual}
work=$root/e2e/.server
mkdir -p "$work"
set -a; . ./.env; set +a
if [ "$(node -p 'process.versions.node.split(".")[0]' 2>/dev/null || echo 0)" -lt 18 ]; then
  PATH=$(ls -d "$HOME"/.nvm/versions/node/v22.*/bin "$HOME"/.nvm/versions/node/v20.*/bin 2>/dev/null | sort -V | tail -1):$PATH
fi
sql() { docker compose --env-file "$root/.env" -f "$root/infra/compose.yml" exec -T db psql -U postgres -v ON_ERROR_STOP=1 -q "$@"; }
db() { echo "$1" | sed 's#/[^/?]*?#/mc_medida?#'; }
sql -c "DROP DATABASE IF EXISTS mc_medida WITH (FORCE)" -c "CREATE DATABASE mc_medida OWNER mc_owner"
sql -d mc_medida -c "CREATE SCHEMA wa AUTHORIZATION mc_chat"
MC_DATABASE_URL=$(db "$MC_DATABASE_URL") MC_MIGRATE_DATABASE_URL=$(db "$MC_MIGRATE_DATABASE_URL")
MC_CHAT_DATABASE_URL=$(db "$MC_CHAT_DATABASE_URL")
export MC_DATABASE_URL MC_MIGRATE_DATABASE_URL MC_CHAT_DATABASE_URL
run=$(mktemp -d "$work/medida.XXXX")
export MC_MAIL_DIR=$run/mail MC_SMS_DIR=$run/sms MC_UPLOAD_DIR=$run/uploads MC_RUN_DIR=$run/run MC_WORKER_SOCKET=$run/run/worker.sock
export MC_LOGIN_IP_LIMIT=10000 MC_SIGNUP_IP_LIMIT=300 MC_LINK_IP_LIMIT=10000 MC_ADDR=127.0.0.1:8099 MC_PUBLIC_URL=http://127.0.0.1:8099
export MC_SHOP_PASSWORD=senha-de-teste-e2e MC_PASSWORD_PEPPER=segredo-so-dos-testes-0123456789abcdef
export MC_FEATURE_GIFTS= MC_FEATURE_HEALTH= MC_FEATURE_GUIDE=
(cd "$tree/backend" && go build -o "$run/bin/" ./cmd/...)
"$run/bin/ferramentas" migrate
for s in lotada medida1 medida2; do
  "$run/bin/ferramentas" create-shop -slug $s -name "Loja $s" -email $s@exemplo.test >/dev/null
  "$run/bin/ferramentas" load-catalog -slug $s -file "$root/docs/product/catalogo-ficticio.json" >/dev/null
done
pids=""
trap 'kill $pids 2>/dev/null; wait || true; sql -c "DROP DATABASE mc_medida WITH (FORCE)"; rm -rf "$run"' EXIT
for p in worker usuario loja painel admin proxy; do
  "$run/bin/$p" > "$work/medida-$p.log" 2>&1 &
  pids="$pids $!"
done
timeout 30 sh -c 'until curl -sf http://127.0.0.1:8099/readyz && [ -S "$MC_WORKER_SOCKET" ]; do sleep 0.2; done'
cd e2e
COMMIT=$(git -C "$tree" rev-parse --short HEAD) LABEL=$label node medir/desempenho.mjs > "$work/desempenho-$label.json"
echo "resultado: $work/desempenho-$label.json"
