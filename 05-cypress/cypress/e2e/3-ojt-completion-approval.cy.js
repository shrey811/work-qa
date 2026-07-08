const TrainingPage = require('../pages/TrainingPage');

describe('OJT Completion and Supervisor Approval (OJT-002, OJT-003)', () => {
  const MODULE = 'Forklift Safety';
  let employee;

  before(() => {
    cy.loginAs('supervisor');
    cy.apiCreateEmployee({ email: `ojt.flow+${Date.now()}@workforcepro.test` }).then((e) => {
      employee = e;
      cy.futureDate(14).then((dueDate) => cy.apiAssignTraining(e.id, 1, dueDate));
    });
  });

  it('employee marks assigned training as completed with date and notes', () => {
    cy.loginAs('employee');
    cy.futureDate(0).then((today) => {
      TrainingPage.complete(MODULE, {
        completionDate: today,
        notes: 'Completed practical assessment under supervision'
      });
    });

    TrainingPage.visitMyTrainings();
    TrainingPage.trainingRow(MODULE).should('contain', 'Pending Approval');
  });

  it('supervisor approves the completed training and status becomes Approved', () => {
    cy.loginAs('supervisor');
    TrainingPage.visitApprovals();
    TrainingPage.approve(MODULE);

    cy.contains('[data-test="toast-success"]', /approved/i).should('be.visible');
    cy.visit(`/employees/${employee.id}`);
    cy.contains('[data-test^="training-row"]', MODULE).should('contain', 'Approved');
  });

  it('employee cannot complete a training that was never assigned (OJT-004, API guard)', () => {
    cy.loginAs('employee');
    cy.request({
      method: 'POST',
      url: '/api/trainings/complete',
      failOnStatusCode: false,
      body: { training_id: 999, completion_date: '2026-07-08', notes: 'never assigned' }
    }).then((res) => {
      expect(res.status).to.be.oneOf([400, 403, 404, 422]);
    });
  });
});
