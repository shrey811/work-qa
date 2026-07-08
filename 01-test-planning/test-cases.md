# WorkForcePro — Detailed Test Cases

Priority scale: **P1** = Critical (blocks release), **P2** = High, **P3** = Medium.
Also delivered as `WorkForcePro-TestArtifacts.xlsx` for filterable review.

---

## Employee Management

**TC-101 — Create employee with valid data**
- Requirement: EMP-001 | Priority: P1
- Preconditions: User logged in with permission to create employees; no employee exists with email `ram.karki@test.com`
- Steps:
  1. Navigate to Employees → Create Employee
  2. Enter Name `Ram Karki`, Employee ID `EMP-2001`, Email `ram.karki@test.com`, Department `Operations`, Supervisor `S. Shrestha`
  3. Click Save
- Expected: Record saved; success message shown; employee appears in list with correct field values; record retrievable via GET /api/employees/{id}

**TC-102 — Create employee with missing mandatory fields**
- Requirement: EMP-001 | Priority: P1
- Preconditions: User logged in
- Steps:
  1. Open Create Employee form
  2. Leave Name and Email blank, fill remaining fields
  3. Click Save
- Expected: Save blocked; inline field-level validation errors on Name and Email; no record created

**TC-103 — Create employee with invalid email format**
- Requirement: EMP-001 | Priority: P2
- Preconditions: User logged in
- Steps:
  1. Open Create Employee form
  2. Enter Email `ram.karki@@test`, valid values elsewhere
  3. Click Save
- Expected: Save blocked with "invalid email" validation; no record created

**TC-104 — Duplicate email (exact match)**
- Requirement: EMP-002 | Priority: P1
- Preconditions: Employee exists with email `ram.karki@test.com`
- Steps:
  1. Create a new employee using email `ram.karki@test.com`
  2. Click Save
- Expected: Save rejected with a clear "email already exists" error; no duplicate record created

**TC-105 — Duplicate email (case/whitespace variant)**
- Requirement: EMP-002 | Priority: P2
- Preconditions: Employee exists with email `ram.karki@test.com`
- Steps:
  1. Create a new employee with email `RAM.KARKI@test.com ` (trailing space)
  2. Click Save
- Expected: Treated as duplicate (email uniqueness should be case-insensitive and trimmed); save rejected

**TC-106 — Assign employee to department on creation**
- Requirement: EMP-003 | Priority: P1
- Preconditions: Department `Engineering` exists
- Steps:
  1. Create employee with Department = `Engineering`
  2. Open the saved employee profile
- Expected: Department persisted and shown as `Engineering`; employee appears in Engineering department filter/report

**TC-107 — Change employee department via edit**
- Requirement: EMP-003 | Priority: P2
- Preconditions: Employee exists in `Operations`
- Steps:
  1. Edit employee, change Department to `Engineering`, Save
  2. Reload profile
- Expected: Department updated; historical training/certification data unaffected

---

## OJT Training

**TC-201 — Supervisor assigns training module**
- Requirement: OJT-001 | Priority: P1
- Preconditions: Logged in as supervisor; employee `EMP-2001` and module `Forklift Safety` exist
- Steps:
  1. Navigate to Training Assignment
  2. Select Employee `EMP-2001`, Module `Forklift Safety`, Due Date = today + 14
  3. Click Assign
- Expected: Assignment created with status `Assigned`; visible in the employee training list with correct due date

**TC-202 — Assign training with past due date**
- Requirement: OJT-001 | Priority: P2
- Preconditions: Logged in as supervisor
- Steps:
  1. Assign a module with Due Date = yesterday
- Expected: Either blocked with validation, or accepted and immediately flagged `Overdue` — behavior must match the spec; assignment must not sit in a silent invalid state

**TC-203 — Non-supervisor attempts to assign training**
- Requirement: OJT-001 | Priority: P1
- Preconditions: Logged in as a regular employee
- Steps:
  1. Attempt to access the Training Assignment function (UI, then direct POST /api/trainings/assign)
- Expected: UI hides/disables the action; API returns 403; no assignment created

**TC-204 — Employee completes assigned training**
- Requirement: OJT-002 | Priority: P1
- Preconditions: Logged in as employee with training in status `Assigned`
- Steps:
  1. Open the assigned training
  2. Enter Completion Date = today and notes
  3. Click Mark Complete
