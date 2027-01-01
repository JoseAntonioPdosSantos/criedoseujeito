#!/bin/sh
# How long the copy and the restore take with many orders (docs/prontidao/rollback-e-restauracao.md).
#
#   sh infra/ensaio/escala.sh [orders]
#
# It needs the development database (make up) and Go. It creates two databases, ensaio_<pid>_escala and
# _volta, and drops them at the end; no other database is read or written. It needs about 2 GB of free disk.
set -eu
repo=$(cd "$(dirname "$0")/../.." && pwd)
orders=${1:-200000}
work=$(mktemp -d)
set -a; . "$repo/.env"; set +a
dc() { docker compose --env-file "$repo/.env" -f "$repo/infra/compose.yml" exec -T db "$@"; }
psql_() { dc psql -U postgres -v ON_ERROR_STOP=1 -Atq "$@"; }
url() { echo "$1" | sed "s#/[^/?]*?#/$2?#"; }
db=ensaio_$$_escala back=ensaio_$$_escala_volta
trap 'psql_ -c "DROP DATABASE IF EXISTS $db WITH (FORCE)" -c "DROP DATABASE IF EXISTS $back WITH (FORCE)" || true
  dc rm -f "/tmp/$db.dump" || true; rm -rf "$work"' EXIT
now() { date +%s.%N; }
since() { echo "$(now) - $1" | bc | awk '{printf "%.1f s", $1}'; }

for d in $db $back; do psql_ -c "CREATE DATABASE $d OWNER mc_owner"; psql_ -d "$d" -c "CREATE SCHEMA wa AUTHORIZATION mc_chat"; done
(cd "$repo/backend" && go build -o "$work/ferramentas" ./cmd/ferramentas)
export MC_DATABASE_URL="$(url "$MC_DATABASE_URL" "$db")" MC_MIGRATE_DATABASE_URL="$(url "$MC_MIGRATE_DATABASE_URL" "$db")"
export MC_SHOP_PASSWORD=senha-de-teste-e2e MC_PASSWORD_PEPPER=segredo-so-dos-testes-0123456789abcdef
"$work/ferramentas" migrate >/dev/null
"$work/ferramentas" create-shop -slug escala -name "Loja de Escala" -email escala@exemplo.test >/dev/null

# One customer for each 40 orders.
psql_ -d "$db" <<SQL
INSERT INTO customer_link (tenant_id, phone, name, token_enc, expires_at)
  SELECT t.id, '+55819' || lpad(n::text, 8, '0'), 'Cliente ' || n, decode(md5(n::text), 'hex'), now() + interval '30 days'
  FROM tenant t, generate_series(1, $orders / 40) n;
INSERT INTO customer_order (tenant_id, link_id, protocol, status, day, time_window, points, total_cents, floor_cents, ceiling_cents, partial, snapshot, hold_expires_at, idempotency_key, request_hash, created_at)
  SELECT l.tenant_id, l.id, 'E' || substr(md5(l.id::text || n), 1, 11), 'CONFIRMADO', current_date + 3, '09:00-12:00', 1, 3000, 3000, 3000, false,
    jsonb_build_object('items', '[]'::jsonb, 'zone', '', 'extras', jsonb_build_array(jsonb_build_object('title', 'Item de escala ' || repeat(md5(n::text), 20), 'details', '[]'::jsonb, 'total', 3000))),
    now() + interval '1 day', 'escala-chave-' || md5(l.id::text || n), '\x00', now() - n * interval '1 hour'
  FROM customer_link l, generate_series(1, 40) n;
INSERT INTO order_pii (tenant_id, order_id, contact_name, phone, address, notes) SELECT tenant_id, id, 'Cliente', '+5581900000000', '', '' FROM customer_order;
VACUUM ANALYZE;
SQL

sum="SELECT count(*), sum(total_cents), md5(string_agg(md5(snapshot::text), '' ORDER BY id)) FROM customer_order"
before=$(psql_ -d "$db" -c "$sum")
echo "banco: $(psql_ -c "SELECT pg_size_pretty(pg_database_size('$db'))"), pedidos: ${before%%|*}"
for round in 1 2 3; do
  start=$(now); dc pg_dump -U postgres -Fc -f "/tmp/$db.dump" "$db"; echo "rodada $round: pg_dump $(since "$start"), $(dc du -h "/tmp/$db.dump" | cut -f1)"
  psql_ -c "DROP DATABASE $back WITH (FORCE)" -c "CREATE DATABASE $back OWNER mc_owner"
  start=$(now); dc pg_restore -U postgres -d "$back" --exit-on-error --single-transaction "/tmp/$db.dump"; echo "rodada $round: pg_restore $(since "$start")"
  [ "$(psql_ -d "$back" -c "$sum")" = "$before" ] && echo "rodada $round: pedidos e retratos iguais" || { echo "DIFERENÇA na cópia restaurada"; exit 1; }
done
start=$(now); found=$(psql_ -d "$back" <"$repo/infra/ensaio/invariantes.sql"); echo "invariantes em $(since "$start"): $(echo "$found" | grep -cv '|0$' || true) quebrados"
