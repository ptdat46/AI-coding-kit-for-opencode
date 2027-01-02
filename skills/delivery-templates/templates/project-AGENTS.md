# Project: <Project Name>

## 1. Project Goals & Done Criteria
- **Problem & Goal**: <What real business/user problem this solves and its core value>
- **Target Users & Roles**: <Primary personas, B2B/B2C/internal, user roles>
- **Core Scope (MVP)**: <3–5 main capabilities>
- **Non-Goals (Out of Scope)**: <Explicitly what NOT to build now>
- **Done Criteria**: <Measurable outcomes that define "done" for features/releases>
- **Key Constraints**: <Deployment target, auth/security, SEO, realtime, scale/budget>
- **Working Language**: <e.g., Tiếng Việt (vi) | English (en) — overrides global rules/language.md if set>

## 2. Design Principles (Trade-offs)
*(When two working solutions exist, which one should the agent choose?)*
- **Simplicity vs. Optimization**: <e.g., Prefer readability and straightforward code over premature optimization>
- **Dependency Policy**: <e.g., Reuse stdlib/existing deps; ask before adding new third-party libraries>
- **Error-Handling Philosophy**: <e.g., Fail fast at boundaries; return typed/structured errors; never swallow exceptions>
- **Architecture Boundaries**: <e.g., UI -> hooks/service -> API -> domain -> repository; never import DB inside UI>

## 3. Empirical Verification (Measure, Don't Guess)
*(How the agent measures real behavior instead of assuming)*
- **Logs / Runtime Checks**: <Command or URL to inspect real logs / health checks>
- **API / Contract Check**: <How to call/verify real endpoints locally>
- **UI / Browser Check**: <Local dev URL and key flows to verify visually or via E2E>
- **Performance / Bundle / Query**: <Benchmark, bundle analyzer, or DB EXPLAIN command if applicable>

## 4. Mechanical Guardrails & Verification Commands
*(Single source of truth — run `verify_fast` after every small edit; `verify_full` before DONE)*
- **verify_fast (< 10s)**: `<cmd combining fast typecheck + lint + affected unit tests>`
- **verify_full**: `<cmd combining strict typecheck + arch lint + full test suite + build>`
- **Typecheck (strict)**: `<cmd>`
- **Lint / Architecture boundaries**: `<cmd>`
- **Unit test (single file)**: `<cmd>`
- **Scope check**: `node scripts/check-scope.mjs --tasks .workspace/runs/<run-id>/tasks.json --task <T-xx>`
- **Anti-cheating check**: `node scripts/check-anti-cheating.mjs --staged`

## Architecture & Tech Stack
- Architecture: <e.g., Monorepo / Modular Monolith / Fullstack Web / REST API>
- Backend: <language, framework, ORM, database>
- Frontend: <framework, styling, state management>
- Rationale: <Why this stack fits the product purpose & constraints>
- Key Directories:
  - `<path>`: <responsibility>

## Installed Project Skills
- <skill-id>: <source or purpose>

## Hard Project Rules
- Follow `DESIGN.md` at project root for all UI/layout work; never create one-off headers or bypass shared shells.
- All state-changing or private endpoints must enforce AuthN + AuthZ ownership checks.
- Never edit already-applied database migrations; always create a new migration.
- Never commit secrets or `.env` files.
- Keep diffs minimal and strictly within the active task brief's `allowed_paths`.