- Expected: Status changes to `Completed – Pending Approval`; completion date and notes saved; supervisor notified/queued

**TC-205 — Employee completes training with future completion date**
- Requirement: OJT-002 | Priority: P2
- Preconditions: Training assigned to employee
- Steps:
  1. Mark complete with Completion Date = today + 5
- Expected: Rejected with validation — completion date cannot be in the future

**TC-206 — Supervisor approves completed training**
- Requirement: OJT-003 | Priority: P1
- Preconditions: Training in `Completed – Pending Approval` for a subordinate
- Steps:
  1. Log in as the employee supervisor
  2. Open approval queue, select the record, click Approve
- Expected: Status becomes `Approved`; approval timestamp/approver recorded; record counted as complete in compliance reports

**TC-207 — Supervisor rejects completed training**
- Requirement: OJT-003 | Priority: P1
- Preconditions: Training in `Completed – Pending Approval`
- Steps:
  1. As supervisor, click Reject (with reason if supported)
- Expected: Status becomes `Rejected`/returned to employee; employee can see rejection and re-submit; record NOT counted as complete

**TC-208 — Training not counted complete without approval**
- Requirement: OJT-003 | Priority: P1
- Preconditions: Training marked complete by employee, not yet approved
- Steps:
  1. Generate/open the compliance report for the employee
- Expected: Training shows as pending approval, not as completed/compliant

**TC-209 — Employee completes unassigned training (UI)**
- Requirement: OJT-004 | Priority: P1
- Preconditions: Module `Crane Operation` exists but is NOT assigned to the logged-in employee
- Steps:
  1. As employee, attempt to locate and complete `Crane Operation`
- Expected: Module not actionable/visible in the employee list; no completion possible

**TC-210 — Employee completes unassigned training (API)**
- Requirement: OJT-004 | Priority: P1
- Preconditions: Valid employee auth token; training ID exists but has no assignment for this employee
- Steps:
  1. POST /api/trainings/complete with the unassigned training ID
- Expected: 4xx (400/403/422) with clear error; no employee_trainings record created or mutated

---

## Certification Management

**TC-301 — Add multiple certifications to one employee**
- Requirement: CERT-001 | Priority: P1
- Preconditions: Employee exists
- Steps:
  1. Add certification `First Aid`, expiry today + 365
  2. Add certification `Fire Safety`, expiry today + 180
  3. Open employee profile
- Expected: Both certifications listed independently with their own expiry dates

**TC-302 — Certification expiry date is stored and displayed correctly**
- Requirement: CERT-002 | Priority: P1
- Preconditions: Employee exists
- Steps:
  1. Add certification with expiry `2026-09-15`
  2. Reload profile; check list view, detail view, and any report
- Expected: `2026-09-15` shown consistently everywhere; no timezone drift (±1 day)

**TC-303 — Expiring-within-30-days boundary tests**
- Requirement: CERT-003 | Priority: P1
- Preconditions: Certifications with expiry = today, today + 30, today + 31, and today − 1
- Steps:
  1. Open expiring-certifications view/alert
- Expected: today and today + 30 are flagged; today + 31 is not; today − 1 shows as `Expired`, not merely "expiring soon"

**TC-304 — Expiring certification alert content**
- Requirement: CERT-003 | Priority: P2
- Preconditions: At least one certification expiring in ≤ 30 days
- Steps:
  1. View the alert/notification/report
- Expected: Alert identifies the employee, certification name, and exact expiry date

---

## Cross-cutting

**TC-401 — Role-based access sweep**
- Requirement: EMP/OJT/CERT (all) | Priority: P1
- Preconditions: One employee account, one supervisor account
- Steps:
  1. As employee, attempt each supervisor-only action (assign, approve, reject) via UI and API
- Expected: All blocked with 403/hidden UI; audit log entry where applicable

**TC-402 — Compliance report accuracy**
- Requirement: All | Priority: P2
- Preconditions: Known dataset — 2 approved trainings, 1 pending approval, 1 overdue, 1 expiring certification
- Steps:
  1. Generate the compliance report
- Expected: Report counts match the seeded state exactly
