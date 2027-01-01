#!/bin/sh
# Publishes this working copy on an instance, in Docker: build the images, back
# up the database, migrate and recreate only the programs that changed.
#
#   sh infra/publicar.sh <folder>
#
# See compose.sh for what the folder has. The previous images stay tagged
# "anterior". Only one copy of the database is kept in backup/, the one made by
# this publication; the ones before are removed when it ends well. After a
# publication that did not end well, the copy made before it is kept too, until
# the next one that does.
set -eu
[ $# -eq 1 ] || { sed -n '2,9p' "$0"; exit 2; }
repo=$(cd "$(dirname "$0")/.." && pwd)
D=$(cd "$1" && pwd)
compose() { sh "$repo/infra/compose.sh" "$D" "$@"; }
# A setting of the instance, or of the repository's .env, or the default.
setting() {
  v=$(sed -n "s/^$1=//p" "$D/instance.env" | tail -1)
  echo "${v:-$2}"
}

# Folders made here belong to whoever publishes, which is who the containers run as.
mkdir -p "$D/run" "$D/uploads" "$D/backup"
chmod 700 "$D/run"

sh "$repo/infra/trocar-volume.sh" conferir

# "anterior" is the image that stops being the current one. Publishing again with nothing new leaves it alone.
images=$(compose config --images | grep -v postgres)
before=$(mktemp)
trap 'rm -f "$before"' EXIT
for image in $images; do
  echo "$image $(docker image inspect -f '{{.Id}}' "$image" 2>/dev/null || true)" >>"$before"
done
compose build
while read -r image id; do
  if [ -n "$id" ] && [ "$id" != "$(docker image inspect -f '{{.Id}}' "$image")" ]; then
    docker image tag "$id" "$image:anterior"
  fi
done <"$before"
compose up -d --wait db

database=$(setting MC_DB criedoseujeito)
# The database of the instance, with the roles and the schema of WhatsApp.
compose exec -T -e MC_DB="$database" db sh /docker-entrypoint-initdb.d/init.sh
dump="$D/backup/$database-$(date +%Y%m%d-%H%M%S).dump"
(umask 077; compose exec -T db pg_dump -U postgres -Fc "$database" > "$dump")
[ -s "$dump" ] || { echo "backup vazio: nada foi trocado" >&2; exit 1; }
compose exec -T db pg_restore --list < "$dump" >/dev/null || { echo "backup ilegível: nada foi trocado" >&2; exit 1; }
echo "backup: $dump"

# From here on the database may change. Until a publication ends well, the copy from before the first attempt is the
# one known to be good: its name is noted, and the next attempts do not remove it.
unfinished="$D/backup/.incompleta-$database"
[ -f "$unfinished" ] || echo "$dump" >"$unfinished"
good=$(cat "$unfinished")

compose up -d
address=127.0.0.1:$(setting MC_PORT 8090)
for _ in $(seq 150); do
  if curl -sf "http://$address/readyz"; then
    # Only now, with the new copy read back and the publication ready: the earlier copies of this database go.
    # The pattern is the exact name given above, so that nothing else in the folder is touched.
    d='[0-9]'
    for old in "$D/backup/$database"-$d$d$d$d$d$d$d$d-$d$d$d$d$d$d.dump; do
      [ "$old" = "$dump" ] || [ "$old" = "$good" ] || rm -f -- "$old"
    done
    rm -f -- "$unfinished"
    echo "pronto em http://$address"; exit 0
  fi
  sleep 0.2
done
echo "não ficou pronto; veja: sh infra/compose.sh $D logs" >&2
exit 1
