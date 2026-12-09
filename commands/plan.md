---
description: Decompose the approved spec into plan.md, tasks.json, and self-contained task briefs (Approval Gate 2)
agent: tech-lead
---

Create the implementation plan for the active delivery run.

Optional notes:
$ARGUMENTS

Follow these steps strictly:
1. Read `.workspace/runs/latest.json` and `state.json`. Verify `spec.md` is approved (if not, warn the user and confirm approval first).
2. Dispatch `architect` in PLAN mode to read `spec.md`, `research.md`, and `ui-spec.md` (if present) and produce `plan.md`, `tasks.json`, and `briefs/T-*.md`.
3. Verify every task in `tasks.json` has an `owner` (`backend-dev`, `frontend-dev`, or `ui-designer`), `allowed_paths`, Acceptance Criteria, and a concrete `verification_cmd`.
4. Update `state.json` to `phase: "PLAN", status: "WAITING_APPROVAL"`.
5. **STOP at Approval Gate 2.** Present the task table and wait for explicit user approval before running `/task`.
