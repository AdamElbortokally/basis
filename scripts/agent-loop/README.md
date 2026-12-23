# Agent loop: Claude Code -> Devin -> Antigravity

See AGENTS.md for the rules. Files here:

- `devin-then-qa.sh <brief>`: Claude's near-limit handoff for this repo. Runs Devin via ~/.claude/scripts/devin-handoff.sh, then QA.
- `qa.sh`: starts the site on port 3100 (unless already running), runs Antigravity's agy CLI with `qa-prompt.md`, writes `QA_REPORT.md`.
- `lock.sh`: the `.agent-lock` helpers.
- Logs go to `.agent-loop/` (git-ignored).

## One-time setup on the Mac

1. Install the Antigravity CLI: `curl -fsSL https://antigravity.google/cli/install.sh | bash`
2. Have `python3` available (headless QA runs agy inside its pseudo-terminal; `QA_LIVE=1` does not need it).
3. Run `agy` once in a terminal and sign in (headless runs reuse that sign-in).
4. Check the flags: `agy --help`. If a QA run stops to ask for approval, set the right flag, e.g.
   `AGY_FLAGS="--mode <mode>" scripts/agent-loop/qa.sh`, then put it in qa.sh.
5. To watch a run live in the agy interface: `QA_LIVE=1 scripts/agent-loop/qa.sh` (quit agy when it's done).
6. Test it: `scripts/agent-loop/qa.sh` and check `QA_REPORT.md`.
