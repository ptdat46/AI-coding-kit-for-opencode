# Spec: Multi-agent delivery team với contract-based orchestration

- **Run ID:** `2026-12-24-multi-agent-delivery`
- **Working language:** Tiếng Việt
- **Status:** Draft — chờ Gate 1

## 1. Mục tiêu

Mở rộng coding toolkit hiện tại thành một delivery team nhiều agent phản ánh các vai trò trong một team IT production. `product-manager` (PM) là entry point nhận prompt từ người dùng và là workflow orchestrator. PM phân rã yêu cầu, gọi đúng role, điều phối các workstream độc lập song song, kiểm tra handoff contracts và tổng hợp kết quả.

Toolkit phải hỗ trợ hai mode:

- `autonomous`: PM tự chạy delivery workflow đến `READY_FOR_REVIEW` hoặc `BLOCKED`/`NEEDS_INFO`; không tự merge production hoặc deploy production.
- `manual`: người dùng có thể gọi từng role/phase, nhưng mọi role vẫn bắt buộc đọc input contract và tạo output contract.

Giải pháp phải tận dụng các rules, skills, templates và delivery gates hiện tại; không thiết kế lại coding rules từ đầu.

## 2. Phạm vi

### In scope

1. Thêm role `product-manager` làm entry point và orchestrator.
2. Thêm role `business-analyst` riêng.
3. Tách trách nhiệm của `tech-lead` khỏi orchestration: Tech Lead là technical authority.
4. Chuẩn hóa `architect` thành vai trò `solution-architect` về mặt trách nhiệm và contract.
5. Thêm role `devops-engineer` cho CI/CD, environment, staging, observability và release readiness.
6. Đổi display/contract của `tester` thành `qa-engineer` nhưng giữ khả năng tương thích nội bộ tối thiểu nếu cần trong migration của feature branch.
7. Giữ và mở rộng các role `ui-designer`, `backend-dev`, `frontend-dev`, `code-reviewer`.
8. Chuẩn hóa artifact input/output contracts, version, producer/consumer, status, verification và blocking issues.
9. Mở rộng `state.json`/`tasks.json` để biểu diễn mode, role, dependency DAG, parallel group, artifacts và execution state.
10. Hỗ trợ dispatch workstream độc lập song song, có dependency và resource/allowed-path safety.
11. Thêm autonomous governance, escalation và audit event log.
12. Cập nhật commands, templates, workflow skill, permissions, packaging và README.
13. Giữ artifact-first delivery, bounded retries, human Approval Gates và các coding/security/UI rules hiện tại.

### Out of scope

1. Không tự động merge vào production.
2. Không tự động deploy production.
3. Không xây web dashboard hoặc message queue/database orchestration service trong phiên bản này.
4. Không hardcode domain payment vào engine; payment chỉ có thể là documentation/example fixture.
5. Không bắt buộc mọi feature gọi tất cả role; PM chọn dynamic team theo feature type và risk.
6. Không để agent tự do giao tiếp dựa trên chat history; artifact contract là nguồn sự thật.
7. Không giữ flow cũ như một compatibility target; thay đổi sẽ được thực hiện trên feature branch rồi merge và xóa branch theo quy trình của người dùng.
8. Không để `explorer` là team role chính. Khả năng repository discovery được phân bổ cho PM, Solution Architect, Tech Lead, QA và DevOps theo trách nhiệm.

## 3. Vai trò và trách nhiệm

