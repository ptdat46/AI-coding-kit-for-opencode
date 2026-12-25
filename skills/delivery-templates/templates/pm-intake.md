# PM Intake

- Run ID: `<run-id>`
- Intake ID: `<intake-id>`
- Received At: `<ISO-8601 timestamp>`
- Status: `INTAKE | ANALYSIS | NEEDS_INFO | BLOCKED | READY_FOR_REVIEW`

## User Prompt Summary
<Concise summary without secrets, credentials, or raw auth headers.>

## Goal and Success Criteria
- Goal: <user outcome>
- Success criteria:
  - <measurable criterion>

## Scope
### In Scope
- <item>

### Out of Scope
- Production merge and production deploy are always out of scope for autonomous mode.
- <item>

## Risk Classification
- Risk level: `low | medium | high | critical`
- Rationale: <evidence-based classification>
- Required controls: <Tech Lead/security review, staging, rollback, or other controls>

## Proposed Team
| Role | Responsibility | Input Artifacts | Output Artifacts |
| --- | --- | --- | --- |
| `<role>` | <responsibility> | `<path>` | `<path>` |

## Workflow and Dependencies
- Mode: `autonomous | manual`
- Dependency constraints: Dispatch only after all `depends_on` tasks are `DONE` and input contracts are valid.
- Parallelism: Tasks may share a `parallel_group` only when their write paths/resources do not overlap.
- Retry policy: Maximum `2` retries per task; retry failures become `BLOCKED` with evidence.

## Contract and Path Safety
- Every handoff uses a versioned artifact contract.
- PM may not grant permissions beyond task `allowed_paths`.
- Missing, stale, or invalid artifacts block consumer dispatch.

## Autonomous Policy
- Allowed terminal states: `READY_FOR_REVIEW`, `BLOCKED`, `NEEDS_INFO`.
- Autonomous execution may create release/staging artifacts but must never merge to or deploy production.
- Gate 3 remains a human approval gate and is not production authorization.

## Questions and Decisions
- Questions requiring user input: <closed-ended questions or `None`>
- Assumptions: <explicit assumptions>

## Audit Notes
- Verification commands and exit codes: <record factual evidence>
- Blockers: <None or list>
