#!/bin/sh
# Rehearsal of migration, rollback and restore (docs/prontidao/rollback-e-restauracao.md).
#
#   sh infra/ensaio/reversao.sh [work folder]
#
# It needs the development database (make up), Go and Node 20. Everything happens in databases it creates,
# named ensaio_<pid>_*, which it drops at the end: no other database is read or written. The previous
# programs are built from the history, in git worktrees inside the work folder, removed at the end.
set -eu
repo=$(cd "$(dirname "$0")/../.." && pwd)
work=${1:-$(mktemp -d)}
mkdir -p "$work"
set -a; . "$repo/.env"; set +a
if [ "$(node -p 'process.versions.node.split(".")[0]' 2>/dev/null || echo 0)" -lt 18 ]; then
  PATH=$(ls -d "$HOME"/.nvm/versions/node/v22.*/bin "$HOME"/.nvm/versions/node/v20.*/bin 2>/dev/null | sort -V | tail -1):$PATH
fi
OLD_REFS="556083a 0aea167" # 055, before the ecosystem (#89), and main with it (063)

dc() { docker compose --env-file "$repo/.env" -f "$repo/infra/compose.yml" exec -T db "$@"; }
psql_() { dc psql -U postgres -v ON_ERROR_STOP=1 -Atq "$@"; }
dbs="" pids="" trees=""
cleanup() {
  stop
  for d in $dbs; do psql_ -c "DROP DATABASE IF EXISTS $d WITH (FORCE)" || true; done
  for t in $trees; do git -C "$repo" worktree remove --force "$t" || true; done
}
trap cleanup EXIT
now() { date +%s.%N; }
since() { echo "$(now) - $1" | bc | awk '{printf "%.2f s", $1}'; }

mkdb() {
  psql_ -c "CREATE DATABASE $1 OWNER mc_owner"
  dbs="$dbs $1"
  psql_ -d "$1" -c "CREATE SCHEMA wa AUTHORIZATION mc_chat"
}
url() { echo "$1" | sed "s#/[^/?]*?#/$2?#"; }

# start <bin folder> <database>: the worker, one program for each area and the proxy.
start() {
  sock=$(mktemp -d "$work/s.XXXX")
  export ENSAIO_BASE=http://127.0.0.1:8190 ENSAIO_DB=$2
  for p in worker usuario loja painel admin proxy; do
    env MC_DATABASE_URL="$(url "$BASE_APP" "$2")" MC_MIGRATE_DATABASE_URL="$(url "$BASE_OWNER" "$2")" \
      MC_CHAT_DATABASE_URL="$(url "$BASE_CHAT" "$2")" MC_RUN_DIR="$sock" MC_WORKER_SOCKET="$sock/worker.sock" \
      "$1/$p" >"$work/$2-$p.log" 2>&1 &
    pids="$pids $!"
  done
  for _ in $(seq 150); do
    curl -sf http://127.0.0.1:8190/readyz >/dev/null && [ -S "$sock/worker.sock" ] && return 0
    sleep 0.2
  done
  echo "os programas não ficaram prontos; veja $work/$2-*.log"; return 1
}
stop() {
  [ -z "$pids" ] || { kill $pids 2>/dev/null || true; wait $pids 2>/dev/null || true; }
  pids=""
}
tool() { bin=$1 db=$2; shift 2; env MC_DATABASE_URL="$(url "$BASE_APP" "$db")" MC_MIGRATE_DATABASE_URL="$(url "$BASE_OWNER" "$db")" "$bin/ferramentas" "$@"; }
counts() {
  psql_ -d "$1" -c "SELECT format('SELECT %L, count(*) FROM %I.%I;', table_schema || '.' || table_name, table_schema, table_name)
    FROM information_schema.tables WHERE table_schema IN ('public', 'wa') AND table_type = 'BASE TABLE' ORDER BY 1" | psql_ -d "$1"
}
# The public schema only: the tables of "wa" are made by the worker's library when it starts. A restored CHECK is
# written back with fewer parentheses, so they are left out of the comparison.
schema() { dc pg_dump -U postgres --schema-only -n "${2:-public}" "$1" | grep -v -e '^--' -e '^$' -e '^\\restrict' -e '^\\unrestrict' | tr -d '()'; }
invariants() {
  found=$(psql_ -d "$1" <"$repo/infra/ensaio/invariantes.sql")
  broken=$(echo "$found" | grep -v '|0$' || true)
  if [ -n "$broken" ]; then echo "INVARIANTES QUEBRADOS em $1:"; echo "$broken"; else echo "invariantes: $(echo "$found" | wc -l) verificados, nenhum quebrado"; fi
}

