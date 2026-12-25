---
name: Delivery Workflow
description: End-to-end Orchestrator-Worker pipeline state machine, approval gates, scope-change protocol, bounded retries, and handoff/resume rules
---

# Delivery Workflow (Pipeline State Machine)

Use this skill when orchestrating a feature or bugfix run via `.workspace/runs/<run-id>/`. The file-based `state.json` must conform to `skills/delivery-templates/templates/state.schema.json` and is the source of truth for resume, dispatch, approvals, blockers, retries, autonomy policy, and audit history.

## 1. Modes and Phase Sequence

Supported modes are `autonomous` and `manual`. Both modes are contract-first: every dispatched worker reads input artifacts, validates input contracts/dependencies, stays within `allowed_paths`, writes output artifacts, and returns the standard worker JSON.

```text
INTAKE -> ANALYSIS -> ARCHITECTURE -> PLAN -> IMPLEMENTATION
  -> INTEGRATION -> QA -> REVIEW -> READY_FOR_REVIEW
```

`RESEARCH` and `FINAL_VERIFICATION` may be inserted when the run requires them. Terminal/interruption phases are `BLOCKED`, `NEEDS_INFO`, and `FAILED`.

Autonomous mode may progress between human gates and stops at `READY_FOR_REVIEW`, `BLOCKED`, or `NEEDS_INFO`; it never performs production merge or production deploy. Manual mode permits explicit user-selected phase/role invocation but never bypasses the same contracts, security checks, verification evidence, or path constraints.

### Manual/autonomous parity evidence
`manual` and `autonomous` use the same verification and the same verification rules. In both modes, the worker receives and validates the same `input_artifacts` and dependency status, produces the same versioned output contract and standard worker JSON, runs the task's same `verification_cmd`, and records the same verification evidence (including real exit codes). The parity contract explicitly requires the same input_artifacts, same output contract, same verification_cmd, and same allowed_paths in both modes. Both modes enforce the same `allowed_paths`; therefore both modes must preserve the same verification evidence or path constraints and may not bypass contract, security, or reviewer checks. The same retry/escalation policy (maximum 2 retries, then `BLOCKED` with evidence and handoff) and the same Gate 1, Gate 2, and Gate 3 approval gates apply. Autonomous execution may advance between gates, but it still cannot merge production or deploy production; those restrictions remain unchanged.

## 2. State Persistence (`state.json` + `latest.json`)

- `.workspace/runs/latest.json` stores `{ "active_run_id": "<YYYY-MM-DD-slug>" }`.
- `state.json` tracks `run_id`, `feature_title`, `branch`, `mode`, `phase`, `status`, `active_work_items`, `approvals` (`gate_1`, `gate_2`, `gate_3`), `retry_policy` (maximum 2), `task_retries`, `blockers`, `autonomy_policy`, `audit_events`, `current_task_id`, `last_event`, and `updated_at`.
- Update `state.json` and append an audit event at every phase transition (`PHASE_CHANGED`) and task transition (`TASK_STATUS_CHANGED`), dispatch, contract validation, approval, retry, blocker, escalation, scope-change, and stop event so `/resume` works across fresh sessions or model switches.
- Preserve Gate 1 (spec/requirements/architecture boundary), Gate 2 (delivery plan/DAG/tasks), and Gate 3 (final diff/PR summary). Gate 3 approval is not production approval.

## 3. Contract-First Artifact Manifest

Every handoff is a versioned JSON manifest stored in the run directory and validated before a consumer may use it. The minimum manifest is defined by `skills/delivery-templates/templates/contract.schema.json` and includes:

- `contract_version` (`1.0`), `run_id`, `work_item_id`, `producer`, and explicit `consumers`;
- artifact entries with `path`, `type`, `required`, and content `sha256`;
- `status`, `input_contracts`, verification commands with real exit codes, `risks`, `questions`, `blocking_issues`, and `produced_at`.

