# WorkForcePro — QA Take-Home Submission

Software QA Engineer take-home assignment: manual, API, automation, SQL, and accessibility testing for a Workforce Management & OJT platform.

## Contents

| Folder | Deliverable |
|---|---|
| `01-test-planning/` | Test scenarios (15), detailed test cases (24), RTM — plus `WorkForcePro-TestArtifacts.xlsx` with all three as filterable sheets |
| `02-manual-testing/` | Smoke test checklist (12 checks) and 7 defect/risk reports |
| `03-api-testing/` | Postman collection (10 requests, 26 assertions), environment file, API test report |
| `04-sql/` | `queries.sql` (6 queries, PostgreSQL + MySQL notes) and per-query explanations |
| `05-cypress/` | Cypress project — POM, custom commands, API-seeded state, 4 specs / 7 tests, execution report format |
| `06-accessibility/` | SauceDemo accessibility report — 6 issues against WCAG 2.1 AA |
| `07-bonus/` | Rails console investigation of the cross-employee OJT data exposure |

## How to review quickly
1. `01-test-planning/rtm.md` — one-page view of requirement coverage.
2. `02-manual-testing/defect-reports.md` — DEF-002 (IDOR) and DEF-004 (boundary) show the risk-based thinking.
3. `03-api-testing/` — import collection + environment into Postman; runnable end-to-end via chained variables or newman.
4. `05-cypress/README.md` — automation design decisions before reading specs.

## Assumptions
- WorkForcePro is a specification, not a hosted app, so manual defects are documented from a risk-based walkthrough with exact repro steps, and Cypress targets a `data-test` selector contract at `localhost:3000`. Both are structured to run against a real build unchanged.
- "Completed" training in reporting/SQL means supervisor-**approved** (OJT-003); this interpretation is called out wherever it matters.
- `employee_trainings.due_date` is assumed (and flagged as a schema gap) since the requirements track overdue status but the given schema omits the column.
