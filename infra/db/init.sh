#!/bin/sh
# Cria papéis, banco e esquema do WhatsApp. É idempotente: roda na criação do
# volume e de novo a cada `make up`.
#   mc_owner: dono do esquema, usado só por migrações e comandos administrativos
#   mc_app:   usado pela API; sem superusuário, sem BYPASSRLS, não é dono de nada
#   mc_chat:  só o esquema "wa", onde o whatsmeow guarda as sessões
set -eu
psql -q -v ON_ERROR_STOP=1 -U postgres \
  -v owner_pw="$MC_OWNER_PASSWORD" -v app_pw="$MC_APP_PASSWORD" -v chat_pw="$MC_CHAT_PASSWORD" <<'SQL'
SELECT 'CREATE ROLE ' || r || ' LOGIN NOSUPERUSER NOBYPASSRLS'
  FROM unnest(ARRAY['mc_owner', 'mc_app', 'mc_chat']) r
 WHERE NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = r) \gexec
ALTER ROLE mc_owner PASSWORD :'owner_pw';
ALTER ROLE mc_app PASSWORD :'app_pw';
ALTER ROLE mc_chat PASSWORD :'chat_pw';
ALTER ROLE mc_chat SET search_path = wa;
SELECT 'CREATE DATABASE meucake OWNER mc_owner'
 WHERE NOT EXISTS (SELECT 1 FROM pg_database WHERE datname = 'meucake') \gexec
\connect meucake
CREATE SCHEMA IF NOT EXISTS wa AUTHORIZATION mc_chat;
SQL
