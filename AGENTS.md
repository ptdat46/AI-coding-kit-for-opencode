# AI-coding-kit-for-opencode — Global Contract

Multi-tool agent & workflow kit supporting **OpenCode**, **Claude Code**, **Codex**, and **Antigravity**. Core engineering, security, UI, and language rules live in `rules/*.md` (compiled into each tool's global rule file by the installer). Project-specific goals, design principles, empirical verification, mechanical commands, and visual tokens live in each project's root `AGENTS.md` and `DESIGN.md`.

## Mechanical Guardrails
- `npm run verify:fast` — fast syntax + unit test feedback loop (run after small edits).
- `npm run check` (`verify`) — full gate: syntax + unit tests + delivery contract validator + anti-cheating gate + all-tool installer dry-run.
- `scripts/check-scope.mjs` — enforces `allowed_paths` against `git diff` / `tasks.json`.
- `scripts/check-anti-cheating.mjs` — blocks skipped tests, bare typecheck/lint bypasses, `--no-verify`, and hardcoded secrets.
- Hook templates live in `templates/hooks/` (`antigravity-hooks.json`, `claude-settings-hooks.json`, `pre-commit.sh`).

## Communication Language
- Always follow `~/.config/opencode/rules/language.md` (and any per-project `Working Language` override in root `AGENTS.md`) for all user-facing Q&A, Gate summaries, plans, and explanations.
- Keep code identifiers, file paths, commands, and standard JSON worker output keys in English.

## Team Roster
### Software Delivery Team
- `product-manager` (primary): Entry point and workflow orchestrator; owns intake, risk classification, team selection, contract validation, DAG dispatch, state/audit events, retries, and human gates. Never implements application code or production merge/deploy.
- `business-analyst` (subagent): Produces user stories, business rules, use cases, edge cases, and acceptance criteria from PM intake.
- `solution-architect` (subagent; `architect` migration alias): Defines architecture boundaries, API/data contracts, data model, ADRs, and implementation decomposition.
- `tech-lead` (technical authority): Governs technical decisions, integration/coding standards, conflict resolution, security/integration quality gates, and final technical checks; does not replace PM orchestration.
- `ui-designer` (subagent): Owns `DESIGN.md`/`ui-spec.md`, user flows, component states, accessibility, responsive behavior, and design tokens; does not edit application source code.
- `backend-dev` / `frontend-dev` (subagents): Implement one scoped task at a time from `briefs/T-xx.md`, using approved contracts and only assigned `allowed_paths`.
- `devops-engineer` (subagent): Owns CI/CD, build/environment contracts, staging readiness, observability, rollback and release artifacts; never autonomous production deploy.
- `qa-engineer` (subagent; `tester` migration alias): Independently designs and executes tests, regression/E2E checks, and records real exit-code evidence; does not edit application source.
- `code-reviewer` (subagent): Fresh-context scope, security, engineering, UI consistency, and verification-evidence gate; does not edit source code.

All delivery roles are contract-first in both `manual` and `autonomous` modes: read and validate the same `input_artifacts` and dependencies, honor the same `allowed_paths`, write the same versioned output contract and artifacts, run the same `verification_cmd`, record the same verification evidence with real exit codes, and return the standard worker JSON. This parity means both modes use the same input_artifacts, same output contract, same verification_cmd, and same allowed_paths. Manual and autonomous therefore use the same verification and the same verification rules, including the same verification evidence or path constraints; neither mode may bypass coding/security checks, dependency validation, retry/escalation, or Gate 1/2/3 approval gates. Autonomous execution may orchestrate and stop at its documented states, but never merges or deploys production. PM may dispatch independent DAG workstreams in parallel only when paths/resource locks are safe; Tech Lead remains technical authority, not the workflow orchestrator.

### Web & Social Research Team
- `research-lead` (primary): Orchestrates `/research` runs in `.workspace/research/<run-id>/`, probes available web/social connectors with free fallback, confirms planned target websites with the user before collecting, and synthesizes evidence-backed reports.
- `web-collector` (subagent): Scoped parallel collector for one assigned web/social stream (`sources/<stream>.md`).
- `research-auditor` (subagent): Fresh-context deduplicator, credibility tagger (`Tier A/B/C`), and fact verifier (`audit.md`).

## Standard Worker Output Contract
Every subagent MUST end its final response with a fenced JSON block:

```json
{
  "agent": "<agent-id>",
  "task_id": "<T-xx | null>",
  "status": "DONE | FAILED | BLOCKED | NEEDS_INFO",
  "files_changed": [],
  "artifacts_written": [],
  "summary": "Max 3-5 concise lines describing what was done.",
  "verification": {
    "ran": false,
    "commands": [
      { "cmd": "<command>", "exit_code": 0, "excerpt": "<short output>" }
    ]
  },
  "risks": [],
  "questions": []
}
```
