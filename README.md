# AI-coding-kit-for-opencode

A lean multi-agent & workflow kit for **OpenCode V2**, built for **software delivery** (web, app, backend, CLI) and **structured web/market/social research**.
It provides two primary entry points:
- **`tech-lead`** — orchestrates software delivery subagents (`explorer`, `architect`, `ui-designer`, `backend-dev`, `frontend-dev`, `tester`, `code-reviewer`) with state in `.workspace/runs/`.
- **`research-lead`** — orchestrates web, market, social, and knowledge research subagents (`web-collector`, `research-auditor`) with state in `.workspace/research/`.

---

## 1. Installation

Requires **Node.js 18+** (Windows, macOS, Linux).

```bash
npx github:ptdat46/AI-coding-kit-for-opencode
```

Useful flags:

```bash
# Non-interactive install with a preset working language (vi or en)
npx github:ptdat46/AI-coding-kit-for-opencode --lang en --yes
npx github:ptdat46/AI-coding-kit-for-opencode --lang vi --yes

# Configure optional web/social scraper MCP keys during install (or omit to auto-fallback to free tools)
npx github:ptdat46/AI-coding-kit-for-opencode --lang vi --firecrawl-key fc-xxx --apify-token apify_api_xxx --yes
npx github:ptdat46/AI-coding-kit-for-opencode --lang vi --scrapling --yes

# Preview files without modifying anything
npx github:ptdat46/AI-coding-kit-for-opencode --dry-run

# Overwrite existing opencode.jsonc (automatic backup created first)
npx github:ptdat46/AI-coding-kit-for-opencode --force-config

# Uninstall kit agents, commands, rules, and skills
npx github:ptdat46/AI-coding-kit-for-opencode --uninstall
```

Verify installation:

```bash
opencode debug agents
```

Add `.workspace/` to `.gitignore` in each target project:

```gitignore
.workspace/
```

*(Optional)* **Pin models per role:** By default, all agents inherit your active session model. To assign specific models per agent, edit the `"agent"` block in `~/.config/opencode/opencode.json` (or `opencode.jsonc`).

---

## 2. Usage

Open OpenCode in your project directory, select the **`tech-lead`** primary agent, and run the slash command for your task:

| Use Case | Command |
| --- | --- |
| Initialize a new project or standardize an existing one | `/init-project [short description]` |
| Build a new feature (spec → plan → code) | `/feature <description>` → `/plan` → `/task` |
| Fix a bug with a regression test | `/debug <issue description>` |
| Run independent verification / tests | `/test [scope]` |
| Run independent code review | `/review [scope]` |
| Research web, job market, products/Shopee, social trends, or tech topics | `/research <question or topic>` |
| Pause / switch model / open a new session | `/handoff` → `/resume` |
| Check current progress | `/status` |

---

## 3. Underlying Workflows

### A. Project Initialization — `/init-project`
```text
explorer (inspects repo)
  -> tech-lead runs Discovery Q&A (purpose, target users, MVP scope, constraints, UI vibe)
  -> Proposes Architecture, Tech Stack, DESIGN.md, Project Skills
  -> [User confirms]
  -> Writes AGENTS.md + DESIGN.md (ui-designer) + .opencode/ + .workspace/
```

### B. Feature Delivery — `/feature` → `/plan` → `/task`
```text
1. /feature <description>
   tech-lead (clarifies ambiguities if needed)
     -> explorer (writes research.md)
     -> ui-designer (writes ui-spec.md if UI is involved)
     -> architect [SPEC] (writes spec.md + ADR)
     -> GATE 1: User approves spec.md

2. /plan
   architect [PLAN] (splits into plan.md, tasks.json, briefs/T-xx.md)
     -> GATE 2: User approves plan & task list

3. /task [T-xx]   (repeats per task)
   backend-dev / frontend-dev / ui-designer (implements 1 scoped task)
     -> tester (runs real verification commands, must exit 0)
     -> code-reviewer (independent diff audit)
     -> On failure: appends Fix Context and retries up to 2 times; >2 retries -> handoff.md
   Once all tasks are DONE:
     -> tester (full suite) + code-reviewer (full diff)
     -> GATE 3: User approves Diff / PR before commit
```

### C. Bug Fix — `/debug <issue>`
```text
explorer (locates root cause & existing tests)
  -> If API/DB/architecture change is required: STOP and ask user
  -> tech-lead writes bug brief (briefs/BUG-01.md)
  -> backend-dev / frontend-dev (adds failing regression test first -> minimal fix)
  -> tester (verifies exit code 0)
  -> code-reviewer (checks scope & regressions)
  -> Retries up to 2 times on failure
```

### D. Independent Verification & Review — `/test`, `/review`
- **`/test [scope]`**: dispatches `tester` directly to run real typecheck/lint/test commands and log commands + exit codes to `.workspace/runs/<run-id>/reports/`.
- **`/review [scope]`**: dispatches `code-reviewer` (fresh context) to audit `git diff` against engineering, security, and `DESIGN.md` standards, separating `BLOCKING` issues from `NON-BLOCKING` suggestions.

### E. Session Handoff & Progress — `/handoff`, `/resume`, `/status`
- **`/handoff`**: `tech-lead` writes completed work, current blocker, and next step to `.workspace/runs/<run-id>/handoff.md` so you can switch models or sessions without losing context.
- **`/resume [run-id]`**: reads `state.json`, `tasks.json`, and `handoff.md` from disk and resumes from the exact stopping point.
- **`/status`**: reads `state.json` & `tasks.json` (read-only) and prints task progress, gate status, and the recommended next command.

### F. Web, Market, Social & Knowledge Research — `/research <topic>`
```text
research-lead (probes available connectors + selects playbook: job-market | product-trend | social-content | deep-learning | news-brief)
  -> [GATE: Shows planned websites/sources & asks user to add/remove sources]
  -> 2-4 parallel web-collector subagents (auto fallback: Apify/Firecrawl MCP -> Scrapling/Crawl4AI/Agent-Reach -> built-in websearch/webfetch/browser)
  -> research-auditor (deduplicates, tags Tier A/B/C credibility, separates Fact vs Opinion, counts exact samples)
  -> research-lead synthesizes final report (.workspace/research/<run-id>/report.md)
```
- **Zero-key friendly**: Works out of the box with OpenCode's built-in `websearch`, `webfetch`, and `browser`; automatically upgrades when optional MCPs (`Firecrawl`, `Apify`, `Scrapling`, `Crawl4AI`) or `Agent-Reach` CLI are installed.
- **Customizable sources**: Edit `~/.config/opencode/skills/research-workflow/sources.md` to add/remove your default websites, or add one-off sites at the pre-flight confirmation gate.
