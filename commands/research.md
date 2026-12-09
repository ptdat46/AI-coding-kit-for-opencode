---
description: Run a structured Web, Market, Social, or Knowledge Research workflow with source confirmation, parallel collection, and fact auditing
agent: research-lead
---

Start or iterate a structured research run for:

$ARGUMENTS

Always communicate and write human-facing report sections in the configured working language (`~/.config/opencode/rules/language.md`).

Follow the pipeline strictly:
1. **Load `research-workflow`**: Read `skills/research-workflow/SKILL.md` and `skills/research-workflow/sources.md`.
2. **Detect Mode & Load Playbook**:
   - Classify the request into one primary playbook: `job-market`, `product-trend`, `social-content`, `deep-learning`, `news-brief`, or `general` (or a hybrid if needed) and load the corresponding file from `skills/research-workflow/playbooks/`.
   - If the user references an existing run in `.workspace/research/` to expand/update, load its `brief.md` and `report.md` in **Iterate Mode** instead of starting from scratch.
3. **Capability Probe (Auto Fallback)**:
   - Detect which external connectors are currently available in this session:
     - Tier 1 (Paid/Hosted MCP): `Apify MCP`, `Firecrawl MCP`
     - Tier 2 (Local OSS): `Scrapling MCP`, `Crawl4AI MCP`, `Agent-Reach` CLI
     - Tier 3 (Built-in fallback): `websearch`, `webfetch`, OpenCode `browser`
   - Never hard-fail if paid API keys or optional MCPs are missing; automatically select the highest available tier per platform.
4. **STOP — Scope & Source Confirmation Gate (MANDATORY)**:
   - Propose a concise research plan to the user containing:
     - **Mục tiêu & Playbook** + **Khoảng thời gian** + **Mức độ sâu** (`Quick` / `Standard` / `Deep`)
     - **Công cụ sẽ dùng** (nêu rõ đang dùng Tier nào và giới hạn nếu có, VD: Shopee/Facebook login wall)
     - **Danh sách các trang web / nền tảng dự kiến sẽ điều tra** (chia rõ theo từng luồng)
   - Ask the user explicitly: **"Bạn có muốn thêm hoặc bớt nguồn web/kênh nào nữa không?"** (and ask at most 1–2 short clarifying questions if critical scope is ambiguous, with recommended defaults).
   - **WAIT for user confirmation** before dispatching any `web-collector`.
5. **Persist Run State & Brief**:
   - Create `.workspace/research/<YYYY-MM-DD-slug>/`, update `.workspace/research/latest.json`, and write `state.json` + `brief.md` (using `templates/research-brief.md`) incorporating any extra sources added by the user.
6. **Parallel Collection**:
   - Dispatch 2–4 `web-collector` subagents in parallel (one per non-overlapping stream/source group). Each writes normalized, cited evidence to `.workspace/research/<run-id>/sources/<stream>.md`.
7. **Audit & Deduplicate**:
   - Dispatch `research-auditor` to read `brief.md` and all `sources/*.md`, deduplicate, tag Tier A/B/C, compute exact sample counts, and write `.workspace/research/<run-id>/audit.md`.
8. **One-Shot Synthesis**:
   - Write `.workspace/research/<run-id>/report.md` (using `templates/research-report.md` and the playbook's required sections) in one cohesive pass, citing exact URLs and dates.
   - Update `state.json` to `status: "DONE"`.
   - Present a crisp executive summary, key tables/insights, and any data limitations to the user, and offer to iterate/deep-dive further if needed.
