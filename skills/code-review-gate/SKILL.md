---
name: Code Review Gate
description: Fresh-context code review focused on mechanical gate proof plus the 3 high-value human review questions (architecture/over-engineering, test authenticity, security & edge cases)
---

# Code Review Gate (Mechanical Proof + 3 High-Value Checks)

Use in `code-reviewer` with a **fresh context window**. Let typecheckers, linters, and automated gates handle syntax and style—focus human-equivalent review strictly on what machines cannot catch.

## Prerequisite: Mechanical Gates Passed
- Confirm `reports/test-T-xx.md` records real exit code `0` for `verify_fast`/`verify_full`, `check-scope.mjs` (all changed files inside `allowed_paths`), and `check-anti-cheating.mjs` (no skipped tests, bare disables, or leaked secrets).
- Missing or failed mechanical verification → automatic `CHANGES_REQUESTED`.
- Confirm every Acceptance Criterion in `briefs/T-xx.md` and `spec.md` is addressed.

## Do NOT Review Syntax or Style
Skip formatting, indentation, import ordering, semicolons, or subjective naming preferences already handled by automated formatters/linters.

## The 3 High-Value Review Questions
1. **Over-engineering & Architecture Fidelity**:
   - Is the solution unnecessarily complex, introducing speculative abstractions, extra dependencies, or redundant layers?
   - Does it respect module/architecture boundaries (no UI calling DB directly, no leaking internal types across public seams)?
2. **Test Authenticity**:
   - Do tests genuinely verify real behavior, edge cases, and Acceptance Criteria?
   - Watch for superficial assertions, over-mocked internal modules, tautological tests, or tests loosened just to pass.
3. **Security & Edge Cases**:
   - Missing AuthN/AuthZ or ownership checks (IDOR), injection/XSS/SSRF, hardcoded secrets, leaked PII/tokens in logs or responses.
   - Null/empty inputs, off-by-one errors, race conditions, unhandled rejections, silent `catch {}`, missing DB transactions, or non-idempotent retries/webhooks.

## UI Consistency (Only when frontend changed)
- Drift from `DESIGN.md` tokens/typography, duplicated/custom Header or Sidebar instead of canonical `AppShell`, missing `default`/`loading`/`empty`/`error`/`disabled` states.

## Citation & Convergence Discipline (Anti-Infinite-Loop)
- **Every `BLOCKING` finding MUST cite**: (a) exact `file:line`, (b) the violated AC, security rule, `DESIGN.md` rule, or concrete bug scenario, and (c) the expected fix.
- **No subjective nitpicks as `BLOCKING`**: Non-blocking suggestions go in `NON-BLOCKING` (or are omitted).
- **Treat findings as verifiable claims**: Read surrounding lines to confirm reachability before flagging.
- **Convergence rule**: On retry pass 2, verify previous `BLOCKING` items are resolved and no new regressions appeared; do not invent fresh stylistic objections.
