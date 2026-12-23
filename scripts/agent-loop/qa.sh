#!/usr/bin/env bash
# Hand the finished work to Antigravity (agy CLI) for a browser QA pass.
# Usage: scripts/agent-loop/qa.sh            (headless; automatic runs use nohup ... &)
#        QA_LIVE=1 scripts/agent-loop/qa.sh  (opens the agy interface so you can watch)
# Antigravity only reads and tests; it writes its findings to QA_REPORT.md and nothing else.
set -uo pipefail
cd "$(git rev-parse --show-toplevel)"
. scripts/agent-loop/lock.sh

PORT="${QA_PORT:-3100}"
AGY_FLAGS="${AGY_FLAGS:-}"   # empty = your agy default mode (auto); set e.g. AGY_FLAGS="--mode ..." to override
LOG="$LOGDIR/qa-$(date +%Y%m%d-%H%M%S).log"

owner="$(lock_owner)"
if [ -n "$owner" ] && [ "$owner" != "antigravity" ]; then
  echo "Lock held by $owner; not starting QA." | tee -a "$LOG"; exit 1
fi
command -v agy >/dev/null || { echo "agy CLI not found (install: see scripts/agent-loop/README.md)" | tee -a "$LOG"; exit 1; }
if [ "${QA_LIVE:-0}" != "1" ]; then
  command -v python3 >/dev/null || { echo "python3 not found; headless QA needs it (or use QA_LIVE=1)" | tee -a "$LOG"; exit 1; }
fi

lock_take antigravity $$
DEV_PID=""
cleanup() {
  if [ -n "$DEV_PID" ]; then
    pkill -P "$DEV_PID" 2>/dev/null; kill "$DEV_PID" 2>/dev/null
    lsof -ti "tcp:$PORT" 2>/dev/null | xargs kill 2>/dev/null
  fi
  lock_clear
}
trap cleanup EXIT INT TERM

# Start the site unless something is already serving on the port.
if ! curl -s -o /dev/null "http://localhost:$PORT"; then
  npm run dev -- -p "$PORT" >> "$LOG" 2>&1 &
  DEV_PID=$!
  for _ in $(seq 1 90); do curl -s -o /dev/null "http://localhost:$PORT" && break; sleep 2; done
fi
curl -s -o /dev/null "http://localhost:$PORT" || { echo "Site did not start on port $PORT" | tee -a "$LOG"; exit 1; }

BASE="$(git merge-base HEAD main 2>/dev/null || git rev-parse HEAD~1)"
CHANGED="$( { git diff --name-only "$BASE"; git diff --name-only; git ls-files --others --exclude-standard; } | sort -u)"
PROMPT="$(cat scripts/agent-loop/qa-prompt.md)

Site URL: http://localhost:$PORT
Branch: $(git branch --show-current)   Commit: $(git rev-parse --short HEAD)
Files changed on this branch (since main):
$CHANGED"

STAMP="$LOGDIR/qa-started"; : > "$STAMP"   # a report older than this is from an earlier run
if [ "${QA_LIVE:-0}" = "1" ]; then
  # Watch it live: opens the normal agy interface with the QA prompt already sent.
  # Quit agy when it's done (the site server and lock are cleaned up after).
  agy $AGY_FLAGS -i "$PROMPT"
  status=$?
  echo "QA session closed (exit $status). Report: QA_REPORT.md  Log: $LOG" | tee -a "$LOG"
else
  # Headless (default, used by the automatic handoff).
  # agy -p can drop output or hang without a real terminal, so run it inside a pseudo-terminal.
  # Python's pty works with no terminal at all (nohup, Claude, Devin) and never sends agy an
  # end-of-input, unlike `script`, which fails without a terminal or quits agy early with ^D.
  python3 -c 'import os,pty,sys
st=pty.spawn(sys.argv[1:])
sys.exit(os.waitstatus_to_exitcode(st) if hasattr(os,"waitstatus_to_exitcode") else st>>8)' \
    agy $AGY_FLAGS -p "$PROMPT" < /dev/null >> "$LOG" 2>&1
  status=$?
  echo "QA finished (exit $status). Report: QA_REPORT.md  Log: $LOG" | tee -a "$LOG"
fi
if [ ! QA_REPORT.md -nt "$STAMP" ]; then
  echo "No new QA_REPORT.md was written, so this run is not a pass. Log: $LOG" | tee -a "$LOG"
  [ "$status" -ne 0 ] || status=1
fi
exit "$status"
