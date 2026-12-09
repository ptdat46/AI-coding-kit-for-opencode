---
description: Resume an interrupted or handed-off delivery run from file state in any fresh session or model
agent: tech-lead
---

Resume the active delivery run from disk state.

Optional run ID or note:
$ARGUMENTS

Steps:
1. Read `.workspace/runs/latest.json` (or `.workspace/runs/$1/` if a run ID was provided).
2. Read `state.json`, `tasks.json` (if present), and `handoff.md` (if present).
3. Summarize the current phase, completed tasks, approval status, and any blocker.
4. If the run is at an Approval Gate or `BLOCKED`, present the exact decision needed and wait for user confirmation. Otherwise propose the exact next step and confirm whether to proceed.
