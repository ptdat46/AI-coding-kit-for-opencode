# AI-coding-kit-for-opencode

A lean, contract-first multi-agent & workflow kit for **OpenCode**, **Claude Code**, **Codex**, and **Antigravity**, built for **software delivery** (web, app, backend, CLI) and **structured web/market/social research**, reinforced by **mechanical verification gates** (`check-scope`, `check-anti-cheating`, contract validator, and fast/full verify loops).
It provides two primary entry points:
- **`product-manager`** — orchestrates the contract-first delivery team with state in `.workspace/runs/`; `tech-lead` provides technical governance.
- **`research-lead`** — orchestrates web, market, social, and knowledge research subagents (`web-collector`, `research-auditor`) with state in `.workspace/research/`.

---

## 1. Installation (Multi-Tool)

Requires **Node.js 18+** (Windows, macOS, Linux).

```bash
# Default (OpenCode) — backward compatible
npx github:ptdat46/AI-coding-kit-for-opencode

# Install for specific tools or all 4 at once
npx github:ptdat46/AI-coding-kit-for-opencode --tools opencode,claude,codex,antigravity --lang vi --yes
npx github:ptdat46/AI-coding-kit-for-opencode --tools all --lang en --with-hooks --yes
```

### Platform Mapping

| Core Asset | OpenCode (`~/.config/opencode`) | Claude Code (`~/.claude`) | Codex (`~/.codex`) | Antigravity (`~/.gemini/config`) |
| --- | --- | --- | --- | --- |
| Rules / Contract | `AGENTS.md` + `rules/*.md` | Marked block in `CLAUDE.md` | Marked block in `AGENTS.md` | Marked block in `AGENTS.md` (<24KB) |
| Subagents | `agents/*.md` | `agents/*.md` (adapted frontmatter) | `agents/*.md` | `agents/*.md` |
| Commands / Workflows | `commands/*.md` | `commands/*.md` | `prompts/*.md` | `workflows/*.md` |
| Skills | `skills/*` | `skills/*` | `~/.agents/skills/*` | `skills/*` |
| Mechanical Gates | `scripts/*.mjs` | `scripts/*.mjs` | `scripts/*.mjs` | `scripts/*.mjs` |
| Guardrail Hooks | `opencode.jsonc` permissions | `ai-coding-kit-hooks.example.json` (`--with-hooks` merges `settings.json`) | git `pre-commit.sh` template | `ai-coding-kit-hooks.example.json` (`--with-hooks` merges `hooks.json`) |

### Mechanical Guardrails (Toolkit & Target Projects)

Instead of relying on prose reminders alone, the kit ships zero-dependency Node.js gates:

```bash
# Fast edit-loop verification (syntax + unit tests)
npm run verify:fast

# Full verification (fast + contracts + anti-cheating + all-tool dry-run)
npm run check

# Enforce task allowed_paths against git diff
node scripts/check-scope.mjs --tasks .workspace/runs/<run-id>/tasks.json --task T-01

# Block skipped tests, bare @ts-ignore / eslint-disable / noqa, --no-verify, and hardcoded secrets
node scripts/check-anti-cheating.mjs --staged
```

Hook templates for target projects are in `templates/hooks/` (`antigravity-hooks.json`, `claude-settings-hooks.json`, `pre-commit.sh`).

### Useful Flags

```bash
# Non-interactive install with a preset working language (vi or en)
npx github:ptdat46/AI-coding-kit-for-opencode --lang en --yes
npx github:ptdat46/AI-coding-kit-for-opencode --lang vi --yes

# Configure optional web/social scraper MCP keys during install (OpenCode)
npx github:ptdat46/AI-coding-kit-for-opencode --lang vi --firecrawl-key fc-xxx --apify-token apify_api_xxx --yes
npx github:ptdat46/AI-coding-kit-for-opencode --lang vi --scrapling --yes

# Preview files without modifying anything
npx github:ptdat46/AI-coding-kit-for-opencode --tools all --dry-run

# Overwrite existing opencode.jsonc (automatic backup created first)
npx github:ptdat46/AI-coding-kit-for-opencode --force-config

# Uninstall kit files from selected tool(s) (preserves user content outside marked blocks)
npx github:ptdat46/AI-coding-kit-for-opencode --tools all --uninstall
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

Open OpenCode in your project directory, select the **`product-manager`** primary agent, and run the slash command for your task:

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
  -> product-manager runs Discovery Q&A (purpose, target users, MVP scope, constraints, UI vibe)
  -> Proposes Architecture, Tech Stack, DESIGN.md, Project Skills
  -> [User confirms]
  -> Writes AGENTS.md + DESIGN.md (ui-designer) + .opencode/ + .workspace/
```

### B. Feature Delivery — `/feature` → `/plan` → `/task`
```text
1. /feature <description>
   product-manager (clarifies ambiguities if needed)
     -> business-analyst (writes requirements.md)
     -> ui-designer (writes ui-spec.md if UI is involved)
     -> solution-architect [SPEC] (writes spec.md + ADR)
     -> GATE 1: User approves spec.md

2. /plan
   solution-architect [PLAN] (splits into plan.md, tasks.json, briefs/T-xx.md)
     -> GATE 2: User approves plan & task list

3. /task [T-xx]   (repeats per task)
   backend-dev / frontend-dev / ui-designer (implements 1 scoped task)
     -> qa-engineer (runs real verification commands, must exit 0)
     -> code-reviewer (independent diff audit)
     -> On failure: appends Fix Context and retries up to 2 times; >2 retries -> handoff.md
   Once all tasks are DONE:
     -> qa-engineer (full suite) + code-reviewer (full diff)
     -> GATE 3: User approves Diff / PR before commit
```

