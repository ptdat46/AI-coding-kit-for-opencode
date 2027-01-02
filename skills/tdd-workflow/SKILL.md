---
name: TDD Workflow
description: Extreme Shift Left vertical-slice RED-GREEN-REFACTOR test-driven development with fast (<10s) local feedback loops and spec/test-first gating
---

# TDD Workflow (Extreme Shift Left + Vertical Slices)

Use when planning and implementing features or bugfixes in `backend-dev` and `frontend-dev`.

## 1. Extreme Shift Left (Fast Feedback Loop)
AI agents iterate in a tight **Edit → Run → Read Error → Fix** loop.
- Keep unit/integration tests lightweight and **fast (< 10 seconds)** so `verify_fast` runs after every small change.
- **Spec/Test-first at Gate 2**: When risk is medium/high, draft or agree on the key failing test cases alongside `plan.md` / `briefs/T-xx.md` so the expected behavior is locked before implementation begins.

## 2. Core Loop: One Vertical Slice at a Time
Iterate one behavior at a time instead of writing every test upfront and then all implementation code:

1. **RED**: Write ONE focused test for a single Acceptance Criterion or edge case at the public seam. Run the single-file test command and **observe it fail for the expected reason**.
2. **GREEN**: Write the minimum production code needed to make that test pass. Do not anticipate future slices.
3. **REFACTOR**: Clean up duplication or naming, then run `verify_fast` to confirm green status.
4. Repeat for the next behavior (validation error, authz denial, idempotency, UI error/empty state).

## 3. Testing Good Practices
- **Test behavior, not internals**: Assert on public outputs, HTTP responses, DB state, or rendered user-visible UI—not private helper calls or internal state shape.
- **Mock only true external boundaries**: Mock third-party APIs (payments, email, clock) at the boundary; avoid mocking your own internal modules unnecessarily.
- **Keep tests deterministic**: No real network calls, no sleep-based timing flakes, no shared mutable state across tests.
- **Never cheat**: Never delete, `.skip`, or loosen an assertion just to turn a failing test green (enforced mechanically by `check-anti-cheating.mjs`).
