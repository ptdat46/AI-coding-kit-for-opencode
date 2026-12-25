---
name: Delivery Templates
description: Standard templates for project AGENTS.md, DESIGN.md, specs, plans, tasks.json, task briefs, worker reports, handoffs, and ADRs
---

# Delivery Templates

Load the exact template file from `templates/` inside this skill directory when creating artifacts. Do not invent ad-hoc formats. Templates are contract-first: every produced artifact must identify its version, producer, intended consumers, required inputs/outputs, allowed paths, quality checks, verification evidence, risks, questions, and blocking issues where applicable.

## Artifact Manifest and Consumer Validation

For every role handoff, create a versioned manifest following `templates/contract.schema.json`. The producer owns the manifest and records the artifact `path`, `type`, `required` flag, SHA-256, status, verification commands with exit codes, and blockers. The consumer must validate the manifest, dependency status, producer/consumer relationship, required artifact presence, freshness/checksum, and schema before use; missing or stale inputs block dispatch. Work-item plans must use the DAG fields in `templates/tasks.schema.json`: `depends_on`, `input_artifacts`, `output_artifacts`, `parallel_group`, `allowed_paths`, `verification_cmd`, `risk_level`, `retry_count`, and `max_retries` (maximum 2).

## Role Contract Matrix

The delivery team uses these public roles. Applicable workflow boundaries require AuthN/AuthZ and input validation, in addition to the project's existing injection, secret, and data-integrity rules. The delivery team uses these public roles: `product-manager` (intake and DAG orchestration), `business-analyst` (requirements and acceptance criteria), `solution-architect` (architecture and API/data contracts), `tech-lead` (technical authority and quality gate), `ui-designer` (UX/UI specification), `backend-dev` (backend implementation), `frontend-dev` (UI implementation), `devops-engineer` (CI/CD and release readiness), `qa-engineer` (independent verification), and `code-reviewer` (fresh-context review). Each role reads its `input_artifacts`, validates input contracts, writes only assigned `allowed_paths`, and returns the standard worker JSON. `manual` invocation and `autonomous` PM orchestration use the same contract and verification rules. Both modes use the same `input_artifacts`, dependency validation, output contract, `verification_cmd`, and verification evidence with real exit codes, and both honor the same `allowed_paths`. The required parity contract therefore uses the same input_artifacts, same output contract, same verification_cmd, and same allowed_paths for both modes. This is the required parity contract: `manual` and `autonomous` use the same verification, the same verification rules, and the same verification evidence or path constraints; neither mode may bypass security, coding, contract, retry/escalation, or approval-gate checks. Autonomous execution retains its production restriction and cannot merge or deploy production.

Independent tasks may share a `parallel_group` only when `allowed_paths` and resource locks do not overlap. Parallel safety rejects allowed-path overlap by exact match, nested path-prefix match (either path contains the other), or glob match; PM records the dispatch decision and serializes conflicts. Contract mismatch, unresolved ambiguity, policy risk, or retry exhaustion escalates to `BLOCKED`/`NEEDS_INFO` rather than weakening a template or bypassing a check. Each task uses `retry_count` and `max_retries`, with `max_retries <= 2`; exhaustion requires escalation rather than another retry.

| Phase / Artifact | Template Path |
| --- | --- |
| Project root rules | `templates/project-AGENTS.md` |
| Project UI Design System (9-section Stitch/awesome-design-md) | `templates/DESIGN.md` |
| Technical Specification | `templates/spec.md` |
| Feature UI Spec | `templates/ui-spec.md` |
| Implementation Plan | `templates/plan.md` |
| Tasks JSON Schema | `templates/tasks.schema.json` |
| Self-contained Task Brief | `templates/task-brief.md` |
| Implementation Report | `templates/impl-report.md` |
| Verification / Test Report | `templates/test-report.md` |
| Code Review Report | `templates/review-report.md` |
| Handoff / Escalation File | `templates/handoff.md` |
| Architectural Decision Record | `templates/adr.md` |
