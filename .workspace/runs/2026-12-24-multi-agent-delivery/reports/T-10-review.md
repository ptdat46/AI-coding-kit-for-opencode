# Code Review Report: T-10
- Verdict: `APPROVE`
- Reviewer: `code-reviewer` (fresh context, read-only)
- Scoped paths inspected: `package.json`, `bin/install.mjs`, `README.md`
- Evidence reviewed: `spec.md`, `plan.md`, `tasks.json` (T-10), `briefs/T-10.md`, `reports/T-10-test-report.md`, `git diff --stat`/`git diff` trên đúng ba path.

## 9-Point Checklist
- [x] 1. Correctness & Acceptance Criteria
  - `package.json.files` chứa `bin/`, `agents/`, `commands/`, `rules/`, `skills/`, `skills/delivery-templates/templates/`, `AGENTS.md`, `opencode.jsonc`, `README.md`; JSON parse hợp lệ.
  - `bin/install.mjs` copy toàn bộ cây `agents/`, `commands/`, `rules/` và từng thư mục `skills/` bằng `fs.cpSync(..., { recursive: true })`, nên `skills/delivery-templates/templates/` (và templates của các skill khác) được cài đầy đủ mà không cần code path mới. Thay đổi duy nhất trong installer là dòng help text `--uninstall` (dòng 115), khớp với hành vi thực tế.
  - `README.md` mục G mô tả đủ: role matrix, contract-first (`contract_version: "1.0"`, producer/consumers, artifacts, verification, blocking issues), `mode=manual`/`mode=autonomous`, parallel DAG (`parallel_group`, `depends_on`, `allowed_paths`, resource lock), lifecycle, Gate 1/2/3, generic payment-like fixture, installer package/backup/dry-run/uninstall.
- [x] 2. Edge Cases & Error Handling
  - Không sửa logic backup/dry-run/remove/copy trong `bin/install.mjs`; các nhánh `options.dryRun` và `backupIfExists` giữ nguyên (`bin/install.mjs:136-178`, `428-447`).
  - Help text `--uninstall` liệt kê thêm `templates` và đúng với việc uninstall xóa cả thư mục skill (bao gồm templates bên trong).
- [x] 3. Security & Secrets Hygiene
  - Không có secret/credential/private key hardcode trong diff của ba path.
  - README nêu rõ secrets chỉ tham chiếu theo tên/path của secret manager, không lưu trong artifact/log/package; không hardcode domain/provider payment.
- [x] 4. Authorization & Ownership Checks
  - N/A — không có endpoint/runtime AuthN/AuthZ mới. Installer chỉ ghi vào `TARGET_DIR` được truyền qua `--target` và backup trước khi ghi đè.
- [x] 5. Data Integrity & Idempotency
  - Backup-before-replace và cơ chế copy/replace hiện có không bị thay đổi; không có migration hay thay đổi schema DB.
- [x] 6. Test Coverage & Real Verification Evidence
  - `reports/T-10-test-report.md` ghi 9 check thật, tất cả exit code `0`: syntax check installer, JSON parse `package.json`, `npm pack --dry-run --json` xác nhận đủ entry (78 entries, gồm agents/commands/skills/templates/rules), README coverage, scoped diff, `git diff --check`, isolated installer dry-run (4 rules, 16 agents, 11 commands, 9 skills; target không đổi; MCP skip), scoped git status, credential/production-boundary scan.
- [x] 7. Scope Discipline (`allowed_paths`)
  - `git diff --stat -- package.json bin/install.mjs README.md` chỉ có đúng ba file: `README.md` (+34), `bin/install.mjs` (1 dòng help), `package.json` (+2/-1). Không có path ngoài `allowed_paths` trong phạm vi T-10.
- [x] 8. Maintainability & Project Conventions
  - Thay đổi nhỏ, đúng convention tài liệu hiện có; mô tả `package.json` tổng quát hơn, không còn đếm cứng số agent/command dễ lệch.
- [x] 9. UI & `DESIGN.md` / Shared Shell Consistency
  - N/A — thay đổi packaging/installer/docs, không có UI/frontend code.

## Blocking Issues (Must Fix)
- None.

## Non-Blocking Suggestions
- `package.json:16`: `skills/delivery-templates/templates/` là dư thừa vì `skills/` (dòng 15) đã bao gồm đệ quy toàn bộ templates; giữ lại vô hại, có thể bỏ để gọn.
- `README.md:35`: comment ví dụ `--uninstall` vẫn ghi “agents, commands, rules, and skills” trong khi help text installer đã thêm “and templates”; có thể đồng bộ wording (không ảnh hưởng hành vi vì templates nằm trong skills).
- `README.md:4-6`: phần mở đầu vẫn liệt kê `tech-lead` là entry point delivery, trong khi mục G bổ sung `product-manager` là entry point PM-led; có thể cập nhật phần intro ở task tài liệu sau (không thuộc AC bắt buộc của T-10).
