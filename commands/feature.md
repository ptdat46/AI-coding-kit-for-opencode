---
description: Start a contract-first feature delivery run in manual or autonomous mode (PM intake -> Gate 1)
agent: product-manager
---

Start a new feature delivery run for:

$ARGUMENTS

Follow the pipeline strictly:
1. Parse an explicit `mode` (`manual` or `autonomous`) from the request; default to `manual` when absent. Persist it in `state.json`, `intake.md`, and `workflow-plan.json`. Never invent a permission or override `allowed_paths`.
2. Check root `AGENTS.md`. If missing, suggest `/init-project` or run `grill-before-spec` before design or coding.
3. Create `.workspace/runs/<YYYY-MM-DD-slug>/`, update `.workspace/runs/latest.json`, and write `intake.md` plus initial `state.json` with phase, approvals, autonomy policy, retry policy, active work items, and audit events.
4. Load `grill-before-spec` for ambiguous purpose, user flow, constraints, or risk. In either mode, stop with `NEEDS_INFO` and closed-ended questions when a policy decision is required.
5. Select only the named roles required by the feature and record role, owner, dependencies, `input_artifacts`, `output_artifacts`, `allowed_paths`, `verification_cmd`, risk, and resource locks in `team-selection.json`/`workflow-plan.json`.
6. Dispatch `business-analyst`, `solution-architect`, and `ui-designer` only through validated artifact paths when their dependencies are `DONE`; independent work may be parallel only when write paths and resource locks are disjoint. Tech Lead is a technical authority/gate, not the workflow orchestrator.
7. Every handoff is a versioned contract (`contract_version`, producer, consumers, status, artifacts, verification, risks, questions, blocking_issues). PM must delegate checksum calculation and command-based verification to `qa-engineer` for artifacts produced by roles without shell access, including its own intake, before publishing a DONE contract. QA receives only the precise artifact paths and approved verification scope, computes SHA-256 from actual file bytes, and records real exit codes. PM assembles the manifest from that evidence; never invent hashes or claim verification without evidence. Reject missing, stale, malformed, or conflicting contracts and append an audit event. Stop if QA cannot perform verification.
8. Write `state.json` transitions and audit events for intake, dispatch, contract validation, phase changes, blockers, approvals, retries, and stops. Preserve Gate 1/2/3; Gate 3 is never production approval.
9. In `autonomous`, continue only while contracts, dependencies, gates, and policy are satisfied; stop at `READY_FOR_REVIEW`, `BLOCKED`, or `NEEDS_INFO`. In `manual`, the user may select a phase/role, but cannot bypass contracts, security, verification, gates, or path restrictions.
10. Update `state.json` to `phase: "ANALYSIS"` or `"ARCHITECTURE"`, status `WAITING_APPROVAL`, only once requirements, architecture and their verification evidence are complete. If permission is denied or verification cannot run, record an open blocker, set phase/status to `BLOCKED`, and explain the required user action. Never label a pending or interrupted QA dispatch as complete. Present a concise summary and wait for explicit user approval before `/plan`.
