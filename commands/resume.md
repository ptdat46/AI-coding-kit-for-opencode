---
description: Resume a contract-first manual or autonomous delivery run from persisted state
agent: product-manager
---

Resume the active delivery run from disk state.

Optional run ID or note:
$ARGUMENTS

Steps:
1. Read `.workspace/runs/latest.json` (or `.workspace/runs/$1/`), then read `state.json`, `tasks.json`, `workflow-plan.json`, contracts, and `handoff.md` if present.
2. Validate state schema, `mode`, approvals, phase, task dependencies, active locks, retry counts, autonomy policy, and last audit event before dispatching anything.
3. Summarize completed tasks, dependency-ready tasks, invalid/stale contracts, approval status, blockers, and exact resume point. Never infer completion from chat history.
4. If at a gate, `BLOCKED`, `NEEDS_INFO`, `FAILED`, or autonomous terminal state, present the exact decision/evidence needed and stop. A user must approve scope changes and Gate 3; Gate 3 is not production approval.
5. Otherwise, PM dispatches only dependency-ready tasks with valid input contracts and disjoint write paths/resources, using named worker permissions and standard output contracts. Manual mode requires explicit user-selected next work when applicable; autonomous mode continues only to `READY_FOR_REVIEW`/`BLOCKED`/`NEEDS_INFO`.
6. Persist every transition, dispatch, contract validation, retry, blocker, gate, and stop as an audit event before reporting the next command.
