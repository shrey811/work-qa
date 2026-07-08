-- WorkForcePro SQL Validation
-- Dialect: PostgreSQL (notes for MySQL where syntax differs)
-- Schema:
--   employees(id, employee_id, name, email, department)
--   trainings(id, training_name)
--   employee_trainings(id, employee_id, training_id, status)
--     * assumed status values: 'assigned', 'completed', 'approved', 'rejected'
--     * assumed extra column due_date for Q5 (required by the "overdue" requirement;
--       flagged as a schema gap in query-explanations.md)
--   certifications(id, employee_id, certification_name, expiry_date)

-- ============================================================
-- 1. All employees and their departments
-- ============================================================
SELECT e.employee_id,
       e.name,
       e.department
FROM employees e
ORDER BY e.department, e.name;

-- ============================================================
-- 2. Employees who have completed ALL assigned trainings
--    ("completed" here = supervisor-approved, per OJT-003;
--     swap the IN list to ('completed','approved') if pre-approval counts)
-- ============================================================
SELECT e.employee_id, e.name
FROM employees e
JOIN employee_trainings et ON et.employee_id = e.id
GROUP BY e.id, e.employee_id, e.name
HAVING COUNT(*) = COUNT(*) FILTER (WHERE et.status = 'approved');
-- MySQL equivalent of the HAVING line:
-- HAVING COUNT(*) = SUM(CASE WHEN et.status = 'approved' THEN 1 ELSE 0 END);

-- ============================================================
-- 3. Count of trainings per employee
--    LEFT JOIN so employees with zero assignments still appear
-- ============================================================
SELECT e.employee_id,
       e.name,
       COUNT(et.id) AS total_trainings,
       COUNT(et.id) FILTER (WHERE et.status = 'approved') AS completed_trainings
FROM employees e
LEFT JOIN employee_trainings et ON et.employee_id = e.id
GROUP BY e.id, e.employee_id, e.name
ORDER BY total_trainings DESC;

-- ============================================================
-- 4. Certifications expiring within 30 days
--    Inclusive boundaries: today through today + 30 (CERT-003).
--    Already-expired certs are deliberately excluded (they are a
--    different alert category).
-- ============================================================
SELECT e.employee_id,
       e.name,
       c.certification_name,
       c.expiry_date,
       (c.expiry_date - CURRENT_DATE) AS days_remaining
FROM certifications c
JOIN employees e ON e.id = c.employee_id
WHERE c.expiry_date BETWEEN CURRENT_DATE AND CURRENT_DATE + INTERVAL '30 days'
ORDER BY c.expiry_date;
-- MySQL: WHERE c.expiry_date BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL 30 DAY)

-- ============================================================
-- 5. Employees with overdue trainings
--    Overdue = past due date and not yet approved
-- ============================================================
SELECT DISTINCT e.employee_id,
       e.name,
       t.training_name,
       et.due_date,
       et.status
FROM employee_trainings et
JOIN employees e ON e.id = et.employee_id
JOIN trainings t ON t.id = et.training_id
WHERE et.due_date < CURRENT_DATE
  AND et.status NOT IN ('approved')
ORDER BY et.due_date;

-- ============================================================
-- 6. Top 5 employees by completed trainings
--    Ties broken alphabetically for deterministic output
-- ============================================================
SELECT e.employee_id,
       e.name,
       COUNT(*) AS completed_count
FROM employee_trainings et
JOIN employees e ON e.id = et.employee_id
WHERE et.status = 'approved'
GROUP BY e.id, e.employee_id, e.name
ORDER BY completed_count DESC, e.name ASC
LIMIT 5;
