#!/usr/bin/env bash
# Claude's near-limit handoff for this repo: Devin finishes the task, then Antigravity tests it.
# Usage: scripts/agent-loop/devin-then-qa.sh <prompt-file>   (run it in the background: nohup ... &)
# Wraps the global ~/.claude/scripts/devin-handoff.sh; Devin gets the brief exactly as before.
set -uo pipefail
cd "$(git rev-parse --show-toplevel)"
. scripts/agent-loop/lock.sh

file="${1:?Usage: devin-then-qa.sh <prompt-file>}"
LOG="$LOGDIR/devin-$(date +%Y%m%d-%H%M%S).log"

owner="$(lock_owner)"
if [ -n "$owner" ] && [ "$owner" != "devin" ]; then
  echo "Lock held by $owner; not starting Devin." | tee -a "$LOG"; exit 1
fi

lock_take devin $$
trap 'lock_clear' INT TERM
"$HOME/.claude/scripts/devin-handoff.sh" "$file" >> "$LOG" 2>&1
status=$?
lock_clear
trap - INT TERM

if [ "$status" -eq 0 ]; then
  exec scripts/agent-loop/qa.sh
else
  echo "Devin exited with $status; QA skipped. Log: $LOG" | tee -a "$LOG"; exit "$status"
fi
