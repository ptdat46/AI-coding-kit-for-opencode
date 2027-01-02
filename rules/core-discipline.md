# Rule: Core Engineering Discipline

1. **Artifact-first state**: Persist pipeline progress in `.workspace/runs/<run-id>/` (`state.json`, `tasks.json`, `spec.md`, `plan.md`, `reports/`, `handoff.md`), never only in chat history. `state.json` must conform to the delivery state schema.
2. **Mechanical-first verification**: Rely on automated gates (`verify_fast`, `verify_full`, `check-scope.mjs`, `check-anti-cheating.mjs`, strict typecheck, and architecture lint) rather than prose reminders. Run `verify_fast` after every small edit and `verify_full` before reporting `DONE`.
3. **Tech-stack agnostic**: Never assume a language, framework, or package manager. Read the project's `AGENTS.md` and actual config files first.
4. **Minimal, scoped diffs**: Touch only paths explicitly allowed by the active task brief (`allowed_paths`). No opportunistic refactors, no unrequested features, no leftover debug logs.
5. **Evidence over claims**: Never report `PASS` or `DONE` without running real verification commands and recording exit code `0` with concise output.
6. **No infinite loops**: Track `retry_count` and `max_retries` (`<= 2` per task). Avoid endless review-fix cycles on subjective nitpicks; escalate with evidence and `handoff.md` after exhaustion.
7. **Cite facts, don't guess**: Every file path, symbol, command, or review finding must come from direct file reads or tool output.
8. **Contract-first dispatch**: Before dispatch, validate completed dependencies, input artifact existence/freshness, versioned producer/consumer contracts, verification evidence, blocking issues, and `allowed_paths`. Reject malformed, stale, or conflicting contracts.
9. **Parallel safety**: Dispatch independent tasks in parallel only when their `allowed_paths` and `resource_locks` do not overlap (exact path, nested prefix, or glob). Serialize conflicting work and log dispatch decisions.
10. **Security boundary**: Enforce AuthN/AuthZ and input validation at every state-changing or private-read boundary, alongside injection, secret, and data-integrity safeguards.
11. **Autonomy boundary**: `manual` and `autonomous` modes share full parity—same `input_artifacts`, dependency validation, output contract, `verification_cmd`, exit-code evidence, `allowed_paths`, retry cap, and Gate 1/2/3 approvals. Autonomous runs may stop at `READY_FOR_REVIEW`, `BLOCKED`, or `NEEDS_INFO`, and never merge or deploy production.
12. **Auditability and scope change**: Record structured audit events for phase/task transitions (`PHASE_CHANGED`, `TASK_STATUS_CHANGED`), dispatch, contract validation, approval, retry, blocker, escalation, scope change, and stop events. For scope changes, update `spec.md` → `plan.md` → `tasks.json` and obtain user confirmation before resuming.
