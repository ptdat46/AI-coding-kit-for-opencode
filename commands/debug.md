---
description: Investigate and fix a bug via Explorer -> scoped Dev -> Tester -> Code Reviewer with regression test
agent: product-manager
---

Investigate and fix the following issue:

$ARGUMENTS

Follow this disciplined debugging workflow:
1. Dispatch `explorer` to locate the relevant code path, identify the root cause, and check existing tests.
2. If the fix requires an architectural or API/DB contract change, STOP and ask the user before editing code.
3. Write a concise bug brief (`.workspace/runs/<run-id>/briefs/BUG-01.md` or create a new bug run folder) with `allowed_paths`, reproduction test requirement, and `verification_cmd`.
4. Dispatch `backend-dev` or `frontend-dev` (matching the affected layer) to add a failing regression test first and implement the minimal fix.
5. Dispatch `qa-engineer` to verify the regression test and relevant suite pass with exit code `0`.
6. Dispatch `code-reviewer` to verify scope discipline and no regressions.
7. Apply the standard max-2-retry rule; escalate with `handoff.md` if blocked.
