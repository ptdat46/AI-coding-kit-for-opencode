# Research: Multi-agent delivery team

- Run ID: `2026-12-24-multi-agent-delivery`
- Phạm vi: khảo sát repository `D:\Code\AI-coding-kit-for-opencode`; không sửa application source code.

## 1. Kiến trúc hiện tại

- Đây là package Node.js ESM (`package.json`: `type: module`), package manager không được khai báo; `package.json` chỉ có metadata, `bin` và `engines.node >=18`, không có `scripts`.
- Sản phẩm là kit tech-stack-agnostic cho OpenCode V2, phân tách thành `agents/`, `commands/`, `rules/`, `skills/`, `bin/`, `opencode.jsonc` (`README.md:1-5`, `package.json:10-22`).
- `opencode.jsonc` đặt `default_agent: tech-lead`, nạp `~/.config/opencode/rules/*.md`, khai báo permission mặc định và các model override tùy chọn (`opencode.jsonc:3-9`, `:11-24`, `:27-45`).
- Delivery state được lưu file-based dưới `.workspace/runs/<run-id>/`; `latest.json` trỏ run hiện hành và `state.json`/`tasks.json`/reports hỗ trợ resume (`skills/delivery-workflow/SKILL.md:18-26`).
- Luồng hiện có: `INTAKE -> RESEARCH -> [UI DESIGN] & SPEC -> Gate 1 -> PLAN -> Gate 2 -> TASK LOOP [Dev -> Tester -> Reviewer] -> Final Verification -> Gate 3 -> DONE` (`skills/delivery-workflow/SKILL.md:10-15`).
- Installer là `bin/install.mjs`; nó copy agents/commands/rules/skills vào OpenCode config, hỗ trợ `--lang vi|en`, `--dry-run`, `--uninstall`, MCP options và backup (`bin/install.mjs:38-117`, `:136-178`).

## 2. Thành phần và symbols liên quan

- `agents/tech-lead.md`: primary controller; được phép dispatch `explorer`, `architect`, `ui-designer`, `backend-dev`, `frontend-dev`, `tester`, `code-reviewer` (`:34-57`); quản lý gates và không sửa application source (`:79-85`).
- `agents/explorer.md`: read-only mapper, phải xác định stack/layout/commands và ghi `research.md`; chỉ cho edit `.workspace/**` (`:27-41`).
- `agents/architect.md`: viết `spec.md`, ADR, `plan.md`, `tasks.json`, task briefs; PLAN yêu cầu `owner`, `depends_on`, `allowed_paths`, AC và `verification_cmd` (`:24-34`).
- `agents/ui-designer.md`: sở hữu `DESIGN.md` và feature `ui-spec.md`, không edit application code/stylesheets (`:27-35`).
- `agents/backend-dev.md` và `agents/frontend-dev.md`: mỗi worker chỉ thực hiện một brief trong `allowed_paths`, chạy `verification_cmd`, có thể trả `BLOCKED` (`backend-dev.md:21-31`, `frontend-dev.md:21-30`).
- `agents/tester.md`: chạy command thật cho typecheck/lint/build/unit/integration/E2E, ghi exit code; thiếu command/dependency thì `BLOCKED` (`:27-44`).
- `agents/code-reviewer.md`: fresh-context, chỉ review `git diff` và ghi report `.workspace`, dùng `code-review-gate` (`:30-38`).
- `commands/feature.md`: tạo run/intake/state, dispatch explorer -> UI (nếu cần) -> architect SPEC, dừng Gate 1 (`:10-18`).
- `commands/plan.md`: architect tạo `plan.md`, `tasks.json`, briefs; kiểm tra task metadata rồi dừng Gate 2 (`:11-16`).
- `commands/task.md`: chọn task pending có dependencies DONE, chạy owner -> tester -> reviewer, retry tối đa 2, final verification rồi Gate 3 (`:11-23`).
- `commands/init-project.md`: explorer -> discovery Q&A -> recommendation/confirmation -> ghi `AGENTS.md`, `DESIGN.md`, `.opencode/*` (`:13-33`).
- `commands/status.md`, `resume.md`, `handoff.md`, `test.md`, `review.md`: các entry point cho state read-only, resume, handoff, verification và review (`commands/status.md:6-10`, `resume.md:11-15`, `handoff.md:11-15`, `test.md:7-10`, `review.md:7-10`).

