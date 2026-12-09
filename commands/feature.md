---
description: Start a new feature delivery pipeline (Intake -> Research -> UI Design & Spec -> Approval Gate 1)
agent: tech-lead
---

Start a new feature delivery run for:

$ARGUMENTS

Follow the pipeline strictly:
1. Check if root `AGENTS.md` (with Product Purpose & Tech Stack) exists. If missing, either suggest running `/init-project` first or run a brief project-purpose Q&A (`grill-before-spec`) before designing or coding so architecture and UI decisions align with the project's real goal.
2. Create `.workspace/runs/<YYYY-MM-DD-slug>/`, update `.workspace/runs/latest.json`, write `intake.md` and initial `state.json`.
3. Load `grill-before-spec`: if critical business purpose, user flow, or technical requirements are ambiguous, ask concise closed-ended questions with recommended defaults (in the configured working language) before proceeding.
4. Dispatch `explorer` to inspect the codebase and write `research.md`.
5. If the feature touches UI and `DESIGN.md` exists (or needs updates), dispatch `ui-designer` to write `ui-spec.md` (and propose any `DESIGN.md` updates).
6. Dispatch `architect` in SPEC mode to write `spec.md` (and an ADR in `docs/adr/` if a major architectural trade-off is introduced).
7. Update `state.json` to `phase: "SPEC", status: "WAITING_APPROVAL"`.
8. **STOP at Approval Gate 1.** Present a concise summary of `spec.md` (and `ui-spec.md` if created) with any open questions in the configured working language, and wait for explicit user approval before running `/plan`.
