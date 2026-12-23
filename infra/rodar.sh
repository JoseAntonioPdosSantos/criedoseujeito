#!/bin/sh
# Development: the worker, the four areas and the proxy together, from backend/.
# Ctrl+C ends all of them. The settings come from the environment (make run).
set -eu
cd "$(dirname "$0")/../backend"
go build -o data/bin/ ./cmd/...
pids=
trap 'kill $pids 2>/dev/null || true; wait' EXIT
trap 'exit 130' INT TERM
for p in worker usuario loja painel admin; do
  data/bin/$p &
  pids="$pids $!"
done
data/bin/proxy &
pids="$pids $!"
wait
