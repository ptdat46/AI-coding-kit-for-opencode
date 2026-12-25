---
description: Show contract/DAG progress from the active run without modifying state
agent: product-manager
---

Read `.workspace/runs/latest.json`, `state.json`, `tasks.json`, `workflow-plan.json` (if present), and relevant handoff/contracts without modifying files. Display:
- Run ID, feature title, branch, `mode` (`manual`/`autonomous`), current phase and status
- Approval gates (`gate_1`, `gate_2`, `gate_3`) and whether Gate 3 is only human review, never production approval
- Task DAG table: ID, role/owner, dependencies, parallel group, status, retry count/max, allowed-path/resource conflicts
- Active work items, valid/invalid input contracts, blockers, autonomy policy, last audit event, and recommended next command
- If autonomous is terminal (`READY_FOR_REVIEW`, `BLOCKED`, or `NEEDS_INFO`), show the exact stop reason and user decision needed
