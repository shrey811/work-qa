# Bonus — Rails Console Investigation

**Report:** "An employee can see OJT records belonging to another employee."

This is a horizontal authorization failure (IDOR) until proven otherwise — the same class as DEF-002 — so I treat it as a potential security incident, not a display bug.

## 1. Reproduce and scope (Rails console)

```ruby
# Identify the reporter and the record they saw
victim   = Employee.find_by(employee_id: "EMP-2001")
reporter = Employee.find_by(email: "reporter@company.com")

# What the reporter *should* see
reporter.employee_trainings.pluck(:id)

# What the endpoint actually returns — replicate the controller's query.
# Suspicion #1: an unscoped finder
EmployeeTraining.find(1234)                      # returns anyone's record — no ownership
# vs. the correct scoped form
reporter.employee_trainings.find(1234)           # raises RecordNotFound if not theirs

# Check the policy layer directly if Pundit/CanCanCan is used
OjtRecordPolicy.new(reporter_user, EmployeeTraining.find(1234)).show?
```

## 2. Confirm at the data layer (SQL)

```sql
-- Does the record the reporter saw belong to someone else?
SELECT et.id, et.employee_id, e.email AS owner_email
FROM employee_trainings et
JOIN employees e ON e.id = et.employee_id
WHERE et.id = 1234;

-- Are there duplicate/shared employee links that could explain it legitimately?
SELECT email, COUNT(*) FROM employees GROUP BY email HAVING COUNT(*) > 1;
```

If duplicate emails exist (DEF-001), the "leak" may actually be two employee rows resolving to the same login — a different root cause with the same symptom. Rule this out first.

## 3. Application logs

```bash
# Find the request that served the foreign record
grep "employee_trainings/1234" log/production.log
grep "GET /api/trainings" log/production.log | grep "user_id=<reporter>"
```

Look for: which controller/action served it, what `user_id` was on the session, and whether the params show an `employee_id` supplied by the client (a strong IDOR signal — identity should come from the session, never the request body).

## 4. Likely root causes (in order of probability)

1. **Unscoped query:** `EmployeeTraining.find(params[:id])` instead of `current_user.employee.employee_trainings.find(params[:id])`.
2. **Client-supplied identity:** endpoint trusts `params[:employee_id]` from the request instead of deriving the employee from the authenticated session.
3. **Missing/incorrect policy:** authorization check exists but tests the wrong relation (e.g., checks the supervisor relationship for an employee-role request).
4. **Legit-looking data problem:** duplicate employee records sharing an email, so the same person maps to two employee ids.

## 5. Validation approach for the fix

- Unit test on the scope: fetching another employee's record raises `ActiveRecord::RecordNotFound` / returns 403.
- Request specs for both roles: employee → own records only; supervisor → direct reports only.
- Add the Postman negative test (Complete/View unassigned or foreign record → 403) to the regression collection.
- One-off audit query for historical exposure: cross-check access logs against ownership to quantify how many foreign records were actually served, for the incident report.

## 6. Fix recommendations

- Scope every OJT query through the authenticated association: `current_employee.employee_trainings`.
- Enforce a policy object (Pundit) on show/complete/approve with tests, so scoping can't silently regress.
- Never accept `employee_id` from the client on employee-facing endpoints.
- Add a DB-level guard where practical (e.g., row-level security or a composite lookup by `(id, employee_id)`).
