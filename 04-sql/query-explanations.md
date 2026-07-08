# SQL Query Explanations

Dialect: PostgreSQL, with MySQL alternatives noted inline in `queries.sql`.

**Q1 — Employees and departments.** Straight projection from `employees`; ordered by department for readability. No join needed since department is denormalized onto the employees table in this schema.

**Q2 — Completed all assigned trainings.** The pattern is *count of all rows = count of approved rows* per employee, done with `HAVING`. Two deliberate choices: (a) "completed" is interpreted as `approved`, because per OJT-003 an employee-marked completion isn't compliant until a supervisor approves it — this is exactly the kind of definition a QA should pin down with the PM before writing the report query; (b) the inner join means employees with **zero** assignments are excluded, since "completed all of nothing" is usually not what a compliance report wants (vacuous truth). If they should be included, switch to a LEFT JOIN and add `OR COUNT(et.id) = 0`.

**Q3 — Trainings per employee.** `LEFT JOIN` + `COUNT(et.id)` (not `COUNT(*)`) so unassigned employees show `0` instead of disappearing — a classic reporting bug. A second filtered count exposes completed vs total in one pass.

**Q4 — Expiring within 30 days.** `BETWEEN CURRENT_DATE AND CURRENT_DATE + 30 days` is inclusive on both ends, which matches CERT-003 and directly guards against the off-by-one defect logged as DEF-004. Expired certs are excluded on purpose — mixing "expired" into an "expiring soon" alert hides the more urgent category. `days_remaining` is computed so the alert can be prioritized.

**Q5 — Overdue trainings.** Overdue means past `due_date` and not yet `approved` — so `assigned`, `completed` (pending approval), and `rejected` all count as overdue, which is the compliance-safe interpretation. **Schema gap flagged:** the given `employee_trainings` table has no `due_date` column even though the requirements track due dates and overdue status; the query assumes it exists, and I'd raise this mismatch with the dev team as a finding.

**Q6 — Top 5 by completed trainings.** Filter to `approved` first (cheaper than counting then filtering), group, order by count with an alphabetical tie-break so the "top 5" is deterministic — without the tie-break, two runs can return different employees at rank 5.
