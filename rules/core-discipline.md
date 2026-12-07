# Rule: Core Engineering Discipline

1. **Artifact-first state**: Persist pipeline progress in `.workspace/runs/<run-id>/` (`state.json`, `tasks.json`, `spec.md`, `plan.md`, `reports/`, `handoff.md`), never only in chat history.
2. **Tech-stack agnostic**: Never assume a language, framework, or package manager. Read the project's `AGENTS.md` and actual config files first.
3. **Minimal, scoped diffs**: Touch only paths explicitly allowed by the active task brief (`allowed_paths`). No opportunistic refactors, no unrequested features, no leftover debug logs.
4. **Evidence over claims**: Never report `PASS` or `DONE` without running real verification commands and recording exit code `0` with concise output.
5. **No infinite loops**: Respect the max-2-retry limit per task and avoid endless review-fix cycles on subjective nitpicks. Escalate with `handoff.md` when blocked.
6. **Cite facts, don't guess**: Every file path, symbol, command, or review finding must come from direct file reads or tool output.
