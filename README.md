# AI-coding-kit-for-opencode

A lean, tech-stack-agnostic, file-state multi-agent software delivery kit built natively for **OpenCode V2**.

Inspired by the disciplined engineering workflows of `mattpocock/skills`, `affaan-m/ECC`, `msitarzewski/agency-agents`, and `VoltAgent/awesome-design-md`, stripped down to **8 focused agents**, **4 always-loaded rules**, **8 on-demand skills**, and **10 slash commands** so you stay in control without context bloat.

## Always-Loaded Rules (`rules/`, ~20 lines each)
- `core-discipline.md` — Artifact-first state, tech-stack agnostic, minimal scoped diffs, evidence over claims, anti-infinite-loop.
- `security-baseline.md` — AuthN+AuthZ on every boundary, input validation, zero secrets, safe migrations & idempotency.
- `ui-consistency.md` — `DESIGN.md` as source of truth, single canonical App Shell/Header, design tokens, complete UI states.
- `language.md` — Configured working & Q&A language (`vi` Tiếng Việt / `en` English, chosen during install; overridable per project in `AGENTS.md`).

## On-Demand Skills (`skills/`, loaded only when needed)
- `delivery-workflow` — Pipeline state machine, approval gates, bounded retries, mid-run scope changes.
- `delivery-templates` — 12 standard templates (`project-AGENTS.md`, `DESIGN.md`, `spec.md`, `ui-spec.md`, `plan.md`, `tasks.schema.json`, `task-brief.md`, reports, `handoff.md`, `adr.md`).
- `grill-before-spec` — Structured requirements interrogation & test-seam discovery before Gate 1 (inspired by Matt Pocock).
- `tdd-workflow` — Vertical-slice RED-GREEN-REFACTOR at public seams (inspired by Matt Pocock & ECC).
- `diagnosing-bugs` — 6-step root-cause diagnosis loop: reproduce -> minimize -> hypothesize -> instrument -> fix -> regression test.
- `code-review-gate` — Fresh-context two-axis review (Spec Fidelity + Engineering/Security/UI Standards) with anti-nitpick convergence rules.
- `ui-design-system` — 9-section `DESIGN.md` playbook & Shared App Shell enforcement (`awesome-design-md` / Stitch).
- `pr-and-handoff` — Concise PR descriptions with Merge Danger (one-way vs two-way door, blast radius) + lossless handoffs.

## Core Agents (8)

| Agent | Mode | Responsibility |
| --- | --- | --- |
| `tech-lead` | `primary` | Software delivery controller (entry point for coding web/app/software), manages `.workspace/runs/<run-id>/state.json`, dispatches subagents, enforces 3 Approval Gates and max-2 retries. Never edits source code. |
| `explorer` | `subagent` | Read-only codebase mapper (`research.md`), discovers stack, patterns, and real test/lint/typecheck commands. |
| `architect` | `subagent` | Authors `spec.md` (+ ADRs) in SPEC mode and decomposes into `plan.md`, `tasks.json`, and `briefs/T-xx.md` in PLAN mode. |
| `ui-designer` | `subagent` | Maintains root `DESIGN.md` (9-section Stitch / `awesome-design-md` standard) + Shared App Shell contract + feature `ui-spec.md`. |
| `backend-dev` | `subagent` | Executes 1 scoped backend task with minimal diff and unit/integration tests. |
| `frontend-dev` | `subagent` | Executes 1 scoped UI task strictly following `DESIGN.md` and shared layout shells. |
| `tester` | `subagent` | Independent verification engineer running real commands with factual exit-code evidence. Never edits code. |
| `code-reviewer` | `subagent` | Fresh-context read-only reviewer auditing `git diff` against a 9-point checklist (correctness, security, authz, scope, `DESIGN.md` consistency). |

## Quick Install (1 Command — No `git clone` Needed)

Works on **Windows, macOS, and Linux** (requires Node.js 18+):

```bash
npx github:ptdat46/AI-coding-kit-for-opencode
```

During installation, you will be prompted to choose your **working & Q&A language** (`1) Tiếng Việt (vi)` [default] or `2) English (en)`). You can also pass it directly as a flag:

Useful installer flags:
```bash
# Install with Tiếng Việt or English non-interactively
npx github:ptdat46/AI-coding-kit-for-opencode --lang vi --yes
npx github:ptdat46/AI-coding-kit-for-opencode --lang en --yes

# Preview what will be installed without touching files
npx github:ptdat46/AI-coding-kit-for-opencode --dry-run

# Overwrite existing opencode.jsonc (automatic backup is created first)
npx github:ptdat46/AI-coding-kit-for-opencode --force-config

# Uninstall kit agents, commands, rules, and skills
npx github:ptdat46/AI-coding-kit-for-opencode --uninstall
```

### Alternative: Local Clone / Symlink (for editing the kit directly)

```bash
git clone <your-repo-url> ~/AI-coding-kit-for-opencode
bash ~/AI-coding-kit-for-opencode/install.sh --symlink --lang vi
```

Verify in OpenCode:
```bash
opencode debug agents
```

## Model Inheritance & Per-Agent Overrides

By default, all 8 agents **inherit your active OpenCode session model** (no hardcoded `model` in `agents/*.md`).
To pin specific models per role, edit `~/.config/opencode/opencode.jsonc` (or project `.opencode/opencode.jsonc`) and uncomment entries under `"agents"`.

## Daily Workflow

1. **New or existing project**: run `/init-project`
   - Runs **Project Discovery Q&A** first (ý nghĩa/mục đích dự án, người dùng mục tiêu, MVP scope & non-goals, ràng buộc vận hành, brand vibe)
   - Recommends & confirms the most fitting **architecture & tech stack** (with rationale)
   - Sets up root `AGENTS.md` + `DESIGN.md` (tailored to product purpose; can adapt any brand/URL from `awesome-design-md`)
   - Recommends stack-specific skills or installs skills from URLs you provide
2. **Start a feature**: `/feature Add Stripe payment for invoices` → review `spec.md` (Gate 1)
3. **Plan tasks**: `/plan` → review `plan.md` & `tasks.json` (Gate 2)
4. **Execute tasks**: `/task` (or `/task T-01`) → runs `dev -> tester -> code-reviewer` (max 2 retries)
5. **Pause / switch model / new session**: `/handoff` and `/resume`
6. **Check progress anytime**: `/status`, `/test`, `/review`, `/debug <issue>`

## Recommended `.gitignore` Entry for Target Projects

Add this to each project you work on:
```gitignore
.workspace/
```
