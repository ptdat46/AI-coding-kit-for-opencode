---
description: Show concise progress status of the active delivery run from state.json and tasks.json
agent: tech-lead
---

Read `.workspace/runs/latest.json`, `state.json`, and `tasks.json` (without modifying any files) and display a concise status report:
- Run ID, feature title, branch, current phase & status
- Approval gates status (`spec`, `plan`, `pr`)
- Task table (ID, owner, title, status, retry count)
- Last event and recommended next command
