---
description: Run independent verification (typecheck, lint, tests) and report real command/exit-code evidence
agent: qa-engineer
subagent: true
---

Run verification for: $ARGUMENTS

If no target is specified, read `.workspace/runs/latest.json` and verify the active task (or run the project's full verification commands from root `AGENTS.md`).
Record exact commands, real exit codes, and concise error excerpts into `.workspace/runs/<run-id>/reports/test-manual.md` (or the active task's test report) and end with the standard JSON worker output block.
