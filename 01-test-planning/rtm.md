# Requirement Traceability Matrix (RTM)

| Requirement | Description | Test Cases | Coverage |
|---|---|---|---|
| EMP-001 | Users can create employee records | TC-101, TC-102, TC-103 | Positive + negative + format validation |
| EMP-002 | Employee email addresses must be unique | TC-104, TC-105 | Exact + case/whitespace duplicate |
| EMP-003 | Employees can be assigned to a department | TC-106, TC-107 | Creation + edit |
| OJT-001 | Supervisors can assign OJT training modules | TC-201, TC-202, TC-203 | Happy path + date edge + authorization |
| OJT-002 | Employees can mark assigned training completed | TC-204, TC-205 | Happy path + date validation |
| OJT-003 | Completed training requires supervisor approval | TC-206, TC-207, TC-208 | Approve + reject + reporting integrity |
| OJT-004 | Employees cannot complete unassigned training | TC-209, TC-210 | UI + API enforcement |
| CERT-001 | Employees can hold multiple certifications | TC-301 | Multiplicity |
| CERT-002 | Certification expiration dates tracked | TC-302 | Persistence + display consistency |
| CERT-003 | Identify certifications expiring within 30 days | TC-303, TC-304 | Boundary values + alert content |
| Cross-cutting | RBAC + reporting | TC-401, TC-402 | Security + data integrity |

**Coverage summary:** 11/11 requirements traced; every requirement has at least one P1 test case; every negative business rule (EMP-002, OJT-003, OJT-004, CERT-003) is verified at both UI and API/data layers where applicable.
