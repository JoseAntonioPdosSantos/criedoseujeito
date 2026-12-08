#!/bin/sh
# Escreve um .env local com senhas aleatórias na saída padrão.
set -eu
pw() { od -An -N18 -tx1 /dev/urandom | tr -d ' \n'; }
super=$(pw); owner=$(pw); app=$(pw)
cat <<ENV
MC_PG_SUPER_PASSWORD=$super
MC_PG_OWNER_PASSWORD=$owner
MC_PG_APP_PASSWORD=$app
MC_DATABASE_URL=postgres://mc_app:$app@127.0.0.1:5442/meucake?sslmode=disable
MC_MIGRATE_DATABASE_URL=postgres://mc_owner:$owner@127.0.0.1:5442/meucake?sslmode=disable
MC_TEST_ADMIN_DATABASE_URL=postgres://postgres:$super@127.0.0.1:5442/postgres?sslmode=disable
MC_ADDR=127.0.0.1:8090
ENV
