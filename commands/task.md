---
description: Dispatch one contract-valid DAG task (or next dependency-ready task) with bounded retries
agent: product-manager
---

Execute task `$1` (if omitted, select the next `PENDING` task in `tasks.json` whose `depends_on` tasks are all `DONE`).

Additional instructions (if any):
$2

Follow the execution loop strictly:
1. Read `.workspace/runs/latest.json`, `state.json`, `tasks.json`, the task brief, and its input contracts. Confirm Gate 2 (`approvals.gate_2.status`) is `APPROVED`; otherwise stop. Respect `mode` and audit every decision.
2. Before dispatch, require all dependencies `DONE`, fresh schema-valid input contracts, no blockers/retry violation, `allowed_paths`, `verification_cmd`, and safe resource/path locking. Do not dispatch malformed, stale, conflicting, or unauthorized work.
3. Mark the task `IN_PROGRESS` in `tasks.json` and `state.json`; append a `TASK_STATUS_CHANGED`/dispatch audit event. Dispatch only the named `owner` role from the task contract with artifact paths and the brief, never raw chat history or extra permissions.
4. Require the worker output contract: version, producer/consumers, status, artifacts, verification evidence, risks, questions, and blocking issues. On `BLOCKED`/`NEEDS_INFO` or contract mismatch, stop, record evidence, and write `handoff.md`.
5. Run the task's real `verification_cmd` through `qa-engineer`; then use `code-reviewer` for a fresh-context review when verification passes. Record exit codes and artifacts in audit state.
6. On verification/review failure, start another retry only if `retry_count < max_retries` (maximum `2`). Increment both `tasks.json` and `state.json` retry counters before dispatch, append only the exact failure to `## Fix Context`, and audit `RETRY_STARTED`. Never bypass checks.
7. If the permitted retries are exhausted, set task/run `BLOCKED`, create `handoff.md` with evidence and 2–3 options, append `ESCALATED`, and stop for the user. For scope change, update spec -> plan -> tasks, obtain confirmation, then resume.
8. When worker, verification, and review contracts pass, mark task `DONE`, update state/audit, and dispatch newly dependency-ready tasks. Parallel dispatch is allowed only for disjoint paths/resources.
9. Autonomous mode continues until `READY_FOR_REVIEW`, `BLOCKED`, or `NEEDS_INFO`; manual mode may stop after the selected task but still enforces all contracts, security, verification, retry, and approval gates. Gate 3 remains human-controlled and is not production merge/deploy approval.
10. When all tasks are DONE, dispatch QA for full verification, Code Reviewer for final diff review, and Tech Lead for technical acceptance. Only after successful evidence set phase and status to `READY_FOR_REVIEW`, leave Gate 3 `PENDING`, and stop for explicit human approval.
