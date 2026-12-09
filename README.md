# AI-coding-kit-for-opencode

Bộ multi-agent & workflow chuẩn cho **OpenCode V2** chuyên làm phần mềm (web, app, backend, CLI).
Cửa vào chính là agent **`tech-lead`** — tự điều phối các subagent (`explorer`, `architect`, `ui-designer`, `backend-dev`, `frontend-dev`, `tester`, `code-reviewer`) và lưu trạng thái vào `.workspace/`.

---

## 1. Cách cài đặt

Yêu cầu: **Node.js 18+** (hỗ trợ Windows, macOS, Linux).

```bash
npx github:ptdat46/AI-coding-kit-for-opencode
```

Một số tùy chọn hay dùng:

```bash
# Cài nhanh không hỏi (chọn sẵn ngôn ngữ vi hoặc en)
npx github:ptdat46/AI-coding-kit-for-opencode --lang vi --yes
npx github:ptdat46/AI-coding-kit-for-opencode --lang en --yes

# Xem trước file sẽ cài mà không ghi đè
npx github:ptdat46/AI-coding-kit-for-opencode --dry-run

# Ghi đè opencode.jsonc (tự động backup bản cũ)
npx github:ptdat46/AI-coding-kit-for-opencode --force-config

# Gỡ cài đặt
npx github:ptdat46/AI-coding-kit-for-opencode --uninstall
```

Kiểm tra sau khi cài:

```bash
opencode debug agents
```

Thêm vào `.gitignore` của dự án bạn làm việc:

```gitignore
.workspace/
```

*(Tùy chọn)* **Gán model riêng cho từng role:** Mặc định mọi agent kế thừa model của session hiện tại. Muốn pin model riêng, sửa block `"agent"` trong `~/.config/opencode/opencode.json` (hoặc `opencode.jsonc`).

---

## 2. Cách sử dụng

Mở OpenCode trong thư mục dự án, chọn primary agent **`tech-lead`** và dùng các slash command theo nhu cầu:

| Tình huống | Lệnh |
| --- | --- |
| Khởi tạo dự án mới / chuẩn hóa dự án cũ | `/init-project [mô tả ngắn]` |
| Làm tính năng mới (từ spec → plan → code) | `/feature <mô tả>` → `/plan` → `/task` |
| Sửa bug có regression test | `/debug <mô tả lỗi>` |
| Chạy test / kiểm tra độc lập | `/test [phạm vi]` |
| Review code độc lập | `/review [phạm vi]` |
| Tạm dừng / đổi model / mở session mới | `/handoff` → `/resume` |
| Xem tiến độ hiện tại | `/status` |

---

## 3. Workflow bên dưới của từng cách sử dụng

### A. Khởi tạo dự án — `/init-project`
```text
explorer (quét repo)
  -> tech-lead hỏi Discovery Q&A (mục đích, user, MVP, ràng buộc, UI vibe)
  -> Đề xuất Architecture, Tech Stack, DESIGN.md, Project Skills
  -> [Người dùng xác nhận]
  -> Tạo AGENTS.md + DESIGN.md (ui-designer) + .opencode/ + .workspace/
```

### B. Làm tính năng mới — `/feature` → `/plan` → `/task`
```text
1. /feature <mô tả>
   tech-lead (hỏi làm rõ nếu mơ hồ)
     -> explorer (viết research.md)
     -> ui-designer (viết ui-spec.md nếu có UI)
     -> architect [SPEC] (viết spec.md + ADR)
     -> ⛔ GATE 1: Người dùng duyệt spec.md

2. /plan
   architect [PLAN] (tách plan.md, tasks.json, briefs/T-xx.md)
     -> ⛔ GATE 2: Người dùng duyệt kế hoạch & danh sách task

3. /task [T-xx]   (lặp cho từng task)
   backend-dev / frontend-dev / ui-designer (code đúng 1 task)
     -> tester (chạy lệnh verify thật, phải exit code 0)
     -> code-reviewer (review diff độc lập)
     -> Nếu fail: ghi Fix Context và retry tối đa 2 lần; quá 2 lần -> handoff.md
   Khi xong toàn bộ task:
     -> tester (full suite) + code-reviewer (full diff)
     -> ⛔ GATE 3: Người dùng duyệt Diff / PR trước khi commit
```

### C. Sửa bug — `/debug <mô tả lỗi>`
```text
explorer (tìm root cause & test hiện có)
  -> Nếu cần đổi API/DB/kiến trúc: ⛔ Dừng hỏi người dùng
  -> tech-lead tạo bug brief (briefs/BUG-01.md)
  -> backend-dev / frontend-dev (viết failing regression test trước -> fix tối thiểu)
  -> tester (verify exit code 0)
  -> code-reviewer (kiểm tra scope & regression)
  -> Retry tối đa 2 lần nếu fail
```

### D. Kiểm tra & Review độc lập — `/test`, `/review`
- **`/test [phạm vi]`**: gọi thẳng subagent `tester` chạy lệnh typecheck/lint/test thật, xuất báo cáo có lệnh + exit code vào `.workspace/runs/<run-id>/reports/`.
- **`/review [phạm vi]`**: gọi thẳng subagent `code-reviewer` (fresh context) rà `git diff` theo checklist kỹ thuật/bảo mật/UI, tách rõ lỗi `BLOCKING` và gợi ý `NON-BLOCKING`.

### E. Lưu phiên & Xem tiến độ — `/handoff`, `/resume`, `/status`
- **`/handoff`**: `tech-lead` ghi trạng thái đang làm, blocker và bước tiếp theo vào `.workspace/runs/<run-id>/handoff.md` để đổi model hoặc tắt máy không mất ngữ cảnh.
- **`/resume [run-id]`**: đọc lại `state.json`, `tasks.json`, `handoff.md` và tiếp tục đúng điểm dừng.
- **`/status`**: đọc `state.json` & `tasks.json` (read-only) để in bảng tiến độ, trạng thái 3 Gate và lệnh tiếp theo nên chạy.
