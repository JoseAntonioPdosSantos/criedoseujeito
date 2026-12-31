#!/bin/sh
# docker compose for an instance of the system.
#
#   sh infra/compose.sh <folder> ps | logs -f painel | restart loja | stop | ...
#   sh infra/compose.sh <folder> run --rm migrate create-admin -email a@b.c
#
# <folder> has instance.env, and receives uploads/, backup/ and run/. The
# passwords, the key of the links and the secret of the passwords come from the .env of this repository.
# instance.env:
#   MC_PUBLIC_URL=https://...   address that goes inside the customers' links
#   MC_SHOP_DOMAIN=...          optional: commercial domain shown at signup (default: the host above)
#   MC_SIGNUP_CONFIRM_EMAIL=on   a shop is only opened after the code sent by e-mail (off by default)
#   MC_SMTP_URL=smtp://user:password@host:587   to send the activation codes (smtps:// for 465)
#   MC_MAIL_FROM=Nome <endereco@dominio>        who they come from
#   MC_CNPJ_PROVIDER=brasilapi  company lookup (or serpro, with MC_SERPRO_KEY/SECRET and MC_CNPJ_URL); empty: none
#   MC_WABA_PHONE_ID, MC_WABA_TOKEN, MC_WABA_TEMPLATE   codes by official WhatsApp
#   MC_TURNSTILE_SITE_KEY, MC_TURNSTILE_SECRET          anti-bot on public forms
#   MC_PUBLICATION_GATE=off     turns off the requirements to publish a shop (on by default)
#   MC_TRUST_MODE=review        opens cases from the scores (default: only records them)
#                               See docs/trust-safety/provider-setup.md.
#   MC_PORT=8090                port on this machine (optional)
#   MC_DB=criedoseujeito        database, created if missing (optional)
#   MC_CLIENT_IP_HEADER=...     behind a tunnel or web server, the header with the visitor's address
#                               (Cloudflare: CF-Connecting-IP). Without it, the limits see one visitor.
set -eu
[ $# -ge 2 ] || { sed -n '2,24p' "$0"; exit 2; }
repo=$(cd "$(dirname "$0")/.." && pwd)
D=$(cd "$1" && pwd)
shift
[ -f "$D/instance.env" ] || { echo "falta $D/instance.env" >&2; exit 1; }
MC_DATA=$D MC_UID=$(id -u) MC_GID=$(id -g)
export MC_DATA MC_UID MC_GID
case "$1" in up | run | create | start) sh "$repo/infra/trocar-volume.sh" conferir ;; esac
exec docker compose --env-file "$repo/.env" --env-file "$D/instance.env" \
  -f "$repo/infra/compose.yml" -f "$repo/infra/compose.app.yml" "$@"
