# Plan: Multi-agent delivery team với contract-based orchestration
- Run ID: `2026-12-24-multi-agent-delivery`
- Spec: `spec.md`
- UI Spec: `ui-spec.md` (không áp dụng; đây là toolkit/configuration feature)
- Trạng thái: Chờ Gate 2

## Decomposition Strategy
Triển khai theo các lớp contract-first để tránh role/command/workflow bị lệch schema. T-01 tạo baseline contract và schema mở rộng; T-02–T-04 có thể chạy song song để tạo role contracts; T-05–T-07 mở rộng state/DAG/workflow sau T-01; T-08 cập nhật commands sau khi workflow contract ổn định; T-09–T-10 cập nhật packaging/docs; T-11 tạo fixture/checks độc lập; T-12 tích hợp và kiểm tra toàn gói. Mỗi task chỉ sửa các path được liệt kê, có output artifact manifest và verification command cụ thể.

Parallel groups:
- `P1`: T-02, T-03, T-04 (role contracts; phụ thuộc T-01)
- `P2`: T-05, T-06, T-07 (state/schema, workflow policy, templates; phụ thuộc T-01)
- `P3`: T-09, T-10, T-11 (docs, packaging, fixtures/checks; phụ thuộc T-07 và/hoặc T-08 theo task)
- T-12 là integration gate cuối, chạy tuần tự.

Rủi ro chính được giảm thiểu bằng: contract version cố định `1.0`; owner execution vẫn dùng các role worker hiện có trong migration nhưng `role` target được biểu diễn riêng; không deploy/merge production; task có overlapping paths bị tách; mọi verification là static/schema/dry-run vì repository không có application test command.

## Task Breakdown
| ID | Owner | Role target | Title | Depends On | Parallel Group | Allowed Paths | Verification Command |
| --- | --- | --- | --- | --- | --- | --- | --- |
| T-01 | `backend-dev` | `tech-lead` | Chuẩn hóa artifact contract và mở rộng tasks schema | - | - | `.workspace/runs/2026-12-24-multi-agent-delivery/briefs/T-01.md`, `skills/delivery-templates/templates/tasks.schema.json`, `skills/delivery-templates/templates/contract.schema.json` | `node --input-type=module -e "import fs from 'node:fs'; JSON.parse(fs.readFileSync('skills/delivery-templates/templates/tasks.schema.json','utf8')); JSON.parse(fs.readFileSync('skills/delivery-templates/templates/contract.schema.json','utf8'));"` |
| T-02 | `backend-dev` | `product-manager` | Thêm PM role contract và intake/workflow artifacts | T-01 | P1 | `agents/product-manager.md`, `skills/delivery-templates/templates/pm-intake.md`, `skills/delivery-templates/templates/workflow-plan.schema.json` | `node --input-type=module -e "import fs from 'node:fs'; if(!fs.existsSync('agents/product-manager.md')) process.exit(1); JSON.parse(fs.readFileSync('skills/delivery-templates/templates/workflow-plan.schema.json','utf8'));"` |
| T-03 | `backend-dev` | `business-analyst` | Thêm BA role contract và requirements templates | T-01 | P1 | `agents/business-analyst.md`, `skills/delivery-templates/templates/requirements.md`, `skills/delivery-templates/templates/business-rules.md` | `node --input-type=module -e "import fs from 'node:fs'; for (const p of ['agents/business-analyst.md','skills/delivery-templates/templates/requirements.md','skills/delivery-templates/templates/business-rules.md']) if(!fs.existsSync(p)) process.exit(1);"` |
| T-04 | `backend-dev` | `solution-architect` | Chuẩn hóa Solution Architect contract và migration alias | T-01 | P1 | `agents/solution-architect.md`, `agents/architect.md`, `skills/delivery-templates/templates/architecture.md` | `node --input-type=module -e "import fs from 'node:fs'; for (const p of ['agents/solution-architect.md','agents/architect.md','skills/delivery-templates/templates/architecture.md']) if(!fs.existsSync(p)) process.exit(1);"` |
| T-05 | `backend-dev` | `tech-lead` | Mở rộng state machine, autonomy policy và audit event contract | T-01 | P2 | `skills/delivery-workflow/SKILL.md`, `rules/core-discipline.md`, `skills/delivery-templates/templates/state.schema.json` | `node --input-type=module -e "import fs from 'node:fs'; JSON.parse(fs.readFileSync('skills/delivery-templates/templates/state.schema.json','utf8'));"` |
| T-06 | `backend-dev` | `devops-engineer` | Thêm DevOps role contract và release/environment templates | T-01 | P2 | `agents/devops-engineer.md`, `skills/delivery-templates/templates/ci-plan.md`, `skills/delivery-templates/templates/environment-contract.md`, `skills/delivery-templates/templates/release-readiness.md` | `node --input-type=module -e "import fs from 'node:fs'; for (const p of ['agents/devops-engineer.md','skills/delivery-templates/templates/ci-plan.md','skills/delivery-templates/templates/environment-contract.md','skills/delivery-templates/templates/release-readiness.md']) if(!fs.existsSync(p)) process.exit(1);"` |
| T-07 | `backend-dev` | `qa-engineer` | Chuẩn hóa QA contract và worker/reviewer handoff metadata | T-01 | P2 | `agents/tester.md`, `agents/qa-engineer.md`, `skills/delivery-templates/templates/test-report.md`, `skills/delivery-templates/templates/handoff.md` | `node --input-type=module -e "import fs from 'node:fs'; for (const p of ['agents/qa-engineer.md','skills/delivery-templates/templates/test-report.md']) if(!fs.existsSync(p)) process.exit(1);"` |
| T-08 | `backend-dev` | `product-manager` | Cập nhật commands và dispatch policy cho manual/autonomous DAG | T-02,T-03,T-04,T-05,T-06,T-07 | - | `commands/feature.md`, `commands/plan.md`, `commands/task.md`, `commands/status.md`, `commands/resume.md`, `commands/handoff.md`, `opencode.jsonc`, `agents/tech-lead.md` | `node --input-type=module -e "import fs from 'node:fs'; for (const p of ['commands/feature.md','commands/plan.md','commands/task.md','agents/tech-lead.md']) if(!fs.existsSync(p)) process.exit(1);"` |
| T-09 | `backend-dev` | `tech-lead` | Cập nhật delivery skill, template skill và role roster docs | T-05,T-08 | P3 | `skills/delivery-workflow/SKILL.md`, `skills/delivery-templates/SKILL.md`, `AGENTS.md`, `rules/core-discipline.md` | `node --input-type=module -e "import fs from 'node:fs'; for (const p of ['skills/delivery-workflow/SKILL.md','skills/delivery-templates/SKILL.md','AGENTS.md']) if(!fs.existsSync(p)) process.exit(1);"` |
| T-10 | `backend-dev` | `devops-engineer` | Cập nhật package/installer và README usage | T-06,T-08 | P3 | `package.json`, `bin/install.mjs`, `README.md` | `node --check bin/install.mjs && node --input-type=module -e "import fs from 'node:fs'; JSON.parse(fs.readFileSync('package.json','utf8'));"` |
| T-11 | `backend-dev` | `qa-engineer` | Tạo fixture và static validation cho contracts, DAG và state transitions | T-01,T-05,T-08 | P3 | `fixtures/multi-agent-delivery/**`, `scripts/validate-delivery-contracts.mjs`, `skills/delivery-templates/templates/*.schema.json` | `node scripts/validate-delivery-contracts.mjs` |
| T-12 | `backend-dev` | `tech-lead` | Integration verification và release-readiness evidence | T-09,T-10,T-11 | - | `.workspace/runs/2026-12-24-multi-agent-delivery/reports/**`, `.workspace/runs/2026-12-24-multi-agent-delivery/plan.md` | `node --check bin/install.mjs && node scripts/validate-delivery-contracts.mjs && npm pack --dry-run` |

