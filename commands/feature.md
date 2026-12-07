---
description: Start a new feature delivery pipeline (Intake -> Research -> UI Design & Spec -> Approval Gate 1)
agent: leader
---

Start a new feature delivery run for:

$ARGUMENTS

Follow the pipeline strictly:
1. Create `.workspace/runs/<YYYY-MM-DD-slug>/`, update `.workspace/runs/latest.json`, write `intake.md` and initial `state.json`.
2. If critical business requirements are ambiguous, ask concise closed-ended questions with recommended defaults before proceeding.
3. Dispatch `explorer` to inspect the codebase and write `research.md`.
4. If the feature touches UI and `DESIGN.md` exists (or needs updates), dispatch `ui-designer` to write `ui-spec.md` (and propose any `DESIGN.md` updates).
5. Dispatch `architect` in SPEC mode to write `spec.md` (and an ADR in `docs/adr/` if a major architectural trade-off is introduced).
6. Update `state.json` to `phase: "SPEC", status: "WAITING_APPROVAL"`.
7. **STOP at Approval Gate 1.** Present a concise summary of `spec.md` (and `ui-spec.md` if created) with any open questions, and wait for explicit user approval before running `/plan`.
