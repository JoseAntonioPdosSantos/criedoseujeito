#!/bin/sh
# The programs of a published instance.
#
#   sh infra/servicos.sh <folder> start|stop|restart|status [program ...]
#
# The folder has env.sh (exports the MC_* settings, with absolute paths) and
# bin/ (see publicar.sh); run/ and log/ are created there. Without names, all
# programs, the worker first and the proxy last.
set -eu
[ $# -ge 2 ] || { sed -n '2,9p' "$0"; exit 2; }
D=$(cd "$1" && pwd)
action=$2
shift 2
[ $# -gt 0 ] || set -- worker usuario loja painel admin proxy
mkdir -p "$D/run" "$D/log"
chmod 700 "$D/run"

# The process of a program, only if the number on file still is that program.
pid_of() {
  [ -f "$D/run/$1.pid" ] || return 1
  pid=$(cat "$D/run/$1.pid")
  case $(readlink "/proc/$pid/exe" 2>/dev/null || true) in
    "$D"/bin*"/$1" | "$D"/bin*"/$1 (deleted)") echo "$pid" ;;
    *) return 1 ;;
  esac
}

start() {
  if pid_of "$1" >/dev/null; then echo "$1 já está no ar"; return; fi
  ( . "$D/env.sh"; exec setsid nohup "$D/bin/$1" >> "$D/log/$1.log" 2>&1 < /dev/null ) &
  echo $! > "$D/run/$1.pid"
  sleep 1
  if pid_of "$1" >/dev/null; then echo "$1 no ar"; else echo "$1 não subiu; veja $D/log/$1.log" >&2; return 1; fi
}

stop() {
  pid=$(pid_of "$1") || { echo "$1 parado"; return 0; }
  kill "$pid"
  for _ in $(seq 75); do
    [ -e "/proc/$pid" ] || break
    sleep 0.2
  done
  if [ -e "/proc/$pid" ]; then echo "$1 não encerrou (processo $pid)" >&2; return 1; fi
  echo "$1 encerrado"
}

for p in "$@"; do
  case $action in
    start) start "$p" ;;
    stop) stop "$p" ;;
    restart) stop "$p" && start "$p" ;;
    status) if pid=$(pid_of "$p"); then echo "$p no ar ($pid)"; else echo "$p parado"; fi ;;
    *) echo "ação desconhecida: $action" >&2; exit 2 ;;
  esac
done
