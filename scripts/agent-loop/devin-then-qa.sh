#!/usr/bin/env bash
# Claude's near-limit handoff for this repo: Devin finishes the task, then Antigravity tests it.
# Usage: scripts/agent-loop/devin-then-qa.sh <prompt-file>   (run it in the background: nohup ... &)
# Wraps the global ~/.claude/scripts/devin-handoff.sh; Devin gets the brief exactly as before.
set -uo pipefail
cd "$(git rev-parse --show-toplevel)"
. scripts/agent-loop/lock.sh

file="${1:?Usage: devin-then-qa.sh <prompt-file>}"
LOG="$LOGDIR/devin-$(date +%Y%m%d-%H%M%S).log"

# Check the brief before taking the lock or creating a branch, so Devin never starts without a task.
if [ ! -f "$file" ] || [ ! -r "$file" ] || [ ! -s "$file" ]; then
  echo "Brief $file is missing, empty or unreadable; not starting Devin." | tee -a "$LOG"; exit 1
fi

owner="$(lock_owner)"
if [ -n "$owner" ] && [ "$owner" != "devin" ]; then
  echo "Lock held by $owner; not starting Devin." | tee -a "$LOG"; exit 1
fi

lock_take devin $$
trap 'lock_clear' INT TERM

# Devin runs non-interactively, where git commands that need approval are rejected.
# So set up its branch here, and tell it to leave git to Claude.
branch="$(git branch --show-current)"
if [ "$branch" = "main" ] || [ -z "$branch" ]; then
  branch="devin/$(date +%Y%m%d-%H%M)"
  git switch -c "$branch" >> "$LOG" 2>&1 || { echo "Could not create $branch" | tee -a "$LOG"; lock_clear; exit 1; }
fi
brief="$LOGDIR/brief-$(date +%Y%m%d-%H%M%S).md"
{ printf 'You are on branch `%s`, already created for you. Do not create branches, commit, push or open PRs: edit files and run builds and tests only. Claude Code commits your work afterwards. End with a short summary of what you changed and what is left.\n\n' "$branch"
  cat "$file"; } > "$brief" || { echo "Could not prepare the brief from $file" | tee -a "$LOG"; lock_clear; exit 1; }
"$HOME/.claude/scripts/devin-handoff.sh" "$brief" >> "$LOG" 2>&1
status=$?
lock_clear
trap - INT TERM

if [ "$status" -eq 0 ]; then
  exec scripts/agent-loop/qa.sh
else
  echo "Devin exited with $status; QA skipped. Log: $LOG" | tee -a "$LOG"; exit "$status"
fi
