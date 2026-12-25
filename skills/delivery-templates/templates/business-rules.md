# Business Rules: <Feature Title>

- **Run ID:** `<run-id>`
- **Status:** `DRAFT | READY_FOR_REVIEW | APPROVED | BLOCKED | NEEDS_INFO`
- **Producer:** `business-analyst`
- **Consumers:** `solution-architect`, `qa-engineer`, `backend-dev`, `frontend-dev` *(khi behavior liên quan)*
- **Contract:** `1.0` — output manifest phải tuân theo `skills/delivery-templates/templates/contract.schema.json`
- **Verification:** `<command>` — exit code: `<0 | non-zero>`
- **Artifact type:** `business-rules`

> Handoff phải có manifest metadata: `producer`, `consumers`, `status`, `artifacts` với `path/type/required/sha256`, `verification` với command/exit code, `risks`, `questions` và `blocking_issues`. Rule chưa rõ owner hoặc policy phải được đánh dấu, không được tự suy diễn.

## 1. Rule Catalogue
| ID | Rule name | Priority | Status | Source / owner |
|---|---|---|---|---|
| BR-001 | <Tên rule> | `must/should` | `proposed/approved/blocked` | `<policy hoặc business owner>` |

## 2. Rule Definitions
### BR-001: <Tên rule>
- **Statement:** Khi <điều kiện>, business phải <behavior bắt buộc>.
- **Scope / actors:** <Actor, object và phạm vi áp dụng>
- **Trigger:** <Sự kiện kích hoạt>
- **Preconditions:** <Điều kiện áp dụng>
- **Decision logic:**
  1. Nếu <condition>, thì <outcome>.
  2. Nếu không, thì <outcome khác>.
- **Exceptions / precedence:** <Ngoại lệ và rule nào ưu tiên nếu xung đột>
- **Inputs / outputs:** <Business data vào và kết quả quan sát được; không mô tả implementation>
- **Audit / notification expectation:** <Nếu có; owner policy nếu chưa chốt>
- **Traceability:** `requirements: FR-___`; `user-story: US-___`; `AC: AC-___`
- **Examples:**
  - Given <context>, when <event>, then <result>.
- **Counter-examples / edge cases:**
  - <Boundary, duplicate, concurrent, expired, missing hoặc invalid case và expected result>
- **Verification hint:** <Behavior QA có thể kiểm tra; không thay test plan của `qa-engineer`>

## 3. Cross-rule Precedence
- <Nếu hai rules xung đột, nêu thứ tự ưu tiên hoặc owner cần quyết định.>
- <Không dùng phần này để quyết định architecture hoặc implementation strategy.>

## 4. Edge Cases và Unresolved Questions
- **EC-001:** <Biên giá trị / trạng thái bất thường; expected behavior hoặc `NEEDS_INFO`>
- **Q-001:** <Câu hỏi nghiệp vụ đóng; owner; impact nếu chưa trả lời>
- **BLOCK-001:** <Thông tin/policy thiếu khiến không thể phát hành rule như ready>

## 5. BA Boundary
Business rules mô tả policy và behavior của business. BA **không quyết định architecture, framework, database/API implementation hoặc technical decomposition**. qa-engineer sở hữu test strategy, test cases, execution và evidence; phần `Verification hint` chỉ hỗ trợ traceability.

## 6. Handoff Checklist
- [ ] Mỗi rule có ID duy nhất, actor/scope, trigger, điều kiện và outcome.
- [ ] Ngoại lệ, boundary cases, precedence và conflicting rules đã được ghi rõ.
- [ ] Mỗi rule trace được về requirement/story/acceptance criterion.
- [ ] Assumption, question, risk và blocker được tách riêng; không giấu ambiguity trong statement.
- [ ] Output contract có đúng producer/consumers/status/artifact metadata/verification.