BASE_APP=$MC_DATABASE_URL BASE_OWNER=$MC_MIGRATE_DATABASE_URL BASE_CHAT=$MC_CHAT_DATABASE_URL
export MC_ADDR=127.0.0.1:8190 MC_PUBLIC_URL=http://127.0.0.1:8190 MC_SHOP_PASSWORD=senha-de-teste-e2e
export MC_PASSWORD_PEPPER=segredo-so-dos-testes-0123456789abcdef MC_MAIL_DIR="$work/mail" MC_SMS_DIR="$work/sms"
export MC_UPLOAD_DIR="$work/uploads" MC_LOGIN_IP_LIMIT=300 MC_SIGNUP_IP_LIMIT=300 MC_LINK_IP_LIMIT=300
export MC_FEATURE_GIFTS= MC_FEATURE_HEALTH= MC_FEATURE_GUIDE=

echo "== programas"
(cd "$repo/backend" && go build -o "$work/bin-atual/" ./cmd/...)
echo "atual: $(git -C "$repo" rev-parse --short HEAD)"
for ref in $OLD_REFS; do
  git -C "$repo" worktree add -q --detach "$work/src-$ref" "$ref"
  trees="$trees $work/src-$ref"
  (cd "$work/src-$ref/backend" && go build -o "$work/bin-$ref/" ./cmd/...)
done

# What an installation made today looks like: an upgraded one has to end up the same.
fresh=ensaio_$$_novo
mkdb "$fresh"; tool "$work/bin-atual" "$fresh" migrate >/dev/null
schema "$fresh" >"$work/esquema-novo.sql"

