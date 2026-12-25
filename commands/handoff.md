---
description: Persist a contract-complete handoff for the active manual/autonomous delivery run
agent: product-manager
---

Prepare a clean handoff for the active delivery run.

Optional user notes to include:
$ARGUMENTS

Steps:
1. Read `.workspace/runs/latest.json`, `state.json`, `tasks.json`, `workflow-plan.json`, and current input/output contracts.
2. Write/update `.workspace/runs/<run-id>/handoff.md` using `delivery-templates/templates/handoff.md`, including mode, phase, status, current task, producer/consumers, contract version, artifact paths/checksums, real verification commands/exit codes, completed gates/tasks, exact blocker, retry evidence, scope-change state, risks/questions, and 2–3 next-step options.
3. If a contract mismatch, failed verification, review blocker, or retry limit caused the stop, preserve the exact evidence and do not weaken the contract or permissions. Mark `BLOCKED` after two retries and append an `ESCALATED` audit event.
4. Update `state.json` (`updated_at`, `last_event`, status/blockers as applicable) and append a handoff audit event. Do not edit application source, expand `allowed_paths`, merge production, or deploy production.
5. Confirm the state is persisted. `/resume` may continue only after validating contracts and, where required, receiving user approval for a gate or scope change.
