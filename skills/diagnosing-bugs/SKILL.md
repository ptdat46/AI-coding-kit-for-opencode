---
name: Diagnosing Bugs
description: Disciplined root-cause diagnosis loop (reproduce -> minimize -> hypothesize -> instrument -> minimal fix -> regression test)
---

# Diagnosing Bugs

Inspired by Matt Pocock's `diagnosing-bugs` skill. Use during `/debug` or when a verification failure is non-obvious.

## Strict 6-Step Loop
1. **Reproduce (Build a Red Feedback Loop)**: Run the smallest command or test that reliably triggers the bug. Do NOT edit production code before you can reproduce the failure (or prove why it cannot be reproduced locally).
2. **Minimize**: Narrow the failing case to the smallest input, file, or call path that still fails.
3. **Hypothesize**: State 1–2 concrete hypotheses about the root cause based on actual code read (never shotgun-edit random lines).
4. **Verify / Instrument**: Confirm the root cause with a targeted test, log, or trace before writing the fix.
5. **Minimal Fix**: Fix the root cause with the smallest diff possible inside `allowed_paths`. Do not refactor surrounding code.
6. **Regression Test**: Keep the failing test from step 1 (now passing) in the test suite so the bug cannot silently return, then run the full relevant verification command.

## Escalation Rule
- If the true root cause requires an API/DB contract change or architectural redesign, STOP and return `status: "BLOCKED"` to `tech-lead` so the user can approve the design change first.
