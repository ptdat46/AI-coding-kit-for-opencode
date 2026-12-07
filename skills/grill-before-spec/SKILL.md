---
name: Grill Before Spec
description: Structured requirements interrogation and test-seam discovery before authoring spec.md, preventing vague specs and mid-build rework
---

# Grill Before Spec

Inspired by Matt Pocock's `grill-me` and `to-spec` workflows. Use during `INTAKE` and `SPEC` before locking `spec.md`.

## 1. When to Grill vs. When to Proceed
- If the request is crystal clear and low-risk, do NOT over-interview—state your assumptions explicitly in `spec.md` and proceed to Gate 1.
- If the request has unresolved branches (auth/ownership rules, data model trade-offs, failure/retry behavior, UI flow, or scope boundaries), ask **3–6 sharp, closed-ended questions** first.

## 2. How to Ask Good Questions
- Resolve one decision per question; always provide a **recommended default** so the user can reply "accept all defaults".
- If a question can be answered by reading the codebase, answer it via `explorer` instead of asking the user.
- Explicitly propose **Non-Goals** to confirm what is OUT of scope.

## 3. Spec Quality Rules (Before Gate 1)
1. **Use domain vocabulary**: Match exact entity names from the repo (or `GLOSSARY.md` if present).
2. **Design for test seams**: Identify the **highest, cleanest seam** to test behavior (e.g., service boundary or API route with mocked external PSP) rather than testing private implementation details. Prefer existing test seams over inventing new ones.
3. **Contract over code**: Specify schemas, state transitions, error codes, authz rules, and invariants—avoid pasting fragile implementation code snippets into `spec.md`.
4. **Numbered, falsifiable ACs**: Every Acceptance Criterion must be verifiable by an automated test or concrete observation.