| Role | Trách nhiệm | Không chịu trách nhiệm |
|---|---|---|
| `product-manager` | Nhận prompt; intake; xác định mục tiêu/scope/risk; chọn team; tạo và điều phối DAG; kiểm tra contracts; xử lý blocker; tổng hợp kết quả | Không implement application code; không thay QA/code review |
| `business-analyst` | User stories, business rules, acceptance criteria, use cases, edge cases và câu hỏi nghiệp vụ | Không quyết định architecture; không thay QA verification |
| `solution-architect` | Architecture, boundaries, API/data contracts, data model, ADR và implementation decomposition | Không thay developer implement |
| `tech-lead` | Technical governance, coding/integration standards, technical decisions, conflict resolution và technical quality gate | Không làm workflow orchestrator cấp cao |
| `ui-designer` | User flow, screen/component spec, design states, accessibility, responsive behavior và design tokens | Không edit application source code |
| `backend-dev` | Backend/API/domain/database/AuthN/AuthZ/integration/tests theo brief và contracts | Không tự thay đổi requirements hoặc API contract đã approved |
| `frontend-dev` | UI implementation, API integration, accessibility, responsive behavior và UI tests theo `DESIGN.md`/`ui-spec.md` | Không tự đoán API khi contract thiếu |
| `devops-engineer` | CI/CD, build, environment, secrets boundary, staging, health checks, observability và rollback/release artifacts | Không production deploy autonomous |
| `qa-engineer` | Test strategy, test cases, test execution, regression, E2E và evidence với exit code thật | Không sửa application source code |
| `code-reviewer` | Fresh-context review về scope, security, engineering, UI consistency và test evidence | Không sửa source code |

## 4. User flow và lifecycle

### 4.1 Autonomous mode

```text
User prompt
  -> PM intake + risk classification
  -> BA requirements (nếu cần)
  -> Solution Architect + QA test design + UI/UX (có thể song song)
  -> Tech Lead technical review
  -> PM tạo implementation DAG
  -> Backend + Frontend/UI + DevOps workstreams (parallel khi dependencies cho phép)
  -> Integration/staging readiness
  -> QA verification
  -> Code Reviewer
  -> Tech Lead final technical check
  -> PM summary
  -> READY_FOR_REVIEW | BLOCKED | NEEDS_INFO
```

Autonomous mode phải dừng và yêu cầu người dùng khi gặp ambiguity, risk policy không được tự quyết, contract conflict không giải quyết được, hoặc retry vượt giới hạn.

### 4.2 Manual mode

Người dùng có thể gọi PM hoặc từng role/phase. Agent được gọi vẫn phải:

1. Đọc các artifact nằm trong `input_artifacts`.
2. Validate `input_contract` và dependency status.
3. Chỉ sửa paths được phép.
4. Ghi artifact output và output contract.
5. Trả standard worker JSON.

Manual mode không được bypass security checks, verification evidence, hoặc scope/allowed-path constraints.

## 5. Contract model

Mọi handoff sử dụng manifest JSON versioned, được lưu trong run directory. Contract tối thiểu:

```json
{
  "contract_version": "1.0",
  "run_id": "2026-12-24-multi-agent-delivery",
  "work_item_id": "WI-01",
  "producer": "business-analyst",
  "consumers": ["solution-architect", "qa-engineer", "ui-designer"],
  "status": "DONE",
  "artifacts": [
    {
      "path": "artifacts/requirements/user-stories.md",
      "type": "user-stories",
      "required": true,
      "sha256": "..."
    }
  ],
  "input_contracts": [],
  "verification": {
    "ran": true,
    "commands": []
  },
  "blocking_issues": [],
  "questions": [],
  "produced_at": "..."
}
```

Contract phải xác định producer, consumers, artifact path/type, status, verification, risks/questions và blocking issues. Consumer không được sử dụng artifact thiếu, stale hoặc không đúng schema.

Các artifact package chính:

- PM: `intake.md`, `team-selection.json`, `workflow-plan.json`.
- BA: `requirements.md`, `user-stories.md`, `business-rules.md`, `acceptance-criteria.md`.
- Architect: `architecture.md`, `api-contract.yaml`, `data-model.md`, `adr/*.md`.
- UI/UX: `ui-spec.md`, `user-flows.md`, `screen-states.md`.
- QA: `qa-test-plan.md`, `test-cases.md`, `test-report.md`.
- DevOps: `ci-plan.md`, `environment-contract.md`, `release-readiness.md`.
- Worker/reviewer: implementation, test và review reports theo templates hiện tại.

