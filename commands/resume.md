---
description: Resume a contract-first manual or autonomous delivery run from persisted state
agent: product-manager
---

Resume the active delivery run from disk state.

Optional run ID or note:
$ARGUMENTS

Steps:
1. Read `.workspace/runs/latest.json` (or `.workspace/runs/$1/`), then read `state.json`, `tasks.json`, `workflow-plan.json`, contracts, and `handoff.md` if present.
2. Validate state schema, `mode`, approvals, phase, task dependencies, active locks, retry counts, autonomy policy, and last audit event before dispatching anything. Reconcile interrupted or denied verification using persisted evidence; if the worker is no longer running and no valid output exists, record the blocker rather than silently marking it DONE or redispatching it.
3. Summarize completed tasks, dependency-ready tasks, invalid/stale contracts, approval status, blockers, and exact resume point. Never infer completion from chat history.
4. If a gate is pending, stop unless the current user message explicitly approves that specific gate; record the decision and its evidence before continuing. After Gate 1 approval follow `/plan`; after Gate 2 approval follow `/task`. At Gate 3, record approval and stop without merging or deploying. For `BLOCKED`, `NEEDS_INFO`, or `FAILED`, require resolution of the recorded blocker before resuming. Never restart a DONE task or duplicate an active worker; reconcile its persisted output contract first.
5. Otherwise, PM dispatches only dependency-ready tasks with valid input contracts and disjoint write paths/resources, using named worker permissions and standard output contracts. Manual mode requires explicit user-selected next work when applicable; autonomous mode continues only to `READY_FOR_REVIEW`/`BLOCKED`/`NEEDS_INFO`.
6. Persist every transition, dispatch, contract validation, retry, blocker, gate, and stop as an audit event before reporting the next command.
