---
name: TDD Workflow
description: Vertical-slice RED-GREEN-REFACTOR test-driven development at clean public seams for backend-dev and frontend-dev
---

# TDD Workflow (Vertical Slices)

Inspired by Matt Pocock's `tdd` skill and ECC's `tdd-workflow`. Use when implementing features or bugfixes in `backend-dev` and `frontend-dev`.

## 1. Core Loop: One Vertical Slice at a Time
Do NOT write all tests for the whole feature upfront and then all implementation code (horizontal slicing). Instead, iterate one behavior at a time:

1. **RED**: Write ONE focused test for a single Acceptance Criterion or edge case at the public seam. Run the test command and **observe it fail for the expected reason**.
2. **GREEN**: Write the minimum production code needed to make that test pass. Do not anticipate future slices.
3. **REFACTOR**: Clean up duplication or naming while keeping all tests green.
4. Repeat for the next behavior (validation error, authz denial, idempotency, UI error/empty state).

## 2. Testing Good Practices
- **Test behavior, not internals**: Assert on public outputs, HTTP responses, DB state, or rendered user-visible UI—not private helper calls or internal state shape.
- **Mock only true external boundaries**: Mock third-party APIs (Stripe, email, clock) at the boundary; avoid mocking your own internal modules unnecessarily.
- **Keep tests deterministic**: No real network calls, no sleep-based timing flakes, no shared mutable state across tests.
- **Never cheat**: Never delete, `.skip`, or loosen an assertion just to turn a failing test green.
