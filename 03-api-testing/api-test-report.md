# API Test Report — WorkForcePro

## Scope & Coverage

| Endpoint | Positive | Negative | Validation depth |
|---|---|---|---|
| POST /api/employees | Create employee | Duplicate email, missing employee_id | Status code, schema, field echo, uniqueness rule, response time |
| GET /api/employees/{id} | Retrieve created employee | — (covered implicitly: chained id) | Status, schema/type checks, data consistency with POST |
| POST /api/trainings/assign | Assign with due date | Invalid training_id | Status, initial state = Assigned, date persistence |
| POST /api/trainings/complete | Complete assigned training | Complete unassigned training (OJT-004) | State transition, date/notes persistence, ownership |
| POST /api/trainings/approve | Supervisor approves | Approve non-completed (state machine) | Role header, approver/timestamp recorded, transition guard |

10 requests, 26 assertions. Requests are chained (`employeeId` → `assignmentId`) so the collection is runnable end-to-end with Collection Runner or `newman run WorkForcePro.postman_collection.json -e WorkForcePro.postman_environment.json`.

## Key design decisions
- **Idempotent runs:** a `runId` (timestamp) is injected in a pre-request script so emails/IDs are unique per run — the duplicate-email test then reuses the exact email created in this run rather than relying on stale seed data.
- **State-machine focus:** the two highest-value negative tests target invalid transitions (approve-before-complete, complete-without-assignment) because these are business rules, not just input validation.
- **Role separation:** approval requests use `{{supervisorToken}}` explicitly, so an accidental privilege misconfiguration fails loudly.

## Findings & Risks
1. **Accepted-status flexibility is itself a finding.** Negative tests currently accept 400/409/422 because the spec doesn't define error contracts. Recommendation: publish an error schema (code, field, message) — without it, client teams will hard-code string matching.
2. **OJT-004 must be enforced server-side.** If `POST /api/trainings/complete` accepts an employee_id in the body instead of deriving it from the auth token, it is IDOR-prone (see DEF-002). The API should ignore any client-supplied employee identity.
3. **No pagination/filtering contract for employee retrieval** was specified — a risk for list endpoints at scale.
4. **DELETE /api/employees/{id}** is exposed but referential behavior is undefined (see DEF-006); recommend 409 when dependent compliance records exist.
