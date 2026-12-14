#!/usr/bin/env bash
# Shared helpers for the agent loop lock (.agent-lock at the repo root).
# The lock says which agent owns the working folder right now: claude, devin or antigravity.
# Format: one line "<owner> <pid> <ISO time>". A lock whose pid is no longer running is stale.

ROOT="$(git rev-parse --show-toplevel)"
LOCK="$ROOT/.agent-lock"
LOGDIR="$ROOT/.agent-loop"
mkdir -p "$LOGDIR"

lock_owner() {
  [ -f "$LOCK" ] || { echo ""; return; }
  local owner pid
  read -r owner pid _ < "$LOCK"
  if [ -n "$pid" ] && ! kill -0 "$pid" 2>/dev/null; then
    echo ""   # stale: the process that took it is gone
  else
    echo "$owner"
  fi
}

lock_take() {  # lock_take <owner> <pid>
  printf '%s %s %s\n' "$1" "$2" "$(date -u +%Y-%m-%dT%H:%M:%SZ)" > "$LOCK"
}

lock_clear() { : > "$LOCK"; rm -f "$LOCK" 2>/dev/null || true; }
