# Code Review Report: T-11
- Verdict: `CHANGES_REQUESTED`

## 9-Point Checklist
- [ ] 1. Correctness & Acceptance Criteria
- [ ] 2. Edge Cases & Error Handling
- [x] 3. Security & Secrets Hygiene
- [x] 4. Authorization & Ownership Checks (N/A: offline validator/fixtures)
- [ ] 5. Data Integrity & Idempotency
- [x] 6. Test Coverage & Real Verification Evidence
- [x] 7. Scope Discipline (`allowed_paths`)
- [ ] 8. Maintainability & Project Conventions
- [x] 9. UI & `DESIGN.md` / Shared Shell Consistency (N/A: backend/tooling-only)

## Blocking Issues (Must Fix)
1. `scripts/validate-delivery-contracts.mjs:81-84` không validate đúng contract của `state.schema.json`: `statuses` ở dòng 15 không chứa `WAITING_APPROVAL`, dù schema cho phép state status này, và các gate chỉ được kiểm tra là object, không kiểm tra `status` thuộc `PENDING|APPROVED|REJECTED`. Vì vậy state hợp lệ theo schema có thể bị reject, còn state có gate status tùy ý lại được accept; điều này làm validator không bảo đảm state/gates theo AC của T-11 và spec mục 7. Expected fix: dùng enum state status riêng có `WAITING_APPROVAL`, validate từng gate có status hợp lệ (và các field phù hợp), đồng thời thêm fixture bao phủ `WAITING_APPROVAL`/gate rejection hoặc tương đương.
2. `scripts/validate-delivery-contracts.mjs:69-70` chỉ phát hiện write path trùng chuỗi tuyệt đối. Nó bỏ lọt các xung đột thực tế như `allowed_paths: ["shared/**"]` và `allowed_paths: ["shared/output.md"]`, hoặc `shared/` và `shared/output.md`; các task này có thể được dispatch song song dù write scope giao nhau, trái với spec mục 6 (overlapping write paths/resource safety) và AC-10. Expected fix: chuẩn hóa và kiểm tra giao nhau giữa literal/glob/directory path (bao gồm path-prefix và glob overlap), thêm fixture invalid cho các dạng overlap này.
3. `scripts/validate-delivery-contracts.mjs:32` cho phép contract `status: "DONE"` có `verification.ran === true` nhưng mọi `verification.commands[].exit_code` đều khác 0. Điều này cho phép handoff DONE mà verification thất bại, trái với yêu cầu contract-first/verification evidence trong spec mục 5, 8 và AC-08. Expected fix: với `DONE`, yêu cầu có verification command thành công (exit code 0), hoặc áp dụng semantic rule tương đương cho trạng thái terminal; thêm fixture invalid regression.

## Non-Blocking Suggestions
- `validateContract`/`validateTasks`/`validateState` kiểm tra thủ công một phần schema nhưng không enforce `additionalProperties`, type/enum đầy đủ và duplicate/shape constraints như các schema T-01/T-05. Nên dùng một schema validator offline hoặc bổ sung các kiểm tra tương ứng để tránh drift giữa fixture validator và schema.
- `scripts/validate-delivery-contracts.mjs:14` dùng `length > 0` cho string; nên reject whitespace-only identifiers/paths/commands để diagnostics và contract metadata đáng tin cậy hơn.

## Verification Evidence
- `node scripts/validate-delivery-contracts.mjs` — exit code `0`; output: `Delivery contract fixtures, DAG safety, state transitions, retry limits, and production safeguards validated.` (theo `reports/T-11-test-report.md`).
- `node --check scripts/validate-delivery-contracts.mjs` — exit code `0` (theo `reports/T-11-test-report.md`).
- Scope review: các implementation paths được audit nằm trong `fixtures/multi-agent-delivery/**` và `scripts/validate-delivery-contracts.mjs`; các thay đổi không liên quan được bỏ qua theo yêu cầu.
