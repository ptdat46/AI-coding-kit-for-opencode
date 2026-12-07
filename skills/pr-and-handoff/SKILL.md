---
name: PR and Handoff
description: Crisp PR descriptions with Merge Danger assessment (one-way vs two-way door, blast radius), compact visual diagrams, and lossless session handoffs
---

# PR & Handoff Standards

Inspired by Matt Pocock's `pr` skill and ECC's session persistence workflow. Use at **Gate 3 (Final Diff / PR)** and during `/handoff`.

## 1. PR Description Format (`summary.md` / `pr-description.md`)
Keep prose brief, skip preambles, and use the project's domain vocabulary:

```markdown
## Summary
- <1-3 bullets of what changed and why>

## Architecture / Flow (pick the smallest helpful view)
<Shallow file tree, call tree, component tree, or short Mermaid sequence diagram>

## Evidence
- **Before**: <previous behavior or failing check>
- **After**: <verified behavior + exact test/lint/typecheck commands & exit codes>

## Merge Danger
- **Door**: `Two-way` (easy to revert) | `One-way` (DB migration, public contract, data backfill)
- **Blast Radius**: `<single-component | single-module | cross-service | schema-wide>`
- **Rollback Plan**: <1-2 lines if One-way or risky>
```

## 2. Session Handoff Format (`handoff.md`)
When pausing, switching models, or escalating after max retries:
- State exact `run_id`, `phase`, `status`, and `current_task_id`.
- List what is **already verified and done** so the next session never redoes it.
- State the **exact blocker or open decision** with 2–3 concrete options.
- End with the exact resume command (`/resume` or `/task <T-xx>`).