## 6. DAG và parallelism

`workflow-plan.json` và `tasks.json` phải hỗ trợ:

- `id`, `role`, `owner`, `status`;
- `depends_on`;
- `input_artifacts`, `output_artifacts`;
- `parallel_group`;
- `allowed_paths`;
- `verification_cmd`;
- `risk_level`;
- `retry_count` và `max_retries`.

PM chỉ dispatch task khi tất cả dependency đã `DONE` và input contracts hợp lệ. Tasks không có dependency chung có thể chạy song song. Các task có overlapping write paths hoặc resource lock xung đột phải chạy tuần tự.

QA có thể tạo test strategy từ BA/architecture trước khi implementation hoàn tất. Frontend có thể scaffold song song, nhưng API integration yêu cầu API contract hợp lệ. DevOps có thể chuẩn bị CI/build/staging song song với implementation.

## 7. State machine và gates

Các phase chính:

```text
INTAKE -> ANALYSIS -> ARCHITECTURE -> PLAN -> IMPLEMENTATION
-> INTEGRATION -> QA -> REVIEW -> READY_FOR_REVIEW
```

Các terminal/interruption states:

```text
BLOCKED | NEEDS_INFO | FAILED | READY_FOR_REVIEW
```

Human approval gates vẫn giữ:

- Gate 1: approve spec/requirements/architecture boundary.
- Gate 2: approve delivery plan/DAG/tasks.
- Gate 3: approve final diff/PR summary.

Trong autonomous mode, PM được tự động chạy giữa các gate nhưng không được tự động coi Gate 3 là approval production. `state.json` cần lưu `mode`, approvals, current phase, active work items, retry counts, blockers, autonomy policy và audit events.

## 8. Failure, retry và escalation

- `NEEDS_INFO`: dừng workflow, PM hỏi user câu hỏi đóng.
- Contract/schema mismatch: không dispatch consumer; báo producer và PM.
- Verification fail hoặc review blocking: retry đúng task tối đa 2 lần.
- Mỗi retry phải ghi `Fix Context` chỉ gồm lỗi thực tế vào task brief.
- Vượt 2 retries: `BLOCKED`, tạo `handoff.md`, nêu evidence và các lựa chọn xử lý.
- Scope change: sửa spec trước, sau đó plan/tasks, xin user confirmation rồi mới resume.
- Không được bypass test, lint, typecheck, security hoặc reviewer để ép workflow xanh.

## 9. Security và production safeguards

- PM không được tự cấp quyền vượt `allowed_paths`.
- Secrets không xuất hiện trong artifact, prompt, log hoặc report.
- Agent phải enforce AuthN/AuthZ, validation, injection safety và migration safety theo security rules hiện tại.
- DevOps phải mô tả environment/secrets boundary, health check và rollback khi feature có deployment impact.
- Autonomous mode chỉ tạo release/staging artifacts và có thể deploy staging nếu policy cho phép; không tự deploy production.
- Payment/high-risk features phải tự động yêu cầu security review hoặc Tech Lead confirmation theo risk policy.

## 10. Acceptance Criteria

