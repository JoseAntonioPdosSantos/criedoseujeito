#!/bin/sh
# Once, on a machine that ran the system while the Docker project was called
# "meucake": stops those containers and copies the database to the volume of the
# project's name. The old volume is kept, to go back to if needed.
#
#   sh infra/trocar-volume.sh            stop, and copy
#   sh infra/trocar-volume.sh conferir   fail if the copy is still to be done
set -eu
old=${MC_OLD_PROJECT:-meucake}
new=${COMPOSE_PROJECT_NAME:-criedoseujeito}
exists() { docker volume inspect "$1" >/dev/null 2>&1; }

# Nothing to do on a new machine, or once copied.
if ! exists "${old}_db" || exists "${new}_db"; then
  [ "${1:-}" = conferir ] || echo "nada a copiar"
  exit 0
fi
if [ "${1:-}" = conferir ]; then
  echo "o banco ainda está no volume ${old}_db: rode sh infra/trocar-volume.sh antes (senão o sistema sobe vazio)" >&2
  exit 1
fi

docker compose -p "$old" down # containers only: never the volumes
# A copy that did not finish is removed, so that it is never taken for the database.
done_=
trap '[ -n "$done_" ] || docker volume rm "${new}_db" >/dev/null 2>&1 || true' EXIT
trap 'exit 1' INT TERM
docker volume create --label "com.docker.compose.project=$new" --label com.docker.compose.volume=db "${new}_db" >/dev/null
docker run --rm -v "${old}_db:/from:ro" -v "${new}_db:/to" postgres:17.6-alpine cp -a /from/. /to/
done_=1
echo "banco copiado para ${new}_db. Suba com make up (ou infra/publicar.sh)."
echo "Depois de conferir os dados, o volume antigo sai com: docker volume rm ${old}_db"