### C. Bug Fix — `/debug <issue>`
```text
explorer (locates root cause & existing tests)
  -> If API/DB/architecture change is required: STOP and ask user
  -> product-manager writes bug brief (briefs/BUG-01.md)
  -> backend-dev / frontend-dev (adds failing regression test first -> minimal fix)
  -> qa-engineer (verifies exit code 0)
  -> code-reviewer (checks scope & regressions)
  -> Retries up to 2 times on failure
```

### D. Independent Verification & Review — `/test`, `/review`
- **`/test [scope]`**: dispatches `qa-engineer` directly to run real typecheck/lint/test commands and log commands + exit codes to `.workspace/runs/<run-id>/reports/`.
- **`/review [scope]`**: dispatches `code-reviewer` (fresh context) to audit `git diff` against engineering, security, and `DESIGN.md` standards, separating `BLOCKING` issues from `NON-BLOCKING` suggestions.

### E. Session Handoff & Progress — `/handoff`, `/resume`, `/status`
- **`/handoff`**: `product-manager` writes completed work, current blocker, and next step to `.workspace/runs/<run-id>/handoff.md` so you can switch models or sessions without losing context.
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

### G. PM-led delivery — manual and autonomous
`product-manager` is the entry point for a new delivery run. It classifies risk, selects only the needed roles, creates a dependency DAG, and validates every handoff before dispatch. Start with `/feature` and choose a mode explicitly when needed:

```text
/feature mode=manual <description>
/feature mode=autonomous <description>
```

Both modes are contract-first. Each work item declares `role`, `owner`, `depends_on`, `input_artifacts`, `output_artifacts`, `parallel_group`, `allowed_paths`, `verification_cmd`, `risk_level`, `retry_count`, and `max_retries`. Handoffs use versioned contract manifests (`contract_version: "1.0"`) containing producer/consumers, required artifacts, status, verification evidence, risks, questions, and blocking issues. A worker must refuse missing, stale, malformed, or conflicting inputs.

### Role matrix

| Role | Primary responsibility |
| --- | --- |
| `product-manager` | Intake, risk, team selection, DAG dispatch, contract validation, summary |
| `business-analyst` | User stories, business rules, use cases, acceptance criteria |
| `solution-architect` | Architecture, API/data boundaries, data model, ADRs, decomposition |
| `tech-lead` | Technical authority, standards, conflict resolution, technical gates |
| `ui-designer` | Flows, screen states, accessibility, responsive behavior, tokens |
| `backend-dev` / `frontend-dev` | Scoped implementation and tests against approved contracts |
| `devops-engineer` | CI/CD, environments, staging, health checks, observability, release readiness |
| `qa-engineer` | Test strategy, execution, regression and real exit-code evidence |
| `code-reviewer` | Fresh-context scope, security, engineering and UI review |

Independent tasks with completed dependencies and disjoint `allowed_paths` may run in the same `parallel_group` (for example, QA test design, UI scaffolding, and DevOps CI preparation). Overlapping paths or resource locks run sequentially. The lifecycle is `INTAKE -> ANALYSIS -> ARCHITECTURE -> PLAN -> IMPLEMENTATION -> INTEGRATION -> QA -> REVIEW -> READY_FOR_REVIEW`.

- **Manual**: invoke a role or phase yourself, but it still reads input artifacts, validates contracts/dependencies, stays within `allowed_paths`, records output contracts, and supplies verification evidence.
- **Autonomous**: PM may advance between gates until `READY_FOR_REVIEW`, `BLOCKED`, or `NEEDS_INFO`; it never merges production or deploys production. Ambiguity, policy risk, contract conflicts, and retry exhaustion stop the run for the user.
- **Approval gates**: Gate 1 approves requirements/architecture boundary; Gate 2 approves plan/DAG/tasks; Gate 3 approves the final diff/PR summary. Gate 3 is not production approval. Verification/review failures retry at most twice, then escalate with evidence and `handoff.md`.

For a generic payment-like feature, use a neutral fixture such as “checkout authorization with an external payment provider” only as documentation input: require AuthN/AuthZ, input validation, idempotency, auditability, security/Tech Lead review, and rollback evidence. The workflow must not hardcode a provider, domain policy, credentials, production deploy, or merge path; secrets are referenced only by secret-manager name/path and never stored in artifacts, logs, or package files.

The installer and npm package include the complete `agents/`, `commands/`, `rules/`, and `skills/` trees, including role contracts and delivery templates. Existing files are backed up before replacement; use `--dry-run` to preview and `--uninstall` to remove installed kit files. Optional connector credentials are opt-in, never bundled, and may be omitted for the free fallback.

QA verification commands remain subject to OpenCode permissions in both modes. If an interactive approval is required, approve the specific verification command in OpenCode; a denied command or interrupted worker must block progression until resolved. Non-interactive runs may stop before Gate 1 if verification cannot execute.

For toolkit contributors, run `node --test scripts/validate-delivery-contracts.test.mjs` and `node scripts/validate-delivery-contracts.mjs`. To inspect an existing run's manifests and available contracts, pass its directory to the latter command. These checks do not replace a live workflow test.
