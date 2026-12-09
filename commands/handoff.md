---
description: Save current run state and write handoff.md so work can safely resume in another session or model
agent: tech-lead
---

Prepare a clean handoff for the active delivery run.

Optional user notes to include:
$ARGUMENTS

Steps:
1. Read `.workspace/runs/latest.json`, `state.json`, and `tasks.json`.
2. Write/update `.workspace/runs/<run-id>/handoff.md` using `delivery-templates/templates/handoff.md` capturing: completed work, exact current point/blocker, open decisions, and next command.
3. Update `state.json` (`updated_at` and `last_event`).
4. Confirm to the user that state is persisted on disk and can be resumed anytime with `/resume`.
