# Spec: <Feature Title>
- Run ID: `<run-id>`
- Status: `DRAFT | APPROVED`

## 1. Goal
<2-4 concise sentences describing the user problem and expected outcome.>

## 2. Non-Goals (Explicitly Out of Scope)
- <Item 1>
- <Item 2>

## 3. User Flow
1. <Step 1>
2. <Step 2>
3. <Success / Error end states>

## 4. API & Data Contract
### Database / Schema Changes
- <Tables, columns, indexes, constraints, migration notes>

### Endpoints / Interfaces
- `<METHOD> <path>`:
  - AuthN / AuthZ: <required role, ownership check>
  - Request: `<schema>`
  - Response `200/201`: `<schema>`
  - Errors: `400`, `401`, `403`, `404`, `409`, `500`

## 5. Edge Cases & Failure Modes
- <Edge case 1 and expected behavior>
- <Edge case 2 (e.g., idempotency, retries, concurrency)>

## 6. Acceptance Criteria
- [ ] AC-1: <Measurable, testable criterion>
- [ ] AC-2: <Measurable, testable criterion>

## 7. Test Strategy
- Unit tests: <what logic>
- Integration / API tests: <what endpoints / mocks>
- UI / E2E tests (if applicable): <critical user flow>
- Verification commands: `<commands from project AGENTS.md>`
