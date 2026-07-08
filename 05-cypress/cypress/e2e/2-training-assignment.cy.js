const TrainingPage = require('../pages/TrainingPage');

describe('Training Assignment (OJT-001)', () => {
  let employee;

  before(() => {
    cy.loginAs('supervisor');
    cy.apiCreateEmployee().then((e) => (employee = e));
  });

  it('supervisor assigns a training module and it appears in the employee record', () => {
    cy.loginAs('supervisor');
    cy.futureDate(14).then((dueDate) => {
      TrainingPage.assign({
        employee: employee.name,
        module: 'Forklift Safety',
        dueDate
      });

      cy.contains('[data-test="toast-success"]', /assigned/i).should('be.visible');

      // Verify from the employee record, not just the confirmation toast
      cy.visit(`/employees/${employee.id}`);
      cy.contains('[data-test^="training-row"]', 'Forklift Safety')
        .should('contain', 'Assigned')
        .and('contain', dueDate);
    });
  });
});
