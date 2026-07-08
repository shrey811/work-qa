const EmployeePage = require('../pages/EmployeePage');

describe('Employee Management', () => {
  beforeEach(() => {
    cy.loginAs('supervisor');
  });

  it('creates an employee with valid data and shows it in the employee list', () => {
    const unique = Date.now();
    const employee = {
      name: 'Ram Karki',
      employeeId: `EMP-${unique}`,
      email: `ram.karki+${unique}@workforcepro.test`,
      department: 'Operations',
      supervisor: 'S. Shrestha'
    };

    EmployeePage.createEmployee(employee);

    cy.contains('[data-test="toast-success"]', /created/i).should('be.visible');
    EmployeePage.rowFor(employee.employeeId)
      .should('contain', employee.name)
      .and('contain', employee.department);
  });

  it('rejects a second employee with a duplicate email (EMP-002)', () => {
    // Arrange existing employee through the API for speed and isolation
    cy.apiCreateEmployee().then((existing) => {
      EmployeePage.createEmployee({
        name: 'Duplicate User',
        employeeId: `EMP-DUP-${Date.now()}`,
        email: existing.email,
        department: 'Operations',
        supervisor: 'S. Shrestha'
      });

      EmployeePage.errorBanner
        .should('be.visible')
        .and('contain.text', 'email');

      // The duplicate must not appear in the list
      cy.visit('/employees');
      cy.contains('[data-test^="employee-row"]', 'Duplicate User').should('not.exist');
    });
  });
});
