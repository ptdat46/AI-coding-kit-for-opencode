---
name: Grill Before Spec
description: Structured requirements interrogation, project purpose discovery, and test-seam discovery before authoring AGENTS.md, DESIGN.md, or spec.md
---

# Grill Before Spec

Inspired by Matt Pocock's `grill-me` and `to-spec` workflows. Use during `/init-project` (project discovery) and during `INTAKE`/`SPEC` before locking `spec.md`.

Always ask questions in the configured working language (`~/.config/opencode/rules/language.md` or project `AGENTS.md`).

## 1. Project-Level Discovery (During `/init-project` or Uninitialized Repo)
Before recommending a tech stack or designing `DESIGN.md`, clarify:
1. **Purpose & Problem**: What real problem does the project solve, and what does success look like?
2. **Target Users & Roles**: Who uses it (B2B/B2C/internal), on what devices (desktop/mobile), and with what roles?
3. **MVP Scope vs. Non-Goals**: What are the 3–5 must-have capabilities now, and what is explicitly deferred?
4. **Constraints & Operations**: Auth/security needs, SEO, realtime, expected scale, deployment target (VPS, Vercel, Docker, self-host), budget/timeline.
5. **Product Vibe & UX Expectations**: Brand personality, visual density, light/dark preference, and reference products—so `DESIGN.md` matches the product's meaning rather than generic templates.

Use these answers to justify both the **Architecture/Tech Stack** recommendation and the **Design System (`DESIGN.md`)** direction.

## 2. Feature-Level Discovery (When to Grill vs. When to Proceed)
- If the request is crystal clear and low-risk, do NOT over-interview—state your assumptions explicitly in `spec.md` and proceed to Gate 1.
- If the request has unresolved branches (business goal, auth/ownership rules, data model trade-offs, failure/retry behavior, UI flow, or scope boundaries), ask **3–6 sharp, closed-ended questions** first.

## 3. How to Ask Good Questions
- Resolve one decision per question; always provide a **recommended default** so the user can reply "accept all defaults" (or "đồng ý hết mặc định").
- If a question can be answered by reading the codebase, answer it via `explorer` instead of asking the user.
- Explicitly propose **Non-Goals** to confirm what is OUT of scope.

## 4. Spec Quality Rules (Before Gate 1)
1. **Use domain vocabulary**: Match exact entity names from the repo (or `GLOSSARY.md` if present).
2. **Design for test seams**: Identify the **highest, cleanest seam** to test behavior (e.g., service boundary or API route with mocked external PSP) rather than testing private implementation details. Prefer existing test seams over inventing new ones.
3. **Contract over code**: Specify schemas, state transitions, error codes, authz rules, and invariants—avoid pasting fragile implementation code snippets into `spec.md`.
4. **Numbered, falsifiable ACs**: Every Acceptance Criterion must be verifiable by an automated test or concrete observation.
