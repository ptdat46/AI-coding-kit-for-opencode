# Test Report: <T-xx>
- Producer: `qa-engineer`
- Contract Version: `<version>`
- Overall Status: `PASS | FAIL | BLOCKED`
- Tested At: `<ISO-8601 timestamp>`
- Scope / AC Mapping: `<brief scope and AC identifiers>`

## Test Strategy and Case Coverage
- Strategy: `<unit | integration | E2E | regression | static contract | other>`
- Inputs: `<requirements/architecture/implementation artifacts and contract versions>`
- Cases: `<test case IDs or link to test-cases.md>`
- Risks Covered: `<validation, AuthN/AuthZ, data integrity, error/empty states, regression>`

## Commands Executed (Real Evidence)
| Check | Command | Exit Code | Key Output |
| --- | --- | --- | --- |
| `<check>` | `<exact command>` | `<0 or non-zero>` | `<concise factual output>` |

## Verification Contract
- Required Commands: `<list all required commands>`
- All Required Commands Executed: `YES | NO`
- Real Exit-Code Evidence Complete: `YES | NO`
- Environment / Dependency Notes: `<None or exact constraint>`

## Failures (if FAIL or BLOCKED)
- File/Line: `<path:line or N/A>`
- Error Excerpt (<= 50 lines):
```text
<exact concise excerpt>
```
- Likely Root Cause: `<factual, bounded analysis>`
- Blocking Issue: `<None or exact blocker>`

## Risks / Questions
- Risks: `<None or bullets>`
- Questions: `<None or bullets>`

## Handoff Metadata
```json
{
  "contract_version": "<version>",
  "producer": "qa-engineer",
  "consumers": ["<role>"],
  "status": "DONE | FAILED | BLOCKED | NEEDS_INFO",
  "artifacts": [
    {"path": "<path>", "type": "test-report", "required": true, "sha256": "<sha256>"}
  ],
  "verification": {
    "ran": false,
    "commands": []
  },
  "risks": [],
  "questions": [],
  "blocking_issues": []
}
```