- **AC-01:** Có `product-manager` agent nhận user prompt và tạo PM intake/workflow artifacts.
- **AC-02:** Có `business-analyst` agent tạo user stories, business rules và acceptance criteria từ PM intake.
- **AC-03:** Có `solution-architect` contract rõ ràng cho architecture, API/data contracts và ADR.
- **AC-04:** `tech-lead` không còn là workflow orchestrator duy nhất; trách nhiệm technical authority được mô tả và enforced.
- **AC-05:** Có `devops-engineer` agent với output cho CI/CD, environment, staging/release readiness và rollback.
- **AC-06:** `tester` được chuẩn hóa thành `qa-engineer` về role contract và có thể chuẩn bị test song song trước implementation.
- **AC-07:** Mỗi role trong team core có `accepted_inputs`, `produced_outputs`, schemas/contracts, allowed paths, quality checks và failure states.
- **AC-08:** Artifact contract có version, producer, consumer, required artifacts, status, verification, risks/questions và blocking issues.
- **AC-09:** `tasks.json`/workflow plan biểu diễn được dependency DAG, parallel groups, input/output artifacts và retry state.
- **AC-10:** PM dispatch được các task độc lập song song và không dispatch task khi dependency/contract chưa hợp lệ.
- **AC-11:** Toolkit hỗ trợ `autonomous` và `manual` mode; manual invocation vẫn contract-first.
- **AC-12:** Autonomous mode tự chạy được tới `READY_FOR_REVIEW` nhưng không tự merge/deploy production.
- **AC-13:** Existing coding, security, UI consistency, TDD, delivery workflow và review rules được tái sử dụng hoặc mở rộng, không bị weaken.
- **AC-14:** Bounded retry tối đa 2 lần/task, escalation và scope-change protocol được lưu trong artifacts.
- **AC-15:** README/docs mô tả role matrix, input/output contracts, autonomous/manual usage và ví dụ payment generic không hardcode domain.
- **AC-16:** Installer/package đưa đủ agent, command, skill/template mới vào installation output.
- **AC-17:** Verification cho toolkit chạy được bằng các check phù hợp với repository; không claim PASS nếu package không có test command.

## 11. Verification strategy

- Static contract validation cho agent frontmatter, role roster, JSON schemas và package file inclusion.
- Documentation/fixture test cho PM -> BA -> Architect -> parallel workstreams -> QA -> Review.
- Schema tests cho valid/invalid handoff contracts và task DAG.
- State transition tests cho autonomous/manual, blocker, retry, Gate 1/2/3 và READY_FOR_REVIEW.
- Installer dry-run/packaging verification.
- Security review đảm bảo không có permission bypass, secret leakage hoặc production deploy tự động ngoài policy.

## 12. Open assumptions

- Orchestration vẫn file-based trong phiên bản này; chưa có long-running scheduler riêng.
- Parallel dispatch dùng khả năng subagent hiện có và artifact state; conflict locking cần được biểu diễn bằng task metadata/policy.
- `architect` có thể được rename thành `solution-architect` trong feature branch; migration details sẽ nằm trong Plan.
- `tester` có thể giữ internal alias trong migration nếu cần, nhưng public role contract/display name là `qa-engineer`.

## 13. Scope-change corrective change — T-13

- **Ngày:** 2026-12-24
- **Người phê duyệt:** User (scope-change approval cho T-09 bị BLOCKED)
- **Người ghi nhận:** `solution-architect` (subagent)
- **Phạm vi hẹp:** Không thay đổi product scope hoặc application code. T-13 chỉ cập nhật đúng bốn path T-09 đã được phê duyệt: `skills/delivery-workflow/SKILL.md`, `skills/delivery-templates/SKILL.md`, `AGENTS.md`, `rules/core-discipline.md`.
- **Lý do:** Independent verification của T-09 đạt các kiểm tra khác nhưng fail các probe yêu cầu bằng chứng literal cho manual/autonomous parity (`same verification`, `same verification rules`, và `same verification evidence or path constraints`). Repository-wide scope probe cũng bị nhiễu bởi thay đổi của task khác; focused T-09 scope probe đã pass.
- **Corrective requirement:** T-13 phải bổ sung wording/contract evidence rõ ràng rằng `manual` và `autonomous` dùng cùng verification rules/evidence và cùng path constraints; không nới security, retry, contract-first hoặc allowed-path rules. Sau T-13, chạy focused checks trên đúng bốn path và JSON parse checks của run artifacts.
