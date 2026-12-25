# Architecture: <Feature Title>
- Run ID: `<run-id>`
- Work Item ID: `<WI-xx>`
- Status: `DRAFT | APPROVED`
- Producer: `solution-architect`
- Consumers: `<comma-separated roles>`

## Allowed Paths / Permission Contract
- `allowed_paths` (required): `<exact paths from the approved task brief>`
- Write scope: chỉ được tạo/sửa artifacts nằm trong `allowed_paths`; không dùng wildcard hoặc path mặc định để mở rộng quyền.
- Enforcement: runtime phải validate metadata và áp dụng phép giao (`intersection_only`) giữa task brief và role boundary trước khi ghi; thiếu/không hợp lệ thì `BLOCKED`.
- `architect` migration alias: kế thừa nguyên vẹn `allowed_paths` và permission boundary của `solution-architect`, không có scope riêng.

## 1. Context and Goals
- Problem / user outcome: <...>
- In scope: <...>
- Non-goals: <...>
- Constraints and risk level: <...>

## 2. Architecture Boundaries
### Components and Ownership
| Component / boundary | Owner | Responsibility | Allowed dependencies |
|---|---|---|---|
| `<component>` | `<role/team>` | <...> | <...> |

### Trust and Data Boundaries
- AuthN boundary: <identity and authentication requirements>
- AuthZ boundary: <resource ownership / permission checks>
- Untrusted input boundary and validation: <...>
- Secrets / PII boundary: <handling and logging constraints>
- External integration boundary: <timeouts, retries, idempotency, failure behavior>

## 3. API Contract
| Interface | Consumer | Request / input schema | Response / output schema | Errors | AuthN / AuthZ |
|---|---|---|---|---|---|
| `<METHOD> <path or interface>` | `<role/service>` | `<schema or artifact>` | `<schema or artifact>` | `<400/401/403/404/409/5xx>` | <...> |

- Compatibility/versioning: <...>
- Validation and normalization: <...>

## 4. Data Contract and Model
### Entities / Tables
| Entity | Fields and types | Constraints / indexes | Owner | Migration notes |
|---|---|---|---|---|
| `<entity>` | <...> | <...> | <...> | <...> |

### Artifact / Event Data
- Input artifacts: <paths, schemas, required/stale rules>
- Output artifacts: <paths, schemas, required status>
- Event/message contract (if applicable): <schema, delivery, idempotency>

## 5. ADRs and Key Decisions
- `docs/adr/<ADR file>`: <decision and why>
- Alternatives rejected: <...>

## 6. Implementation Decomposition
| ID | Role | Deliverable | Depends on | Allowed paths | Verification | Risk |
|---|---|---|---|---|---|---|
| `<T-xx>` | `<role>` | <...> | `<T-xx or none>` | `<paths>` | `<command>` | `<low/medium/high>` |

- Dependency and parallelism notes: <...>
- Retry/escalation notes: maximum 2 retries per task; record concrete failure context and create `handoff.md` when blocked.

## 7. Quality and Failure Checks
- Contract/schema validation: <command and expected evidence>
- Security checks: <AuthN/AuthZ, validation, injection, secrets, migration safety>
- Compatibility/migration checks: <...>
- Verification evidence required: real command, exit code, concise excerpt.
- Failure states: `NEEDS_INFO` for ambiguity; `BLOCKED` for invalid/missing inputs or unresolved conflicts; `FAILED` for unrecoverable verification failure.

## 8. Handoff Contract
- `contract_version`: `1.0`
- `producer`: `solution-architect`
- `consumers`: `<roles>`
- Required artifacts: `<path/type/sha256 entries>`
- Status: `PENDING | IN_PROGRESS | DONE | BLOCKED | FAILED | NEEDS_INFO | READY_FOR_REVIEW`
- Verification: `<ran, commands, exit codes>`
- Risks: `<...>`
- Questions: `<...>`
- Blocking issues: `<...>`
