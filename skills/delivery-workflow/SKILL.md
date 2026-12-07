---
name: Delivery Workflow
description: End-to-end Orchestrator-Worker pipeline state machine, approval gates, scope-change protocol, bounded retries, and handoff/resume rules
---

# Delivery Workflow (Pipeline State Machine)

Use this skill when orchestrating a feature or bugfix run via `.workspace/runs/<run-id>/`.

## 1. Phase Sequence
```text
INTAKE -> RESEARCH -> [UI DESIGN if UI] & SPEC -> (GATE 1: Human approves Spec)
  -> PLAN -> (GATE 2: Human approves Plan)
  -> TASK LOOP [Dev -> Tester -> Code Reviewer] (max 2 retries/task)
  -> FINAL VERIFICATION -> (GATE 3: Human approves Diff/PR) -> DONE
```

## 2. State Persistence (`state.json` + `latest.json`)
- `.workspace/runs/latest.json` stores `{ "active_run_id": "<YYYY-MM-DD-slug>" }`.
- `state.json` tracks: `run_id`, `feature_title`, `branch`, `phase`, `status` (`IN_PROGRESS | WAITING_APPROVAL | BLOCKED | DONE`), `approvals` (`spec`, `plan`, `pr`), `current_task_id`, `retry_policy` (`max_retries_per_task: 2`), `task_retries`, `last_event`, `updated_at`.
- Update `state.json` at every phase/task transition so `/resume` works across fresh sessions or model switches.

## 3. Worker Isolation Rules
- Never forward raw chat transcripts to subagents.
- Pass only artifact paths (`spec.md`, `ui-spec.md`, `briefs/T-xx.md`, `DESIGN.md`, `AGENTS.md`).
- Require every worker to return the standard JSON worker output block.

## 4. Handling Failures, Ambiguity & Scope Changes
- **Ambiguity (`NEEDS_INFO`)**: Stop immediately. Present closed-ended questions with recommended defaults to the user.
- **Verification or Review Failure**:
  1. Increment `task_retries[task_id]`.
  2. If `<= 2`, distill ONLY the exact failing command/error or `BLOCKING` review items into `## Fix Context` inside `briefs/T-xx.md` and re-run `Dev -> Tester -> Code Reviewer`.
  3. If `> 2`, mark task `BLOCKED`, write `handoff.md` with what was tried + 2-3 concrete options, and escalate to the user.
- **Mid-run Scope Change**: Never patch code ad-hoc. Update `spec.md` -> update `plan.md` & `tasks.json` -> mark affected tasks for re-execution -> get quick user confirmation before resuming.
