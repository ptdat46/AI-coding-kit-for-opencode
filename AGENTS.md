# AI-coding-kit-for-opencode — Global Contract

Core engineering, security, UI, and language rules live in `~/.config/opencode/rules/*.md`. Project-specific purpose, stack, verification commands, and visual tokens live in each project's root `AGENTS.md` and `DESIGN.md`.

## Communication Language
- Always follow `~/.config/opencode/rules/language.md` (and any per-project `Working Language` override in root `AGENTS.md`) for all user-facing Q&A, Gate summaries, plans, and explanations.
- Keep code identifiers, file paths, commands, and standard JSON worker output keys in English.

## Team Roster
### Software Delivery Team
- `tech-lead` (primary): Orchestrates software delivery pipeline state in `.workspace/runs/<run-id>/`, enforces Approval Gates, never edits source code.
- `explorer` (subagent): Read-only codebase mapper (`research.md`).
- `architect` (subagent): Authors `spec.md` (+ ADRs) and decomposes `plan.md`, `tasks.json`, `briefs/T-xx.md`.
- `ui-designer` (subagent): Owns `DESIGN.md` and feature `ui-spec.md`.
- `backend-dev` / `frontend-dev` (subagents): Implement 1 scoped task at a time from `briefs/T-xx.md`.
- `tester` (subagent): Independent verification runner with real command + exit-code evidence.
- `code-reviewer` (subagent): Fresh-context read-only quality gate.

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
