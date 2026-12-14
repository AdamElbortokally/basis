# Agents in this repo

Project rules are in CLAUDE.md. Every agent follows them (never invent data, never weaken checks, and so on).

## The agent loop

Three agents share this one folder, one at a time:

1. **Claude Code** builds.
2. **Devin** takes over when Claude is near its usage limit (`scripts/agent-loop/devin-then-qa.sh`).
3. **Antigravity** (Gemini) tests the result in the browser and writes `QA_REPORT.md` (`scripts/agent-loop/qa.sh`).

### The lock (`.agent-lock`)

The file `.agent-lock` names the agent that owns the folder right now (`devin` or `antigravity`, then a process id and time).

- If `.agent-lock` names **another** agent, do not edit any file, run git commands that change state, or start a dev server. You may read files.
- The scripts take and clear the lock themselves. Don't edit `.agent-lock` by hand.
- Antigravity never edits project files, only `QA_REPORT.md`.
- Ports: Antigravity's QA server uses 3100. Use a different port for your own dev server.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
