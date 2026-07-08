const LoginPage = require('../pages/LoginPage');

// Session-cached login: authenticates once per role per run
Cypress.Commands.add('loginAs', (role) => {
  const creds = Cypress.env(role);
  cy.session(role, () => {
    LoginPage.login(creds.username, creds.password);
  });
  cy.visit('/');
});

// Create an employee via API for fast test setup (UI creation is tested
// in its own spec; everything else arranges state through the API)
Cypress.Commands.add('apiCreateEmployee', (overrides = {}) => {
  const unique = Date.now();
  const payload = {
    name: `Test User ${unique}`,
    employee_id: `EMP-${unique}`,
    email: `test.user+${unique}@workforcepro.test`,
    department: 'Operations',
    supervisor_id: 1,
    ...overrides
  };
  return cy
    .request('POST', '/api/employees', payload)
    .its('body');
});

Cypress.Commands.add('apiAssignTraining', (employeeId, trainingId, dueDate) => {
  return cy
    .request('POST', '/api/trainings/assign', {
      employee_id: employeeId,
      training_id: trainingId,
      due_date: dueDate
    })
    .its('body');
});

// Date helper: today + n days as YYYY-MM-DD
Cypress.Commands.add('futureDate', (days) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return cy.wrap(d.toISOString().slice(0, 10));
});
