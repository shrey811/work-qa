# WorkForcePro — Test Scenarios

High-level scenarios covering all stated requirements. Each scenario expands into one or more detailed test cases (see `test-cases.md`); mapping is in `rtm.md`.

## Employee Management

| ID | Requirement | Scenario |
|---|---|---|
| TS-01 | EMP-001 | Verify a user can create an employee record with all valid mandatory fields |
| TS-02 | EMP-001 | Verify employee creation is rejected when mandatory fields are missing or invalid |
| TS-03 | EMP-002 | Verify the system rejects an employee record with an email that already exists (including case-insensitive and whitespace variants) |
| TS-04 | EMP-003 | Verify an employee can be assigned to a department at creation and via edit |

## OJT Training

| ID | Requirement | Scenario |
|---|---|---|
| TS-05 | OJT-001 | Verify a supervisor can assign an OJT training module to an employee with a due date |
| TS-06 | OJT-001 | Verify a non-supervisor role cannot assign training (authorization) |
| TS-07 | OJT-002 | Verify an employee can mark an assigned training as completed with completion date and notes |
| TS-08 | OJT-003 | Verify a completed training moves to "Pending Approval" and a supervisor can approve or reject it |
| TS-09 | OJT-003 | Verify a rejected training returns to an actionable state for the employee, with rejection visible |
| TS-10 | OJT-004 | Verify an employee cannot complete a training that was never assigned to them (UI and API) |

## Certification Management

| ID | Requirement | Scenario |
|---|---|---|
| TS-11 | CERT-001 | Verify an employee can hold multiple certifications simultaneously |
| TS-12 | CERT-002 | Verify certification expiry dates are captured, stored, and displayed correctly |
| TS-13 | CERT-003 | Verify certifications expiring within 30 days are flagged/alerted (boundary: day 0, day 30, day 31) |

## Cross-cutting

| ID | Requirement | Scenario |
|---|---|---|
| TS-14 | All | Verify compliance reports reflect employee, training, and certification state accurately |
| TS-15 | All | Verify role-based access: employee vs supervisor permissions across all workflows |
