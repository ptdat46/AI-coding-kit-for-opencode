# CI Plan: <work-item-id>

- **Contract version:** `1.0`
- **Producer:** `devops-engineer`
- **Consumers:** `<tech-lead, backend-dev, frontend-dev, qa-engineer, code-reviewer>`
- **Status:** `PENDING | IN_PROGRESS | DONE | BLOCKED | FAILED | NEEDS_INFO`
- **Risk level:** `low | medium | high | critical`

## 1. Scope và policy
- **Source/build scope:** `<paths or components>`
- **Allowed paths:** `<exact paths from task brief>`
- **Mode:** `autonomous | manual`
- **Staging policy:** `<not allowed | artifacts only | deploy staging when approved>`
- **Production policy:** `Không tự động merge hoặc deploy production.`
- **Required approvals:** `<Gate/owner>`

## 2. Pipeline stages
| Stage | Command / action | Required gate | Artifact / evidence | Failure action |
| --- | --- | --- | --- | --- |
| Validate | `<command>` | schema/config valid | `<evidence>` | stop |
| Build | `<command>` | reproducible build | `<immutable artifact>` | stop |
| Test | `<command>` | tests pass | `<test report>` | stop |
| Security | `<lint/SAST/dependency check>` | no blocking finding | `<report>` | block/escalate |
| Package | `<command>` | checksum/provenance recorded | `<artifact + sha256>` | stop |
| Staging | `<approved action or N/A>` | policy + approval | `<staging evidence>` | rollback/block |

## 3. Secrets boundary
- CI logs, artifacts and prompts **must never contain secret values**.
- Reference secrets only by secret-manager key/name: `<SECRET_MANAGER_REF>`; never paste values here.
- Declare injection point, least-privilege scope, rotation owner and masking behavior: `<details>`.
- Pull requests and untrusted forks must not receive production credentials.

## 4. Artifacts and reproducibility
- **Inputs:** `<contract/artifact paths and hashes>`
- **Outputs:** `<artifact paths, type and retention>`
- **Pinned tool/runtime versions:** `<versions>`
- **Provenance/checksum:** `<method>`
- **Cache policy:** `<safe cache keys and invalidation>`

## 5. Health, observability và rollback gate
- **Pre-release health checks:** `<endpoint/check/query, timeout, expected result>`
- **Signals:** `<logs, metrics, traces, alert names>`; no PII or credentials.
- **Rollback trigger:** `<failed gate, SLO breach, health check>`
- **Rollback command/procedure:** `<approved reversible procedure>`
- **Rollback owner and evidence:** `<owner / artifact path>`

## 6. Verification
| Command | Exit code | Excerpt / artifact |
| --- | ---: | --- |
| `<verification_cmd>` | `<0>` | `<short evidence>` |

- **Blocking issues:** `<none or list>`
- **Risks:** `<none or list>`
- **Questions:** `<none or list>`
