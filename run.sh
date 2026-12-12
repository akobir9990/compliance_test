#!/usr/bin/env bash
# Lokal serverni boshqarish: ./run.sh {start|stop|restart|kill|status|logs}
set -u
cd "$(dirname "${BASH_SOURCE[0]}")" || exit 1
DIR="$(pwd -P)"
STATE="$DIR/.run"
PID_FILE="$STATE/server.pid"
LOG_FILE="$STATE/server.log"
PORT_FILE="$STATE/server.port"

# start uchun port: PORT o'zgaruvchisi yoki 3000. Boshqa buyruqlar ishga tushgan portni oladi.
WANTED_PORT="${PORT:-3000}"
PORT="$(cat "$PORT_FILE" 2>/dev/null || echo "$WANTED_PORT")"

listeners() { lsof -nP -t -iTCP:"$PORT" -sTCP:LISTEN 2>/dev/null; }

# Faqat shu papkadan ishga tushgan jarayonlar: boshqa dasturlarga tegilmaydi.
project_pids() {
  local leader pid cwd
  leader="$(cat "$PID_FILE" 2>/dev/null)"
  { [ -n "$leader" ] && pgrep -g "$leader"; listeners; } | sort -u | while read -r pid; do
    cwd="$(lsof -a -p "$pid" -d cwd -Fn 2>/dev/null | sed -n 's/^n//p')"
    case "$cwd" in "$DIR"|"$DIR"/*) echo "$pid" ;; esac
  done
}

clean() { rm -f "$PID_FILE" "$PORT_FILE"; }

start() {
  if [ -n "$(project_pids)" ]; then
    echo "Server allaqachon ishlayapti: http://localhost:$PORT"
    return 0
  fi
  clean
  PORT="$WANTED_PORT"
  if [ -n "$(listeners)" ]; then
    echo "$PORT-port boshqa dastur bilan band. Boshqa port bering: PORT=3001 ./run.sh start" >&2
    return 1
  fi
  # npm bu faylni o'rnatish to'liq tugagandagina yozadi: chala o'rnatish ham seziladi.
  if [ ! -f node_modules/.package-lock.json ]; then
    echo "Paketlar o'rnatilmoqda..."
    npm install || return 1
  fi
  [ -f .env.local ] || echo "Diqqat: .env.local yo'q, admin panelga kirib bo'lmaydi (README.md ga qarang)."

  mkdir -p "$STATE"
  set -m # server o'z jarayonlar guruhida ishlaydi, stop hammasini to'xtata oladi
  nohup node node_modules/next/dist/bin/next dev -p "$PORT" >"$LOG_FILE" 2>&1 </dev/null &
  local pid=$!
  set +m
  echo "$pid" >"$PID_FILE"
  echo "$PORT" >"$PORT_FILE"

  local i
  for i in $(seq 1 60); do
    # Port ochilgani yetarli emas: server birinchi so'rovga javob berishi kerak.
    if curl -s -o /dev/null -m 10 "http://localhost:$PORT/"; then
      echo "Server ishga tushdi: http://localhost:$PORT"
      return 0
    fi
    kill -0 "$pid" 2>/dev/null || break
    sleep 1
  done
  echo "Server ishga tushmadi. Logning oxiri:" >&2
  tail -n 20 "$LOG_FILE" >&2
  force_kill >/dev/null
  return 1
}

stop() {
  local pids i
  pids="$(project_pids)"
  if [ -z "$pids" ]; then
    clean
    echo "Server ishlamayapti."
    return 0
  fi
  kill -TERM $pids 2>/dev/null
  for i in $(seq 1 10); do
    if [ -z "$(project_pids)" ]; then
      clean
      echo "Server to'xtatildi."
      return 0
    fi
    sleep 1
  done
  echo "Server 10 soniyada to'xtamadi. Majburan to'xtatish: ./run.sh kill" >&2
  return 1
}

force_kill() {
  local pids
  pids="$(project_pids)"
  [ -n "$pids" ] && kill -KILL $pids 2>/dev/null
  clean
  [ -n "$pids" ] && echo "Server majburan to'xtatildi." || echo "Server ishlamayapti."
}

status() {
  if [ -n "$(project_pids)" ]; then
    echo "Ishlayapti: http://localhost:$PORT"
  else
    echo "Ishlamayapti."
    return 1
  fi
}

case "${1:-}" in
  start|run) start ;;
  stop) stop ;;
  restart) stop && start ;;
  kill) force_kill ;;
  status) status ;;
  logs) [ -f "$LOG_FILE" ] && tail -n 50 -f "$LOG_FILE" || echo "Log hali yo'q." ;;
  *) echo "Foydalanish: ./run.sh {start|stop|restart|kill|status|logs}"; exit 2 ;;
esac
