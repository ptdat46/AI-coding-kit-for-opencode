# Test Report: T-09
- Overall Status: `FAIL`
- Task: Final independent verification after retry 2/2
- Scope: `skills/delivery-workflow/SKILL.md`, `skills/delivery-templates/SKILL.md`, `AGENTS.md`, `rules/core-discipline.md`

## Commands Executed (Real Evidence)
| Check | Command | Exit Code | Key Output |
| --- | --- | --- | --- |
| Official required-path verification | `node --input-type=module -e "import fs from 'node:fs'; for (const p of ['skills/delivery-workflow/SKILL.md','skills/delivery-templates/SKILL.md','AGENTS.md']) if(!fs.existsSync(p)) process.exit(1); console.log('required paths: OK');"` | `0` | `required paths: OK` |
| Role roster | PowerShell role-presence check for 10 required roles in `AGENTS.md` | `0` | `role roster: OK` |
| Artifact manifest/input-output/version/consumer validation | PowerShell keyword check across delivery skill docs | `0` | `artifact manifest/input-output/version/consumer validation: OK` |
| PM orchestration | PowerShell check for PM/DAG/dispatch/Tech Lead evidence | `0` | `PM orchestration: OK` |
| Overlap safety | PowerShell check for exact, nested path-prefix, glob, and resource-lock rules | `0` | `overlap safety exact/nested/glob: OK` |
| Manual/autonomous parity | PowerShell check including `same verification` literal | `1` | `missing manual/autonomous parity: same verification` |
| Retry/escalation | PowerShell check for `retry_count`, `max_retries`, `max_retries <= 2`, escalation evidence | `0` | `retry_count/max_retries/escalation: OK` |
| AuthN/AuthZ/input validation and security rules | PowerShell check for AuthN/AuthZ, input validation, injection, secrets, migration safety, bypass prohibition | `0` | `AuthN/AuthZ/input validation/security rules: OK` |
| Allowed-path scope (initial) | `git diff --name-only` scope check against T-09 allowed paths | `1` | Detected unrelated pre-existing changes outside T-09 paths, including `README.md`, `agents/architect.md`, `commands/*.md`, `package.json`, and template files |
| `git diff --check` | `git diff --check` | `0` | No whitespace errors; Git emitted LF-to-CRLF warnings |
| Manual/autonomous parity (clean focused check) | PowerShell check including `same verification rules` literal | `1` | `missing manual/autonomous parity: same verification rules` |
| Allowed-path scope (T-09-only diff) | `git diff --name-only -- skills/delivery-workflow/SKILL.md skills/delivery-templates/SKILL.md AGENTS.md rules/core-discipline.md` | `0` | `allowed-path scope: OK (T-09 source changes: 4)` |
| Manual/autonomous contract parity (clean focused check) | PowerShell check for exact `same verification evidence or path constraints` literal | `1` | `missing parity evidence: same verification evidence or path constraints` |

## Failures

### 1. Manual/autonomous parity focused checks
- File/Line: `skills/delivery-workflow/SKILL.md:21`; `skills/delivery-templates/SKILL.md:16`
- Error Excerpt:
```text
missing manual/autonomous parity: same verification
missing manual/autonomous parity: same verification rules
missing parity evidence: same verification evidence or path constraints
```
- Likely Root Cause: The documentation expresses parity semantically (for example, “same contracts, security checks, verification evidence, or path constraints”) but does not contain the exact literal phrases used by these focused checks. The first check was an overly literal probe; subsequent focused checks also intentionally required exact wording and therefore exited non-zero.

### 2. Allowed-path scope initial check
- File/Line: repository diff (no source line failure)
- Error Excerpt:
```text
out-of-scope paths: README.md, agents/architect.md, agents/tech-lead.md, agents/tester.md,
bin/install.mjs, commands/feature.md, commands/handoff.md, commands/plan.md,
commands/resume.md, commands/status.md, commands/task.md, opencode.jsonc, package.json,
skills/delivery-templates/templates/handoff.md, skills/delivery-templates/templates/tasks.schema.json,
skills/delivery-templates/templates/test-report.md
```
- Likely Root Cause: The working tree contains unrelated changes from other tasks. The focused T-09-only diff subsequently confirmed four T-09 source paths and exited `0`; the initial repository-wide scope check nevertheless failed as executed.

## Verification Summary
- Required-path verification passed.
- Roster, artifact contract, PM orchestration, overlap safety, retry/escalation, security, focused T-09 scope, and `git diff --check` passed.
- Three parity probes and one initial repository-wide scope probe exited non-zero; therefore this report cannot claim `PASS`.