## Input/Output Artifacts
- Input chung: `research.md`, `spec.md`, repository hiện tại và direct dependency outputs.
- T-01: `contract.schema.json`, extended `tasks.schema.json`.
- T-02–T-07: role definitions và role-specific templates/schemas.
- T-08–T-10: updated commands, workflow/rules, package/installer/docs.
- T-11: validation script và fixtures hợp lệ/không hợp lệ.
- T-12: `.workspace/.../reports/integration-report.md` với command/exit code evidence.

## Acceptance Criteria Mapping
- AC-01–AC-06: T-02, T-03, T-04, T-06, T-07.
- AC-07–AC-10: T-01, T-05, T-08, T-11.
- AC-11–AC-14: T-05, T-08, T-11.
- AC-15–AC-17: T-09, T-10, T-12.

## Scope-change corrective mapping — T-13

- **Ngày:** 2026-12-24
- **Người phê duyệt:** User (scope-change approval cho T-09 bị BLOCKED)
- **Người ghi nhận:** `solution-architect` (subagent)
- **Mục tiêu:** Khắc phục narrowly scoped các parity probes của T-09 mà không thay đổi application code hoặc mở rộng allowed paths.
- **Dependency:** T-13 phụ thuộc `T-09` và chỉ được chuyển sang `READY` sau khi T-09 được ghi nhận `BLOCKED`/retry `2/2`; T-12 tiếp tục phụ thuộc T-09, T-10, T-11 và không được coi T-09 hoàn tất cho đến khi corrective verification pass.
- **Allowed paths:** Giữ chính xác bốn path của T-09: `skills/delivery-workflow/SKILL.md`, `skills/delivery-templates/SKILL.md`, `AGENTS.md`, `rules/core-discipline.md`.
- **Acceptance mapping:** T-13 bổ sung bằng chứng cho AC-07, AC-11, AC-13 và AC-14: manual/autonomous parity phải nêu rõ cùng verification rules, cùng verification evidence và cùng path constraints; các coding/security/retry rules hiện tại không bị weaken.
- **Verification:** Chạy focused parity/scope checks trên bốn path; parse `tasks.json` và `state.json` bằng Node; không dùng repository-wide diff probe làm tiêu chí duy nhất vì có thay đổi hợp lệ từ task khác.

## Rollback / Migration Notes
- Đây là thay đổi trên feature branch; rollback bằng revert theo task boundary, không sửa migration đã áp dụng.
- Giữ `agents/architect.md` và `agents/tester.md` làm alias/migration tối thiểu cho đến khi mọi command và installer dùng tên mới; không xóa alias trong cùng task với việc tạo role mới.
- Không đổi permission để bypass AuthN/AuthZ, security checks, verification hoặc Gate 3. Nếu schema conflict không thể giải quyết, dừng `BLOCKED` và tạo handoff thay vì nới contract tùy tiện.
