#!/bin/sh
# docker compose for an instance of the system.
#
#   sh infra/compose.sh <folder> ps | logs -f painel | restart loja | stop | ...
#   sh infra/compose.sh <folder> run --rm migrate create-admin -email a@b.c
#
# <folder> has instance.env, and receives uploads/, backup/ and run/. The
# passwords and the key of the links come from the .env of this repository.
# instance.env:
#   MC_PUBLIC_URL=https://...   address that goes inside the customers' links
#   MC_SIGNUP_CONFIRM_EMAIL=on   a shop is only opened after the code sent by e-mail (off by default)
#   MC_SMTP_URL=smtp://user:password@host:587   to send the activation codes (smtps:// for 465)
#   MC_MAIL_FROM=Nome <endereco@dominio>        who they come from
#   MC_PORT=8090                port on this machine (optional)
#   MC_DB=criedoseujeito        database, created if missing (optional)
#   MC_CLIENT_IP_HEADER=...     behind a tunnel or web server, the header with the visitor's address
#                               (Cloudflare: CF-Connecting-IP). Without it, the limits see one visitor.
set -eu
[ $# -ge 2 ] || { sed -n '2,18p' "$0"; exit 2; }
repo=$(cd "$(dirname "$0")/.." && pwd)
D=$(cd "$1" && pwd)
shift
[ -f "$D/instance.env" ] || { echo "falta $D/instance.env" >&2; exit 1; }
MC_DATA=$D MC_UID=$(id -u) MC_GID=$(id -g)
export MC_DATA MC_UID MC_GID
exec docker compose --env-file "$repo/.env" --env-file "$D/instance.env" \
  -f "$repo/infra/compose.yml" -f "$repo/infra/compose.app.yml" "$@"
