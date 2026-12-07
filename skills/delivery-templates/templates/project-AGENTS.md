# Project: <Project Name>

## Product Purpose & Context
- **Problem & Goal**: <What problem this project solves and its core value>
- **Target Users & Roles**: <Primary personas, B2B/B2C/internal, user roles>
- **Core Scope (MVP)**: <3–5 main capabilities>
- **Non-Goals**: <Explicitly out of scope for now>
- **Key Constraints**: <Deployment target, auth/security, SEO, realtime, scale/budget>
- **Working Language**: <e.g., Tiếng Việt (vi) | English (en) — overrides global rules/language.md if set>

## Architecture & Tech Stack
- Architecture: <e.g., Monorepo / Modular Monolith / Fullstack Web / REST API>
- Backend: <language, framework, ORM, database>
- Frontend: <framework, styling, state management>
- Rationale: <Why this stack fits the product purpose & constraints>
- Key Directories:
  - `<path>`: <responsibility>

## Verification Commands (Source of Truth)
- Typecheck: `<cmd>`
- Lint: `<cmd>`
- Unit test (single file): `<cmd>`
- Full test suite: `<cmd>`
- Build: `<cmd>`

## Installed Project Skills
- <skill-id>: <source or purpose>

## Hard Project Rules
- Follow `DESIGN.md` at project root for all UI/layout work; never create one-off headers or bypass shared shells.
- All state-changing or private endpoints must enforce AuthN + AuthZ ownership checks.
- Never edit already-applied database migrations; always create a new migration.
- Never commit secrets or `.env` files.
- Keep diffs minimal and strictly within the active task brief's `allowed_paths`.