The producer owns the manifest and must publish all required outputs. The consumer owns validation: resolve paths within the run, verify the schema, producer/consumer match, required artifact presence, checksum/freshness, status, and absence of blocking issues before processing. A missing, stale, malformed, incompatible, or conflicting manifest is never treated as an implicit approval or a usable input.

## 4. Pre-dispatch Contract and Dependency Validation

Before dispatching any work item, PM must:

1. Confirm every `depends_on` item is `DONE` and no dependency is `BLOCKED`, `FAILED`, or `NEEDS_INFO`.
2. Confirm each `input_artifacts` path exists, is fresh for the current upstream output, and has a valid versioned artifact contract whose producer, consumers, status, required artifacts, verification, risks, questions, and blocking issues pass schema validation.
3. Reject dispatch on missing, stale, malformed, or conflicting contracts; record `CONTRACT_MISMATCH` evidence, notify the producer and PM, and do not let the consumer use the artifact.
4. Confirm `allowed_paths`, `verification_cmd`, `risk_level`, and retry metadata are present and the work item has no unresolved blocker or retry-policy violation.
5. Pass only the validated artifact manifest and task context to the worker; never pass raw chat history or credentials.

## 5. Dependency DAG, Parallel Safety, and Dispatch

Tasks with all dependencies complete may run in parallel only when their write paths and resource locks do not overlap. Parallel safety rejects overlapping `allowed_paths` for exact matches, nested path-prefix matches (either path contains the other), and glob matches; conflicting locks or an ordering-sensitive shared artifact also require sequential dispatch. Record the selected `parallel_group`, overlap/resource-lock decision, and dispatch result as audit events. API integration cannot start until its API contract is valid; independent QA planning, UI scaffolding, and DevOps CI/build/staging preparation may run in parallel when contracts permit. PM is the sole workflow orchestrator; Tech Lead remains the technical authority and does not replace PM dispatch.

## 6. Worker Isolation Rules

- Never forward raw chat transcripts to subagents.
- Pass only artifact paths (`spec.md`, `ui-spec.md`, `briefs/T-xx.md`, `DESIGN.md`, `AGENTS.md`, and validated contracts).
- Require every worker to return the standard JSON worker output block.
- PM cannot grant a worker permissions beyond the task's `allowed_paths`; secrets must not appear in artifacts, prompts, logs, or reports.

## 6. Handling Failures, Ambiguity, Escalation & Scope Changes

- **Ambiguity (`NEEDS_INFO`)**: stop immediately, append an audit event, and present closed-ended questions with recommended defaults to the user.
- **Verification or review failure**: track `retry_count` and `max_retries` per task; enforce `max_retries <= 2`. Increment `retry_count`; if `retry_count <= max_retries`, distill only the exact failing command/error or blocking review items into `## Fix Context` inside `briefs/T-xx.md`, append `RETRY_STARTED`, and re-run `Dev -> Tester -> Code Reviewer`.
- **Retry exceeded**: when `retry_count` reaches `max_retries` (and never later than two retries), mark the work item `BLOCKED`, open a blocker with evidence, create `handoff.md` with what was tried and 2–3 concrete options, append `ESCALATED`, and stop for the user. No retry may start after exhaustion.
- **Scope change**: do not patch ad hoc. Mark `SCOPE_CHANGE`/blocker, update `spec.md`, then `plan.md` and `tasks.json`, mark affected tasks for re-execution, obtain user confirmation, and only then resume. Record the request and confirmation in audit events.
- Never bypass tests, lint, typecheck, security checks, contracts, or reviewer findings to force a green workflow.

## 7. Security and Production Safeguards

Enforce AuthN/AuthZ and input validation at every applicable state-changing or private-read boundary, plus injection safety, secret boundaries, and migration safety from the existing security rules. Autonomous execution may create release/staging artifacts and deploy staging only when `autonomy_policy.allow_staging_deploy` is true. `allow_production_merge` and `allow_production_deploy` are always false; production actions require explicit human-controlled processes outside this workflow. High-risk/payment work requires security review or Tech Lead confirmation according to policy.
