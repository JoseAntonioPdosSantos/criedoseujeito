#!/bin/sh
# Cria papéis, banco e esquema do WhatsApp. É idempotente: roda na criação do
# volume, a cada `make up` e a cada publicação. O banco é o de MC_DB; sem ele,
# o de desenvolvimento.
#   mc_owner: dono do esquema, usado só por migrações e comandos administrativos
#   mc_app:   usado pela API; sem superusuário, sem BYPASSRLS, não é dono de nada
#   mc_chat:  só o esquema "wa", onde o whatsmeow guarda as sessões
#   mc_platform: sem login; a API assume o papel (SET LOCAL ROLE) só nas operações da
#             plataforma (cadastro de lojas, cobrança, planos, modelos). Quem é só mc_app
#             não escreve nessas tabelas (decisão 0028).
#   mc_eraser: sem login; o worker assume o papel só na transação que apaga uma loja excluída (decisão 0047).
set -eu
psql -q -v ON_ERROR_STOP=1 -U postgres \
  -v owner_pw="$MC_OWNER_PASSWORD" -v app_pw="$MC_APP_PASSWORD" -v chat_pw="$MC_CHAT_PASSWORD" \
  -v db="${MC_DB:-mc_dev}" <<'SQL'
SELECT 'CREATE ROLE ' || r || ' LOGIN NOSUPERUSER NOBYPASSRLS'
  FROM unnest(ARRAY['mc_owner', 'mc_app', 'mc_chat']) r
 WHERE NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = r) \gexec
ALTER ROLE mc_owner PASSWORD :'owner_pw';
ALTER ROLE mc_app PASSWORD :'app_pw';
ALTER ROLE mc_chat PASSWORD :'chat_pw';
ALTER ROLE mc_chat SET search_path = wa;
SELECT 'CREATE ROLE mc_platform NOLOGIN NOSUPERUSER NOBYPASSRLS'
 WHERE NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'mc_platform') \gexec
GRANT mc_platform TO mc_app WITH INHERIT FALSE, SET TRUE;
SELECT 'CREATE ROLE mc_eraser NOLOGIN NOSUPERUSER NOBYPASSRLS'
 WHERE NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'mc_eraser') \gexec
GRANT mc_eraser TO mc_app WITH INHERIT FALSE, SET TRUE;
SELECT format('CREATE DATABASE %I OWNER mc_owner', :'db')
 WHERE NOT EXISTS (SELECT 1 FROM pg_database WHERE datname = :'db') \gexec
\connect :"db"
CREATE SCHEMA IF NOT EXISTS wa AUTHORIZATION mc_chat;
SQL
