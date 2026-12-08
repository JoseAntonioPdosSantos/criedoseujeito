#!/bin/sh
# Cria os papéis e o banco. Roda uma vez, na criação do volume.
#   mc_owner: dono do esquema, usado só por migrações e comandos administrativos
#   mc_app:   usado pela API; sem superusuário, sem BYPASSRLS, não é dono de nada
set -eu
psql -v ON_ERROR_STOP=1 -U postgres \
  -v owner_pw="$MC_OWNER_PASSWORD" -v app_pw="$MC_APP_PASSWORD" <<'SQL'
CREATE ROLE mc_owner LOGIN NOSUPERUSER NOBYPASSRLS PASSWORD :'owner_pw';
CREATE ROLE mc_app   LOGIN NOSUPERUSER NOBYPASSRLS PASSWORD :'app_pw';
CREATE DATABASE meucake OWNER mc_owner;
SQL
