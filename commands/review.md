---
description: Run a fresh-context code review against the 9-point engineering, security, scope, and DESIGN.md checklist
agent: code-reviewer
subagent: true
---

Perform a fresh-context code review for: $ARGUMENTS

If no target is specified, review the current `git diff` against `AGENTS.md`, `DESIGN.md` (if UI files changed), and the active run's `spec.md` / `briefs/` if `.workspace/runs/latest.json` exists.
Separate `BLOCKING` issues (with `file:line`, failure scenario, and fix) from `NON-BLOCKING` suggestions, and end with the standard JSON worker output block.
