# Handoff: <run-id>
- Updated: `<ISO-8601 timestamp>`
- Phase: `<phase>` | Status: `<IN_PROGRESS | WAITING_APPROVAL | BLOCKED | DONE>` | Current Task: `<T-xx | null>`
- From: `<producer role>` | To: `<consumer role(s)>`
- Contract Version: `<version>`

## Evidence
- Completed commands:
  | Command | Exit Code | Output Excerpt |
  | --- | --- | --- |
  | `<exact command>` | `<0 or non-zero>` | `<concise factual output>` |
- Artifacts produced:
  - `<path>` — `<type>`, required: `<true|false>`, checksum: `<sha256>`
- Verification status: `<complete | incomplete | blocked>`

## Completed So Far
- `<Bullet list of approved gates and completed tasks>`

## Current State & Blocker (if any)
- `<Exact point where work paused or failed, what was attempted, file/line and error evidence>`

## Retry / Escalation
- Retry count: `<0-2>` / max retries: `<2>`
- Fix Context: `<Only the actual failure or correction context; None if no retry>`
- Escalation trigger: `<None | verification failure | contract mismatch | review blocker | retry limit exceeded | environment blocker>`
- Escalated to: `<role/person or N/A>`
- Decision deadline: `<ISO-8601 timestamp or N/A>`

## Scope Change
- Scope change requested: `YES | NO`
- Requested change: `<None or exact change>`
- Spec updated: `YES | NO | N/A`
- Plan/tasks updated: `YES | NO | N/A`
- User confirmation: `PENDING | APPROVED | REJECTED | N/A`

## Decisions Needed / Next Steps
1. `<Option A or required decision>`
2. `<Option B or required decision>`

## How to Resume
Run `/resume` (or `/task <T-xx>`) in any fresh OpenCode session or with any model after resolving blockers and validating the contract.

## Output Contract
```json
{
  "contract_version": "<version>",
  "producer": "<role>",
  "consumers": ["<role>"],
  "status": "IN_PROGRESS | WAITING_APPROVAL | BLOCKED | DONE | FAILED | NEEDS_INFO",
  "artifacts": [],
  "verification": {"ran": false, "commands": []},
  "risks": [],
  "questions": [],
  "blocking_issues": []
}
```
