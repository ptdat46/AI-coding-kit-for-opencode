---
description: Initialize a project with stack-aligned AGENTS.md, DESIGN.md, workspace setup, and recommended or user-supplied skills
agent: leader
---

Initialize this repository for the AI-coding-kit-for-opencode workflow.

Optional user context:
$ARGUMENTS

Follow these steps strictly:
1. Dispatch `explorer` to inspect the repository (or detect if it is a greenfield/empty repo) and report any existing stack, architecture, verification commands, `AGENTS.md`, or `DESIGN.md`.
2. Ask the user concise questions to confirm:
   - **Architecture & Tech Stack** (confirm detected stack or choose stack if greenfield).
   - **UI Design System (`DESIGN.md`)**: Does this project have a UI? If yes, ask whether to adapt a brand/style from `awesome-design-md` (user can name a brand or paste a URL) or define a custom style.
   - **Project Skills**: Propose 2-5 stack-relevant skills (e.g., framework patterns, ORM/DB conventions, testing/E2E) AND explicitly allow the user to paste URLs (HTTP skill catalog URL or raw `SKILL.md` / repo URL) for any skills they want installed into `.opencode/skills/` or `.opencode/opencode.jsonc`.
3. Wait for user confirmation before writing/overwriting existing `AGENTS.md` or `DESIGN.md`.
4. After approval:
   - Write/update root `AGENTS.md` using `delivery-templates/templates/project-AGENTS.md`.
   - If UI is needed, dispatch `ui-designer` to author root `DESIGN.md` using `delivery-templates/templates/DESIGN.md`.
   - Configure any approved project skills in `.opencode/opencode.jsonc` (using the `skills` array for URLs/paths) or `.opencode/skills/`.
   - Ensure `.workspace/runs/` exists and remind the user to add `.workspace/` to `.gitignore` if not already ignored.
