---
description: Decompose an approved spec into a contract-first delivery DAG (Approval Gate 2)
agent: product-manager
---

Create the implementation plan for the active delivery run.

Optional notes:
$ARGUMENTS

Follow these steps strictly:
1. Read `.workspace/runs/latest.json`, `state.json`, `spec.md`, and existing contracts. Verify Gate 1/spec approval; otherwise stop and request approval.
2. Preserve the run `mode` (`manual` or `autonomous`) and dispatch `solution-architect` in PLAN mode through a versioned input contract. PM owns orchestration; Tech Lead reviews technical boundaries and quality but is not the sole orchestrator.
3. Produce `plan.md`, `tasks.json`, `workflow-plan.json`, and self-contained `briefs/T-*.md`. Each task must include `id`, `role`, `owner`, `status`, `depends_on`, `input_artifacts`, `output_artifacts`, `parallel_group`, `allowed_paths`, `verification_cmd`, `risk_level`, `resource_locks`, `retry_count`, and `max_retries`.
4. Validate every task contract before dispatch: dependencies must be `DONE`; required artifacts must exist, be fresh, and have valid producer/consumer/status/verification/risk/question/blocker metadata. Delegate shell-based verification and checksum calculation to QA when needed. Reject mismatch and record `CONTRACT_MISMATCH`.
5. Form parallel groups only for dependency-ready tasks with disjoint `allowed_paths` and non-conflicting resources. Shared or ordering-sensitive paths run sequentially. Do not grant permissions beyond each task's allow-list.
6. Record Gate 2 as PENDING until explicit human approval, along with current phase, active work items, retry counts, blockers, autonomy policy, and audit events in `state.json`. Manual mode remains contract-first and cannot bypass security, verification, or gates.
7. Stop at Approval Gate 2. In autonomous mode, continue only after the gate is recorded; never interpret Gate 3 as production approval. Present the DAG, risks, and exact approval decision needed.
