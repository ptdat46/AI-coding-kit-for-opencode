---
description: Execute one task (or the next pending task) through Dev -> Tester -> Code Reviewer with bounded retries
agent: tech-lead
---

Execute task `$1` (if omitted, select the next `PENDING` task in `tasks.json` whose `depends_on` tasks are all `DONE`).

Additional instructions (if any):
$2

Follow the execution loop strictly:
1. Read `.workspace/runs/latest.json`, `state.json`, and `tasks.json`. Confirm Gate 2 (`approvals.plan.approved`) is true.
2. Mark the selected task `IN_PROGRESS` in `tasks.json` and update `state.json`.
3. Dispatch the task's assigned owner (`backend-dev`, `frontend-dev`, or `ui-designer`) with `briefs/<task-id>.md`.
   - If the developer returns `BLOCKED` or `NEEDS_INFO`, stop immediately, write `handoff.md`, and escalate to the user.
4. Dispatch `tester` to run real verification commands and write `reports/test-<task-id>.md`.
5. If `tester` passes, dispatch `code-reviewer` (fresh context) to audit the diff and write `reports/review-<task-id>.md`.
6. If `tester` fails OR `code-reviewer` returns `CHANGES_REQUESTED`:
   - Increment `task_retries[task_id]`.
   - If `<= max_retries_per_task` (default `2`), append concise `## Fix Context` to `briefs/<task-id>.md` and repeat from step 3.
   - If retries are exhausted, mark the task `BLOCKED`, write `handoff.md`, and escalate to the user.
7. When both `tester` (`PASS`) and `code-reviewer` (`APPROVE`) succeed, mark the task `DONE`, update `state.json`, and report a concise summary to the user.
8. If all tasks in `tasks.json` are `DONE`, run a final `tester` full-suite check + `code-reviewer` overall diff audit, then STOP at **Approval Gate 3** before any commit/PR.
