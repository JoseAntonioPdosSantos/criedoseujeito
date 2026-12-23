#!/bin/sh
# Publishes this working copy on an instance: build, back up the database,
# migrate and restart only the programs that changed.
#
#   sh infra/publicar.sh <folder>
#
# The folder has env.sh (see servicos.sh). The database is the one of
# MC_MIGRATE_DATABASE_URL, in the compose PostgreSQL of this repository. The
# previous programs stay in bin.anterior/.
set -eu
[ $# -eq 1 ] || { sed -n '2,10p' "$0"; exit 2; }
repo=$(cd "$(dirname "$0")/.." && pwd)
D=$(cd "$1" && pwd)
programs="worker usuario loja painel admin proxy"

rm -rf "$D/bin.novo"
mkdir -p "$D/bin.novo" "$D/bin" "$D/bin.anterior" "$D/backup"
# Without the commit stamped in, a program whose code did not change is the same
# file, and is left running: the worker keeps its WhatsApp sessions.
(cd "$repo/backend" && go build -trimpath -buildvcs=false -o "$D/bin.novo/" ./cmd/...)

database=$(. "$D/env.sh" >/dev/null; echo "$MC_MIGRATE_DATABASE_URL" | sed 's#.*/\([^/?]*\).*#\1#')
dump="$D/backup/$database-$(date +%Y%m%d-%H%M%S).dump"
(umask 077; docker compose --env-file "$repo/.env" -f "$repo/infra/compose.yml" exec -T db \
  pg_dump -U postgres -Fc "$database" > "$dump")
[ -s "$dump" ] || { echo "backup vazio: nada foi trocado" >&2; exit 1; }
echo "backup: $dump"

changed=
for p in $programs; do
  cmp -s "$D/bin.novo/$p" "$D/bin/$p" || changed="$changed $p"
done
[ -z "$changed" ] || sh "$repo/infra/servicos.sh" "$D" stop $changed
for p in $changed; do
  [ ! -f "$D/bin/$p" ] || mv "$D/bin/$p" "$D/bin.anterior/$p"
  mv "$D/bin.novo/$p" "$D/bin/$p"
done
mv "$D/bin.novo/ferramentas" "$D/bin/ferramentas"
rm -rf "$D/bin.novo"
(. "$D/env.sh"; "$D/bin/ferramentas" migrate)
# Starts what was stopped, and anything that had fallen.
sh "$repo/infra/servicos.sh" "$D" start

address=$(. "$D/env.sh" >/dev/null; echo "${MC_ADDR:-127.0.0.1:8090}")
for _ in $(seq 50); do
  if curl -sf "http://$address/readyz"; then echo "pronto em http://$address"; exit 0; fi
  sleep 0.2
done
echo "não ficou pronto; veja $D/log/" >&2
exit 1