## 3. Conventions và artifact contracts

- Giao tiếp/artifact prose mặc định Tiếng Việt theo `rules/language.md` được nạp toàn cục; giữ nguyên identifiers, paths, commands, API routes, JSON keys và AC tags (`AGENTS.md:5-7`; installer language rule trong `bin/install.mjs:194-212`).
- Worker bắt buộc kết thúc fenced JSON gồm `agent`, `task_id`, `status`, `files_changed`, `artifacts_written`, `summary`, `verification`, `risks`, `questions` (`AGENTS.md:24-43`).
- `status` chuẩn: `DONE|FAILED|BLOCKED|NEEDS_INFO`; tester chỉ PASS khi mọi command exit `0` (`agents/tester.md:38-43`).
- `state.json` contract gồm run/feature/branch/phase/status, approvals `spec|plan|pr`, current task, retry policy, task retries, last event, updated time (`skills/delivery-workflow/SKILL.md:18-21`).
- `tasks.json` schema bắt buộc `id`, `owner`, `title`, `status`, `depends_on`, `allowed_paths`, `verification_cmd`, `brief_path`; owner hiện chỉ nhận `backend-dev|frontend-dev|ui-designer` (`skills/delivery-templates/templates/tasks.schema.json:1-25`).
- Template contracts nằm trong `skills/delivery-templates/templates/`: `spec.md`, `plan.md`, `tasks.schema.json`, `task-brief.md`, `impl-report.md`, `test-report.md`, `review-report.md`, `handoff.md`, `adr.md`, `DESIGN.md`, `ui-spec.md` (`skills/delivery-templates/SKILL.md:8-23`).
- `spec.md` yêu cầu goal/non-goals/user flow/API-data contract/edge cases/AC/test strategy (`templates/spec.md:1-40`); `plan.md` yêu cầu decomposition và bảng task có owner/dependencies/paths/verification (`templates/plan.md:1-16`).
- UI contract yêu cầu một `AppShell`/`Header`/`Sidebar`/`Footer`, 5 states, focus/ARIA và token consistency (`skills/ui-design-system/SKILL.md:15-30`).
- Scope change phải sửa spec -> plan/tasks, đánh dấu task chạy lại và xin xác nhận; retry failure tối đa 2 rồi handoff (`skills/delivery-workflow/SKILL.md:28-34`).

## 4. DAG hiện tại và khả năng song song

- DAG feature hiện tại là tuần tự một phần: explorer trước; UI design và architect SPEC có thể là hai nhánh sau research theo mô tả `/feature`; Gate 1 chặn PLAN; PLAN tạo dependencies; mỗi task chỉ chạy khi `depends_on` DONE (`README.md:83-104`, `commands/task.md:6`, `skills/delivery-workflow/SKILL.md:10-15`).
- Task loop hiện dispatch một owner, sau đó tester rồi reviewer; chưa có cơ chế dispatch nhiều task độc lập song song, lock/merge, conflict resolution, hoặc DAG scheduler explicit.
- `tasks.schema.json` có `depends_on` đủ biểu diễn DAG, nhưng owner enum chỉ có 3 role implementer và schema không có `parallel_group`, critical path, resource lock, artifact inputs/outputs hay execution mode.

## 5. So với yêu cầu PM orchestrator + BA + solution architect + tech lead + UI/UX + BE + FE + DevOps + QA + reviewer

