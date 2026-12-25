#!/bin/sh
# Completa o .env local: acrescenta o que faltar, sem mudar o que já existe.
set -eu
file=${1:-.env}
umask 077
touch "$file"
rand() { od -An -N"$1" -tx1 /dev/urandom | tr -d ' \n'; }
get() { sed -n "s/^$1=//p" "$file"; }
add() { [ -n "$(get "$1")" ] || printf '%s=%s\n' "$1" "$2" >> "$file"; }

add MC_PG_SUPER_PASSWORD "$(rand 18)"
add MC_PG_OWNER_PASSWORD "$(rand 18)"
add MC_PG_APP_PASSWORD "$(rand 18)"
add MC_PG_CHAT_PASSWORD "$(rand 18)"
db() { echo "postgres://$1:$2@127.0.0.1:5442/$3?sslmode=disable"; }
add MC_DATABASE_URL "$(db mc_app "$(get MC_PG_APP_PASSWORD)" mc_dev)"
add MC_MIGRATE_DATABASE_URL "$(db mc_owner "$(get MC_PG_OWNER_PASSWORD)" mc_dev)"
add MC_CHAT_DATABASE_URL "$(db mc_chat "$(get MC_PG_CHAT_PASSWORD)" mc_dev)"
add MC_TEST_ADMIN_DATABASE_URL "$(db postgres "$(get MC_PG_SUPER_PASSWORD)" postgres)"
add MC_ADDR 127.0.0.1:8090
# Endereço que vai dentro do link do cliente.
add MC_PUBLIC_URL http://127.0.0.1:8090
# Cifra os tokens dos links. Se for perdida, os clientes recebem links novos.
add MC_LINK_KEY "$(rand 32)"
# Entra no hash das senhas. Se for perdida, todos precisam redefinir a senha: guarde uma cópia fora do banco.
add MC_PASSWORD_PEPPER "$(rand 32)"
