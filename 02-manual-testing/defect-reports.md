# WorkForcePro — Defect Reports

> Note: WorkForcePro is not a live system in this assignment, so these defects are documented from a structured risk-based walkthrough of the described workflows — the classes of bugs this design is most likely to ship with, written up exactly as I would log them in Jira. Each is independently verifiable with the reproduction steps given once against a build.

---

## DEF-001 — Duplicate email accepted when case differs
- **Severity:** High | **Priority:** P1
- **Module:** Employee Management
- **Steps to Reproduce:**
  1. Create employee with email `ram.karki@test.com`
  2. Create a second employee with email `Ram.Karki@test.com`
- **Expected:** System rejects the second record — email uniqueness (EMP-002) must be case-insensitive, since mail delivery treats these as the same address
- **Actual:** Second record is saved; two employees now share one effective email, breaking notification routing and uniqueness reporting
- **Notes:** Root cause is typically a case-sensitive unique index. Fix: normalize (lowercase + trim) before validation and store, plus a functional unique index on `LOWER(email)`.

## DEF-002 — Employee can complete a training via API even when the assignment belongs to another employee
- **Severity:** Critical | **Priority:** P1
- **Module:** OJT Training / Security (IDOR)
- **Steps to Reproduce:**
  1. Log in as Employee A; capture auth token
  2. POST `/api/trainings/complete` with the `employee_training_id` of an assignment belonging to Employee B
- **Expected:** 403 Forbidden; record untouched (OJT-004 + ownership check)
- **Actual:** 200 OK; Employee B's training is marked complete by Employee A
- **Notes:** Endpoint validates that the record exists but not that it belongs to the caller. This is a compliance-critical authorization defect — see Bonus investigation for the Rails-side analysis.

## DEF-003 — Completion date accepts future dates
- **Severity:** Medium | **Priority:** P2
- **Module:** Training Completion
- **Steps to Reproduce:**
  1. As employee, open an assigned training
  2. Set Completion Date = today + 30, submit
- **Expected:** Validation error — an OJT cannot be completed in the future
- **Actual:** Accepted; compliance report now shows a completion that has not happened
- **Notes:** Skews audit data; also allows gaming due-date SLAs.

## DEF-004 — "Expiring within 30 days" excludes day 30 (off-by-one)
- **Severity:** Medium | **Priority:** P2
- **Module:** Certification Management
- **Steps to Reproduce:**
  1. Create certification with expiry = today + 30
  2. Open the expiring-certifications alert view
- **Expected:** Certification flagged (CERT-003: *within* 30 days is inclusive)
- **Actual:** Not flagged; only appears from day 29
- **Notes:** Classic `<` vs `<=` boundary bug. Business impact: a compliance team relying on the alert gets one day less lead time than the requirement promises.

## DEF-005 — Rejected training gives the employee no rejection reason
- **Severity:** Medium | **Priority:** P2 | **Type:** Usability
- **Module:** Supervisor Approval
- **Steps to Reproduce:**
  1. Employee completes a training
  2. Supervisor clicks Reject
  3. Employee opens the training record
- **Expected:** Status `Rejected` with the supervisor's reason and a clear path to re-submit
- **Actual:** Status simply reverts to `Assigned` with no reason, no notification, and no history — employee cannot tell it was ever reviewed
- **Notes:** The Reject action has no mandatory reason field. Add required comment on rejection + status history.

## DEF-006 — Deleting an employee orphans training and certification records
- **Severity:** High | **Priority:** P1 | **Type:** Data integrity
- **Module:** Employee Management / Database
- **Steps to Reproduce:**
  1. Create employee, assign training, add certification
  2. DELETE `/api/employees/{id}`
  3. Query `employee_trainings` and `certifications` for that employee_id
- **Expected:** Either deletion blocked while dependent compliance records exist, or a soft-delete that preserves audit history
- **Actual:** Hard delete succeeds; `employee_trainings` and `certifications` rows remain pointing at a nonexistent employee, and compliance reports error or silently drop data
- **Notes:** Schema (Part 4) shows no FK constraints declared. Recommend FKs with `ON DELETE RESTRICT` + soft-delete for auditability.

## DEF-007 — Risk: due date has no timezone definition
- **Severity:** Low | **Priority:** P3 | **Type:** Risk
- **Module:** Training Assignment
- **Description:** Due Date is a bare date with no stated timezone. A training due "2026-07-15" flips to overdue at different real moments for a supervisor in Kathmandu (UTC+5:45) vs a server in UTC. Overdue calculations, reminder emails, and reports can disagree by up to a day.
- **Recommendation:** Define due dates as end-of-day in the organization's configured timezone and compute overdue status server-side against that single definition.
