---
name: UI Design System
description: Authoring and enforcing 9-section DESIGN.md (awesome-design-md / Google Stitch standard), canonical App Shell contracts, and visual consistency audits
---

# UI Design System (`DESIGN.md` Playbook)

Inspired by `VoltAgent/awesome-design-md` and Google Stitch's `DESIGN.md` specification. Use in `ui-designer`, `frontend-dev`, and `code-reviewer`.

## 1. Establishing `DESIGN.md` (During `/init-project`)
1. Read the project's **Product Purpose, Target Users, and Brand Vibe** (from `/init-project` Q&A or root `AGENTS.md`) first so every visual decision serves the product's meaning and audience.
2. Ask the user (in the configured working language) whether to:
   - Adapt a reference design style from `awesome-design-md` (e.g., Linear, Vercel, Stripe, Notion, Supabase, or a URL the user provides), OR
   - Define a custom visual direction (light/dark, accent color, density, font pairing).
3. Author root `DESIGN.md` with all 9 sections from `delivery-templates/templates/DESIGN.md`.
4. **Lock Section 5 (Shared App Shell Contract)** explicitly:
   - Define the exact single `AppShell`, `Header` (height, sticky behavior, slots), `Sidebar`, and `Footer` component paths.
   - State clearly that individual pages MUST render inside `AppShell` and MUST NOT define custom headers.

## 2. Feature UI Design (Before `frontend-dev` Codes)
Write `.workspace/runs/<run-id>/ui-spec.md` specifying:
- Which shared shell and existing UI primitives to reuse.
- Exact layout hierarchy and responsive stacking.
- All 5 interactive states (`default`, `loading`, `empty`, `error`, `disabled`).
- Keyboard focus and ARIA accessibility expectations.

## 3. Enforcement Checklist (For `frontend-dev` & `code-reviewer`)
- Zero one-off `<header>` or navigation bars on feature pages.
- Zero hardcoded hex colors or arbitrary spacing values bypassing tokens.
- Consistent button variants, border radii, and heading scale across all screens.
- Explicit loading skeletons/spinners, empty states, and actionable error messages.