- Đã có tương đương một phần: `tech-lead` (orchestrator), `architect` (solution architect/planner), `ui-designer` (UI/UX), `backend-dev` (BE), `frontend-dev` (FE), `tester` (QA/verification), `code-reviewer` (reviewer), `explorer` (discovery) (`AGENTS.md:9-17`).
- Chưa có agent/file/command riêng cho `PM orchestrator`, `BA`, và `DevOps`; `tech-lead` hiện gộp orchestration/gates và `architect` gộp spec/planning. Không có role enum cho các vai trò này (`agents/`, `skills/delivery-templates/templates/tasks.schema.json:15`).
- Chưa có artifact contract riêng cho PM (charter/roadmap/priorities), BA (requirements/personas/use cases/glossary), DevOps (deploy/CI/CD/observability/rollback), hay solution-architecture decision package ngoài `spec.md`/ADR.
- Chưa thấy command riêng cho autonomous/manual mode; command flow luôn có human Approval Gate 1/2/3. `commands/feature.md:17-18`, `commands/plan.md:15-16`, `commands/task.md:23` là các điểm dừng bắt buộc.
- Chưa có policy/field trong `state.json` cho `mode: autonomous|manual`, approval bypass/auto-approve, autonomy budget, escalation timeout, human checkpoints hoặc audit event log.
- Chưa có DevOps verification/deployment commands trong package; `package.json` không có scripts và repository không chứa `pyproject.toml`, `Makefile`, `go.mod`, `Cargo.toml`, hay test config theo inventory glob. Vì vậy không thể xác nhận build/lint/typecheck/unit/E2E command của chính kit từ config hiện có.
- Chưa có explicit artifact versioning, schema validation command, cross-agent handoff input/output manifest, artifact ownership, approval evidence, or DAG execution report.
- Quyền `tech-lead` hiện chỉ allow dispatch bảy worker nêu trên (`agents/tech-lead.md:34-57`); muốn thêm role phải cập nhật agent definitions, allow-list, roster/docs và installer package inclusion nếu có file mới.

## 6. Các file có khả năng bị ảnh hưởng nếu triển khai feature

- Core orchestration: `agents/tech-lead.md`, `opencode.jsonc`, `AGENTS.md`, `README.md`.
- Role definitions mới/chỉnh sửa: `agents/pm-orchestrator.md`, `agents/business-analyst.md`, `agents/solution-architect.md`, `agents/devops.md` (các path này hiện **chưa tồn tại**, cần tạo nếu spec yêu cầu).
- Existing role boundaries: `agents/architect.md`, `agents/explorer.md`, `agents/ui-designer.md`, `agents/backend-dev.md`, `agents/frontend-dev.md`, `agents/tester.md`, `agents/code-reviewer.md`.
- Commands: `commands/feature.md`, `plan.md`, `task.md`, `status.md`, `resume.md`, `handoff.md`, và có thể command mới cho mode/DAG.
- Contracts/templates: `skills/delivery-templates/templates/tasks.schema.json`, `spec.md`, `plan.md`, `task-brief.md`, `handoff.md`, thêm templates cho PM/BA/DevOps nếu được duyệt.
- Workflow/rules: `skills/delivery-workflow/SKILL.md`, `skills/delivery-templates/SKILL.md`, `rules/core-discipline.md`, có thể thêm rule autonomous/manual và parallel execution.
- Packaging: `package.json` (`files` list), `bin/install.mjs` (copy/listing behavior nếu cần), README installation/usage/workflow sections.

## 7. Reusable rules/skills và gaps

- Reuse trực tiếp: `delivery-workflow` cho phases/gates/retry/scope-change; `delivery-templates` cho artifact formats; `grill-before-spec` cho requirements interrogation; `ui-design-system` cho UI contract; `tdd-workflow` cho implementation; `code-review-gate` cho review; `pr-and-handoff` cho Gate 3/handoff; `diagnosing-bugs` cho bug loop.
- Core reusable rules: `rules/core-discipline.md` (artifact-first, evidence, minimal diff, retry limit), `rules/security-baseline.md` (AuthN/AuthZ, validation, secrets, injection, migrations), `rules/ui-consistency.md` (DESIGN.md/AppShell/tokens/states/accessibility), `rules/language.md`.
- Gap: chưa có skill PM/BA requirements, DevOps release/CI-CD, DAG scheduler/parallel worker safety, autonomous governance, artifact schema validation, cross-role conflict/escalation protocol.

## 8. Kết luận khảo sát

Repository đã có nền tảng delivery file-based, approval-gated, role-scoped và retry-bounded; có thể tái sử dụng làm lõi. Để đáp ứng đầy đủ team PM/BA/solution architect/tech lead/UI-UX/BE/FE/DevOps/QA/reviewer cùng autonomous/manual mode và parallel DAG, cần mở rộng role roster, permission allow-list, state/task/artifact schemas, commands, templates, workflow skill và docs. Các role/file mới nêu trên là đề xuất từ gap analysis, không phải path hiện có.
