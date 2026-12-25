# Release Readiness: <work-item-id>

- **Contract version:** `1.0`
- **Producer:** `devops-engineer`
- **Consumers:** `<product-manager, tech-lead, qa-engineer, code-reviewer>`
- **Status:** `PENDING | IN_PROGRESS | DONE | BLOCKED | FAILED | READY_FOR_REVIEW`
- **Release candidate:** `<immutable artifact/version + sha256>`
- **Target:** `staging | production`

## 1. Readiness checklist
- [ ] Approved scope and dependency contracts are `DONE`.
- [ ] CI build, tests and security checks passed with real exit codes.
- [ ] Artifact is immutable and provenance/checksum is recorded.
- [ ] Environment configuration is validated; no secret values are present in artifacts/logs.
- [ ] Staging policy and required human approval are recorded before any staging deploy.
- [ ] Readiness/liveness, smoke checks and dependency health checks passed.
- [ ] Observability dashboards, alerts and on-call owner are ready.
- [ ] Rollback trigger, procedure, owner and verification evidence are defined.
- [ ] Production merge/deploy is **not** automated by autonomous mode.

## 2. Secrets boundary
- Secret values, tokens, passwords, private keys and raw credentials are never stored in release artifacts, logs or reports.
- Reference only the approved secret manager key/name and least-privilege access boundary: `<SECRET_MANAGER_REF>`.
- Production credentials require explicit human approval and must not be exposed to CI, untrusted forks or autonomous deployment.

## 3. Evidence
| Gate | Command/check | Exit code | Artifact or excerpt | Owner |
| --- | --- | ---: | --- | --- |
| Build | `<command>` | `<0>` | `<path/hash>` | `<owner>` |
| Test | `<command>` | `<0>` | `<report>` | `<owner>` |
| Security | `<command>` | `<0>` | `<report>` | `<owner>` |
| Health | `<check>` | `<0>` | `<evidence>` | `<owner>` |
| Staging | `<approved action/check>` | `<0>` | `<deployment record>` | `<owner>` |

## 4. Rollback plan
- **Trigger:** `<health check/SLO/alert threshold>`
- **Last known good artifact:** `<version + sha256>`
- **Procedure:** `<approved reversible steps>`
- **Approver:** `<human role; required for production>`
- **Verification after rollback:** `<health/smoke commands and expected results>`
- **Data/migration safety:** `<backward-compatible or explicit recovery plan>`

## 5. Decision
- **Recommendation:** `READY | NOT_READY | BLOCKED | NEEDS_INFO`
- **Required approval:** `<Gate/owner>`
- **Blocking issues:** `<none or list>`
- **Residual risks:** `<none or list>`
- **Questions:** `<none or list>`

## 6. Handoff contract
- **Input contracts:** `<paths and hashes>`
- **Output artifacts:** `<paths, type, required, sha256>`
- **Verification ran:** `<true/false>`
- **Verification command(s):** `<commands and exit codes>`
- **Produced at:** `<ISO-8601 timestamp>`
