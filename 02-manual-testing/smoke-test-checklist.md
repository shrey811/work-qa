# WorkForcePro — Smoke Test Checklist

Purpose: 15-minute go/no-go suite run on every build before deeper testing. All items must pass; any failure blocks the build.

| # | ID | Area | Check | Pass Criteria |
|---|---|---|---|---|
| 1 | SMK-01 | Login | Log in with valid supervisor credentials | Dashboard loads, correct role shown |
| 2 | SMK-02 | Login | Log in with invalid credentials | Access denied with clear error; no session created |
| 3 | SMK-03 | Login | Log out | Session terminated; protected pages redirect to login |
| 4 | SMK-04 | Employee Mgmt | Create an employee with valid data | Record saved and visible in employee list |
| 5 | SMK-05 | Employee Mgmt | Attempt duplicate email | Rejected with error |
| 6 | SMK-06 | Employee Mgmt | Open an employee profile | All fields render correctly |
| 7 | SMK-07 | Training Assignment | Supervisor assigns a module with due date | Assignment appears in employee record, status `Assigned` |
| 8 | SMK-08 | Training Completion | Employee marks assigned training complete | Status → `Pending Approval`; date/notes saved |
| 9 | SMK-09 | Approval | Supervisor approves the completion | Status → `Approved` |
| 10 | SMK-10 | Certification | Add a certification with an expiry date | Certification saved and displayed |
| 11 | SMK-11 | Certification | Expiring-soon view loads | Certs expiring ≤ 30 days flagged |
| 12 | SMK-12 | Reporting | Generate compliance report | Report loads without error and reflects known data |
