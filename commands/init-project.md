---
description: Initialize a project with product discovery Q&A (purpose, audience, constraints), tech stack recommendation, DESIGN.md, AGENTS.md, workspace setup, and project skills
agent: product-manager
---

Initialize this repository for the AI-coding-kit-for-opencode workflow.

Optional user context:
$ARGUMENTS

Always conduct all Q&A and summaries in the configured working language (`~/.config/opencode/rules/language.md`).

Follow these steps strictly:
1. Dispatch `explorer` to inspect the repository (or detect if it is a greenfield/empty repo) and report any existing stack, architecture, verification commands, `AGENTS.md`, or `DESIGN.md`.
2. **Phase A — Project Discovery Q&A (before proposing tech stack or design)**:
   Load `grill-before-spec` and ask the user concise, structured questions (skip any already answered in `$ARGUMENTS` or evident from an existing codebase) to understand the project deeply:
   - **Ý nghĩa & Mục đích dự án (Purpose & Problem)**: Dự án giải quyết vấn đề gì? Giá trị cốt lõi là gì?
   - **Người dùng mục tiêu (Target Users & Roles)**: Ai là người dùng chính (B2B, B2C, internal tool, mobile/desktop)? Có những vai trò nào?
   - **Tính năng cốt lõi (MVP Scope & Non-Goals)**: 3–5 tính năng quan trọng nhất cho phiên bản đầu là gì? Cái gì chưa làm ngay?
   - **Ràng buộc & Quy mô (Constraints & Scale)**: Yêu cầu về bảo mật/auth, SEO, realtime, hiệu năng, ngân sách/hạ tầng deploy (VPS, Vercel, Docker, self-host...), timeline/team size?
   - **Cảm giác sản phẩm & Thẩm mỹ (Brand Vibe & UI Direction)**: Dự án có UI không? Nếu có, phong cách mong muốn là gì (tối giản/chuyên nghiệp như Linear/Vercel, thân thiện consumer, dashboard nhiều dữ liệu, dark/light...)?
   - **Ngôn ngữ làm việc của dự án (Working Language)**: Dùng ngôn ngữ mặc định đã cài đặt hay muốn override riêng cho repo này?
3. **Phase B — Recommendation & Confirmation**:
   Based on the user's answers (and existing repo if brownfield), propose concrete, justified recommendations with trade-offs and ask the user to confirm:
   - **Architecture & Tech Stack**: Recommend the most suitable stack (frontend, backend, DB/ORM, auth, deployment) with brief reasoning tied directly to the user's purpose & constraints (or confirm detected stack if brownfield). Provide 1 recommended option + 1–2 alternatives when greenfield.
   - **UI Design System (`DESIGN.md`)**: If the project has a UI, recommend 2–3 fitting visual directions (including adapting a brand/URL from `awesome-design-md` such as Linear, Stripe, Vercel, Notion, Supabase, or a custom palette) tailored to the product's purpose & audience.
   - **Project Skills**: Propose 2–5 stack-relevant skills (e.g., framework patterns, ORM/DB conventions, testing/E2E) AND explicitly allow the user to paste URLs (HTTP skill catalog URL or raw `SKILL.md` / repo URL) for any skills they want installed into `.opencode/skills/` or `.opencode/opencode.jsonc`.
4. **Wait for explicit user confirmation** before writing/overwriting `AGENTS.md`, `DESIGN.md`, or `.opencode/*`.
5. **After approval**:
   - Write/update root `AGENTS.md` using `delivery-templates/templates/project-AGENTS.md` (including **Product Purpose & Context**, **Working Language**, **Architecture & Tech Stack**, and **Verification Commands**).
   - If UI is needed, dispatch `ui-designer` (passing the project purpose, target audience, and confirmed visual direction) to author root `DESIGN.md` using `delivery-templates/templates/DESIGN.md`.
   - Configure any approved project skills in `.opencode/opencode.jsonc` (using the `skills` array for URLs/paths) or `.opencode/skills/`.
   - Ensure `.workspace/runs/` exists and remind the user to add `.workspace/` to `.gitignore` if not already ignored.
