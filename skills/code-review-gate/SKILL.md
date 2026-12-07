---
name: Code Review Gate
description: Fresh-context two-axis code review (Spec & Scope Fidelity + Engineering, Security & DESIGN.md Standards) with strict anti-nitpick convergence rules
---

# Code Review Gate (Two-Axis Audit)

Inspired by Matt Pocock's two-axis `code-review` + ECC's `code-reviewer` & `security-reviewer`. Use in `code-reviewer` with a **fresh context window**.

## Axis 1: Spec & Scope Fidelity
- Does the diff satisfy every Acceptance Criterion in `briefs/T-xx.md` and `spec.md`?
- Are all changed files strictly inside `allowed_paths`?
- Did `tester` run real commands and record `PASS` (exit code `0`) in `reports/test-T-xx.md`? (If missing or failed -> automatic `CHANGES_REQUESTED`.)

## Axis 2: Engineering, Security & UI Standards
Audit the diff against concrete, verifiable rules:
1. **Correctness & Edge Cases**: Null/empty paths, off-by-one, race conditions, unhandled rejections, silent failures (`catch {}` swallowing errors).
2. **Security & AuthZ**: Missing AuthN/AuthZ or ownership checks (IDOR), injection/XSS/SSRF, hardcoded secrets, sensitive fields leaked in responses/logs.
3. **Data Integrity**: Missing transactions, unsafe DB migrations, non-idempotent retries/webhooks.
4. **Design Smells (Only when material)**: Data clumps, primitive obsession on domain IDs/money, repeated switch cascades, dead code.
5. **UI Consistency (if frontend changed)**: Drift from `DESIGN.md` tokens/typography, duplicated/custom Header or Sidebar instead of canonical `AppShell`, missing `loading`/`empty`/`error` states.

## Citation & Convergence Discipline (Anti-Infinite-Loop)
- **Every `BLOCKING` finding MUST cite**: (a) exact `file:line`, (b) the violated spec AC, security rule, `DESIGN.md` rule, or concrete bug scenario, and (c) the expected fix.
- **No subjective nitpicks as `BLOCKING`**: Formatting, naming preferences, or style opinions already covered by linters go in `NON-BLOCKING` (or are omitted).
- **Treat findings as verifiable claims**: Never report a bug without reading the surrounding lines to confirm it is actually reachable.
- **Convergence rule**: On retry pass 2, verify that previous `BLOCKING` items are resolved and no new regressions were introduced; do not invent fresh stylistic objections to keep the loop spinning.
