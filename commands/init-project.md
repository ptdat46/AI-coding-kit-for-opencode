---
description: Initialize a project with product discovery Q&A, 3-context AGENTS.md, mechanical guardrails (verify_fast/verify_full, strict types, arch lint), DESIGN.md, and multi-tool setup
agent: product-manager
---

Initialize this repository for the AI-coding-kit workflow (compatible with OpenCode, Claude Code, Codex, and Antigravity).

Optional user context:
$ARGUMENTS

Always conduct all Q&A and summaries in the configured working language (`rules/language.md`).

Follow these steps strictly:
1. Dispatch `explorer` to inspect the repository (or detect if it is a greenfield/empty repo) and report any existing stack, architecture, strictness settings, verification commands, `AGENTS.md`, or `DESIGN.md`.
2. **Phase A — Project Discovery Q&A (before proposing tech stack, guardrails, or design)**:
   Load `grill-before-spec` and ask concise, structured questions (skip anything already answered in `$ARGUMENTS` or evident from the repo):
   - **Goals & Done Criteria (Mục tiêu & Tiêu chí xong)**: Dự án giải quyết vấn đề gì? Đối tượng người dùng? 3–5 tính năng MVP và Non-Goals? Đo lường "xong" bằng gì?
   - **Constraints & Scale**: Bảo mật/auth, SEO, realtime, hiệu năng, hạ tầng deploy (VPS, Vercel, Docker, self-host...)?
   - **Design Principles (Nguyên tắc trade-off)**: Khi có 2 cách đều chạy đúng thì ưu tiên gì (dễ đọc > tối ưu sớm, hạn chế thư viện ngoài, triết lý xử lý lỗi, ranh giới module)?
   - **Empirical Verification (Kiểm chứng thực tế)**: Có cần benchmark, đo bundle size, check query time, xem log thực tế hay kiểm tra trên trình duyệt/API không?
   - **Brand Vibe & UI Direction**: Dự án có UI không? Phong cách mong muốn là gì?
   - **Working Language & AI Tools**: Ngôn ngữ mặc định hay override riêng? Đang dùng tool nào (OpenCode / Claude Code / Codex / Antigravity)?
3. **Phase B — Environment Scaffolding Proposal & Confirmation**:
   Based on the user's answers (and existing repo if brownfield), propose concrete, justified recommendations:
   - **Architecture & Tech Stack**: 1 recommended option (+ 1–2 alternatives if greenfield) tied directly to goals & constraints.
   - **Mechanical Guardrails ("Hàng rào cơ học")**:
     - Strict typecheck config (e.g., TypeScript `strict: true`, Python `pyright`/`mypy` strict, Zod/Pydantic at boundaries).
     - Architecture boundary linting (e.g., `eslint-plugin-boundaries`, `dependency-cruiser`, `import-linter`).
     - Unified fast & full commands: **`verify_fast` (< 10s)** for every edit loop and **`verify_full`** for final QA/CI.
     - Optional lifecycle hooks from kit `templates/hooks/` (`antigravity-hooks.json`, `claude-settings-hooks.json`, `pre-commit.sh`).
   - **UI Design System (`DESIGN.md`)**: If UI is involved, propose 2–3 fitting visual directions.
   - **Project Skills**: Propose 2–5 stack-relevant skills (and allow user-provided skill URLs) to install into the active tool's project directory (`.opencode/`, `.claude/`, `.agents/`, `.codex/`).
4. **Wait for explicit user confirmation** before writing/overwriting `AGENTS.md`, `DESIGN.md`, hooks, or tool configs.
5. **After approval**:
   - Write/update root `AGENTS.md` using `delivery-templates/templates/project-AGENTS.md` (with the 3 core contexts + Mechanical Guardrails).
   - If UI is needed, dispatch `ui-designer` to author root `DESIGN.md` using `delivery-templates/templates/DESIGN.md`.
   - Set up approved project skills / hook templates for the active tool(s) (`.opencode/`, `.claude/`, `.agents/`, `.codex/`).
   - Ensure `.workspace/runs/` exists and remind the user to add `.workspace/` to `.gitignore` if not already ignored.
