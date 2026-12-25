# Environment Contract: <work-item-id>

- **Contract version:** `1.0`
- **Producer:** `devops-engineer`
- **Consumers:** `<solution-architect, backend-dev, frontend-dev, qa-engineer, tech-lead>`
- **Status:** `PENDING | IN_PROGRESS | DONE | BLOCKED | FAILED | NEEDS_INFO`
- **Owner:** `<named role/team>`

## 1. Environment matrix
| Environment | Purpose | Data policy | Deploy authority | Allowed autonomy | Promotion gate |
| --- | --- | --- | --- | --- | --- |
| local | development | synthetic/local only | developer | manual | tests |
| CI | validation | no production data | CI policy | automated checks | build/test/security pass |
| staging | integration/rehearsal | masked/synthetic | `<owner>` | `<artifacts only or approved staging deploy>` | health + approval |
| production | live service | governed production data | human operator | **never autonomous** | Gate 3 + explicit approval |

## 2. Configuration ownership
| Variable/config key | Required | Non-secret or secret reference | Owner | Validation / default |
| --- | --- | --- | --- | --- |
| `<CONFIG_KEY>` | `<yes/no>` | `<non-secret / SECRET_MANAGER_REF>` | `<owner>` | `<rule>` |

Do not put secret values, tokens, passwords, private keys or credentials in this document. Secret references must identify the approved secret manager and access boundary only.

## 3. Secrets Boundary
- **Secret source:** `<approved secret manager reference>`; this document contains references only, never secret values.
- **Access boundary:** `<approved workload identity/service account and environment scope>`; grant least privilege and deny cross-environment access.
- **Rotation and exposure:** `<rotation policy>`; do not copy secrets into artifacts, logs, reports, or client-visible configuration.
- **Failure handling:** block promotion or deployment when the reference, authorization, or policy check fails; do not bypass the boundary.

## 4. Network and access boundary
- **AuthN/AuthZ:** `<identity, service account and resource permission>`
- **Least privilege:** `<roles/scopes>`
- **Ingress/egress allowlist:** `<approved destinations>`
- **Untrusted input validation:** `<boundary and schema>`
- **Production credential isolation:** staging/CI cannot access production credentials or data.

## 4. Health checks and observability
- **Readiness:** `<endpoint/query>`, expected `<status/result>`, timeout `<duration>`.
- **Liveness:** `<endpoint/query>`, expected `<status/result>`, timeout `<duration>`.
- **Dependency checks:** `<database/queue/external service checks>` without exposing sensitive data.
- **Metrics:** `<availability, latency, error rate and saturation>`.
- **Logs/traces:** `<structured fields and retention>`; redact PII, secrets and auth headers.
- **Alerts and owner:** `<alert thresholds / on-call owner>`.

## 5. Staging and rollback policy
- Staging deployment is allowed only when this policy, dependency status and required approval are satisfied: `<approval evidence>`.
- Record immutable artifact identity and checksum before promotion: `<artifact reference>`.
- **Rollback trigger:** `<health/SLO/release gate>`.
- **Rollback procedure:** `<version/artifact and reversible command>`.
- **Rollback verification:** rerun readiness, liveness and key smoke checks; record exit codes.
- Production rollback remains a human-approved operation; no autonomous production deployment.

## 6. Contract verification
- **Input contracts:** `<paths and hashes>`
- **Verification command:** `<command>`
- **Exit code:** `<0 or actual code>`
- **Blocking issues:** `<none or list>`
- **Risks:** `<none or list>`
- **Questions:** `<none or list>`
