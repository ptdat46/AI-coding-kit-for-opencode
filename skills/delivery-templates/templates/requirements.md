# Requirements: <Feature Title>

- **Run ID:** `<run-id>`
- **Status:** `DRAFT | READY_FOR_REVIEW | APPROVED | BLOCKED | NEEDS_INFO`
- **Producer:** `business-analyst`
- **Consumers:** `solution-architect`, `qa-engineer`, `ui-designer` *(nếu có UI impact)*
- **Contract:** `1.0` — manifest phải tuân theo `skills/delivery-templates/templates/contract.schema.json`
- **Verification:** `<command>` — exit code: `<0 | non-zero>`
- **Artifact type:** `requirements`

> Khi handoff, tạo output contract manifest với `producer`, `consumers`, `status`, `artifacts` (path/type/required/sha256), `verification` (ran/commands), `risks`, `questions` và `blocking_issues`. Không coi tài liệu là approved nếu contract hoặc verification chưa hợp lệ.

## 1. Goal và Success Metrics
- **Problem:** <Vấn đề business cần giải quyết>
- **Goal:** <Kết quả mong muốn>
- **Success metrics:** <Chỉ số quan sát được>

## 2. Scope
### In scope
- <Capability / behavior 1>

### Non-goals
- <Điều rõ ràng không thuộc scope; không tự mở rộng yêu cầu>

## 3. Actors và Context
| Actor | Mục tiêu / quyền hạn business | Context / trigger |
|---|---|---|
| `<actor>` | <...> | <...> |

## 4. Use Cases
### UC-01: <Tên use case>
- **Primary actor:** `<actor>`
- **Trigger:** <Sự kiện bắt đầu>
- **Preconditions:** <Điều kiện trước khi thực hiện>
- **Main flow:**
  1. <Bước>
  2. <Bước>
- **Expected outcome:** <Kết quả quan sát được>
- **Alternatives / errors:** <Nhánh lỗi và behavior mong đợi>

## 5. Functional Requirements
| ID | Requirement (shall) | Actor | Priority | Trace |
|---|---|---|---|---|
| FR-001 | <Hệ thống phải ...> | `<actor>` | `must/should/could` | `UC-01` |

## 6. Non-functional / Policy Requirements
| ID | Requirement | Measure / constraint | Owner |
|---|---|---|---|
| NFR-001 | <...> | <Observable measure; policy owner nếu chưa chốt> | `<owner>` |

## 7. Business Rules Summary
- `BR-001`: <Tóm tắt; chi tiết nằm trong `business-rules.md`>

## 8. Edge Cases và Failure Modes
- <Ambiguous actor/permission/ownership: câu hỏi cần xác nhận và behavior tạm thời>
- <Duplicate/concurrent/retry request: idempotency hoặc expected outcome>
- <Missing/invalid/out-of-bound input: validation behavior>
- <Unavailable dependency / timeout: error, retry hoặc escalation policy>
- <Sensitive data / retention / audit: policy owner và blocking state nếu thiếu>

## 9. Assumptions, Dependencies và Open Questions
### Assumptions (chưa phải quyết định đã approved)
- <Assumption và cách validate>

### Dependencies
- <Artifact, team, policy hoặc external dependency>

### Questions
- **Q-001:** <Câu hỏi đóng; owner; deadline/impact>

## 10. Traceability và Acceptance Criteria
- Mỗi `FR-*`/`NFR-*` phải trace tới use case hoặc business rule.
- Mỗi behavior quan trọng phải có AC observable trong `acceptance-criteria.md`.
- Coverage gaps hoặc câu hỏi chưa trả lời phải nằm trong `questions`; blocker phải nằm trong `blocking_issues` của contract.

## 11. BA Boundary
BA mô tả business behavior và nhu cầu; **không quyết định architecture, framework, schema kỹ thuật, API implementation hoặc technical decomposition**. qa-engineer sở hữu test strategy, test execution và verification evidence.