for ref in $OLD_REFS; do
  db=ensaio_$$_$ref state="$work/estado-$ref.json"
  rm -rf "$work/mail" "$state"
  echo; echo "================ partindo de $ref"
  mkdb "$db"
  t=$(now); tool "$work/bin-$ref" "$db" migrate >/dev/null; echo "banco vazio no programa anterior: $(since "$t")"
  for s in ensaio1 ensaio2; do
    tool "$work/bin-$ref" "$db" create-shop -slug $s -name "Loja $s" -email $s@exemplo.test >/dev/null
    tool "$work/bin-$ref" "$db" load-catalog -slug $s -file "$repo/docs/product/catalogo-ficticio.json" >/dev/null
  done
  start "$work/bin-$ref" "$db"; node "$repo/infra/ensaio/popular.mjs" antes "$state"; stop
  level=$(psql_ -d "$db" -c "SELECT max(name) FROM schema_migration")
  echo "nível antes: $level"
  counts "$db" >"$work/antes-$ref.txt"

  echo "-- falha no meio: um objeto no caminho"
  case $ref in 556083a) obstacle=guide_gap failing=059 ;; *) obstacle=account_tombstone failing=064 ;; esac
  psql_ -d "$db" -c "CREATE TABLE $obstacle (x int)"
  if tool "$work/bin-atual" "$db" migrate >"$work/falha-$ref.log" 2>&1; then echo "ERRO: deveria ter falhado"; exit 1; fi
  sed 's/^/   /' "$work/falha-$ref.log" | tail -2
  echo "   parou em: $(psql_ -d "$db" -c "SELECT max(name) FROM schema_migration") (a $failing voltou inteira: rate_limit existe? $(psql_ -d "$db" -c "SELECT to_regclass('rate_limit') IS NOT NULL"), guide_source existe? $(psql_ -d "$db" -c "SELECT to_regclass('guide_source') IS NOT NULL"))"
  psql_ -d "$db" -c "DROP TABLE $obstacle"

  echo "-- falha no meio: o programa de migração morre esperando uma trava"
  psql_ -d "$db" -c "BEGIN; LOCK TABLE customer_account IN ACCESS EXCLUSIVE MODE; SELECT pg_sleep(8); COMMIT" >/dev/null &
  lock=$!
  sleep 1
  env MC_MIGRATE_DATABASE_URL="$(url "$BASE_OWNER" "$db")" MC_PASSWORD_PEPPER="$MC_PASSWORD_PEPPER" "$work/bin-atual/ferramentas" migrate >/dev/null 2>&1 &
  migrator=$!
  sleep 3
  echo "   esperando trava: $(psql_ -c "SELECT count(*) FROM pg_stat_activity WHERE datname = '$db' AND usename = 'mc_owner' AND wait_event_type = 'Lock'") sessão"
  kill -9 $migrator; wait $migrator 2>/dev/null || true
  wait $lock
  sleep 1
  echo "   nível depois da morte: $(psql_ -d "$db" -c "SELECT max(name) FROM schema_migration"); sessões de migração que sobraram: $(psql_ -c "SELECT count(*) FROM pg_stat_activity WHERE datname = '$db' AND usename = 'mc_owner'")"

  echo "-- migração até a atual, e repetição"
  t=$(now); tool "$work/bin-atual" "$db" migrate >/dev/null; echo "migrou para $(psql_ -d "$db" -c "SELECT max(name) FROM schema_migration") em $(since "$t")"
  schema "$db" >"$work/esquema-1.sql"; counts "$db" >"$work/depois-$ref.txt"; applied=$(psql_ -d "$db" -c "SELECT count(*), max(applied_at) FROM schema_migration")
  t=$(now); tool "$work/bin-atual" "$db" migrate >/dev/null; echo "repetição: $(since "$t")"
  schema "$db" >"$work/esquema-2.sql"; counts "$db" >"$work/repetido-$ref.txt"
  cmp -s "$work/esquema-1.sql" "$work/esquema-2.sql" && cmp -s "$work/depois-$ref.txt" "$work/repetido-$ref.txt" &&
    [ "$applied" = "$(psql_ -d "$db" -c "SELECT count(*), max(applied_at) FROM schema_migration")" ] &&
    echo "repetir não mudou esquema, contagens nem o registro de migrações" || echo "ERRO: a repetição mudou o banco"
  cmp -s "$work/esquema-novo.sql" "$work/esquema-1.sql" && echo "esquema idêntico ao de uma instalação nova" ||
    { echo "difere de uma instalação nova:"; diff "$work/esquema-novo.sql" "$work/esquema-1.sql" | head -30; }
  echo "linhas que mudaram na migração (antes → depois, só tabelas que já existiam):"
  join -t'|' "$work/antes-$ref.txt" "$work/depois-$ref.txt" | awk -F'|' '$2 != $3 {print "   " $1 ": " $2 " → " $3; n++} END {if (!n) print "   nenhuma"}'
  invariants "$db"

  echo "-- programa atual sobre o banco atualizado"
  start "$work/bin-atual" "$db"; node "$repo/infra/ensaio/popular.mjs" depois "$state"; stop

  echo "-- cópia e restauração"
  t=$(now); dc pg_dump -U postgres -Fc "$db" >"$work/$ref.dump"; echo "pg_dump: $(since "$t"), $(du -k "$work/$ref.dump" | cut -f1) KiB"
  dc pg_restore --list <"$work/$ref.dump" >/dev/null
  for copy in restaurado volta; do
    c=ensaio_$$_${ref}_$copy
    psql_ -c "CREATE DATABASE $c OWNER mc_owner"; dbs="$dbs $c"
    t=$(now); dc pg_restore -U postgres -d "$c" --exit-on-error --single-transaction <"$work/$ref.dump"; echo "pg_restore em $copy: $(since "$t")"
  done
  r=ensaio_$$_${ref}_restaurado
  counts "$db" >"$work/origem.txt"; counts "$r" >"$work/restaurado.txt"
  cmp -s "$work/origem.txt" "$work/restaurado.txt" && echo "contagens iguais em $(wc -l <"$work/origem.txt") tabelas" || { echo "ERRO: contagens diferem"; diff "$work/origem.txt" "$work/restaurado.txt"; }
  { schema "$db"; schema "$db" wa; } >"$work/esquema-1.sql"; { schema "$r"; schema "$r" wa; } >"$work/esquema-2.sql"
  cmp -s "$work/esquema-1.sql" "$work/esquema-2.sql" && echo "esquema igual (tabelas, políticas e permissões)" || { echo "esquema difere:"; diff "$work/esquema-1.sql" "$work/esquema-2.sql" | head -20; }
  sum="SELECT md5(coalesce(string_agg(protocol || status || total_cents || snapshot::text, ',' ORDER BY id), '')) FROM customer_order"
  [ "$(psql_ -d "$db" -c "$sum")" = "$(psql_ -d "$r" -c "$sum")" ] && echo "pedidos e retratos de preço idênticos" || echo "ERRO: pedidos diferem"
  invariants "$r"
  echo "-- programa atual sobre a cópia restaurada"
  psql_ -d "$r" -c "DELETE FROM platform_switch; DELETE FROM rate_limit"
  start "$work/bin-atual" "$r"; node "$repo/infra/ensaio/sondar.mjs" "$state"; stop
  echo "-- a mesma cópia sem o segredo de senhas certo"
  MC_PASSWORD_PEPPER=outro-segredo-0123456789abcdef-xyz
  export MC_PASSWORD_PEPPER
  start "$work/bin-atual" "$r"
  echo "   entrada da dona: HTTP $(curl -s -o /dev/null -w '%{http_code}' -H 'Content-Type: application/json' -d "{\"email\":\"ensaio1@exemplo.test\",\"password\":\"$MC_SHOP_PASSWORD\"}" $ENSAIO_BASE/api/v1/shop/auth/login)"
  stop
  export MC_PASSWORD_PEPPER=segredo-so-dos-testes-0123456789abcdef

  echo "-- VOLTA: programa $ref sobre o banco atualizado"
  v=ensaio_$$_${ref}_volta
  psql_ -d "$v" -c "DELETE FROM rate_limit"
  if tool "$work/bin-$ref" "$v" migrate >"$work/volta-migrate-$ref.log" 2>&1; then echo "migrate do programa anterior: terminou bem (ignora o que não conhece)"
  else echo "migrate do programa anterior FALHOU:"; tail -3 "$work/volta-migrate-$ref.log"; fi
  echo "a chave de contenção 'space' está DESLIGADA nesta cópia:"
  start "$work/bin-$ref" "$v"; node "$repo/infra/ensaio/sondar.mjs" "$state"; stop

  echo "-- VOLTA: loja excluída pelo programa $ref"
  q="SELECT (SELECT count(*) FROM guide_profile g JOIN tenant t ON t.id = g.tenant_id WHERE t.slug = 'ensaio2'), (SELECT erased_at IS NOT NULL FROM tenant WHERE slug = 'ensaio2'), (SELECT count(*) FROM customer_order o JOIN tenant t ON t.id = o.tenant_id WHERE t.slug = 'ensaio2')"
  psql_ -d "$v" -c "UPDATE tenant SET deletion_requested_at = now() - interval '1 day', deletion_mode = 'FORCE', deletion_due_at = now() - interval '1 hour', deletion_by_platform = true WHERE slug = 'ensaio2'"
  start "$work/bin-$ref" "$v"; sleep 5; stop
  echo "perfil do guia da loja | loja apagada | pedidos restantes: $(psql_ -d "$v" -c "$q")"
  grep -i -h -E '"level":"ERROR"|level=ERROR' "$work/$v"-*.log | head -5 || true
  grep -c -i -h -E '"level":"ERROR"|level=ERROR' "$work/$v"-*.log | paste -sd+ | bc | sed 's/^/linhas de erro nos logs do programa anterior: /'
done
