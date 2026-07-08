class TrainingPage {
  visitAssignment() { cy.visit('/trainings/assign'); }
  get employeeSelect() { return cy.get('[data-test="assign-employee"]'); }
  get moduleSelect() { return cy.get('[data-test="assign-module"]'); }
  get dueDateInput() { return cy.get('[data-test="assign-due-date"]'); }
  get assignButton() { return cy.get('[data-test="assign-submit"]'); }

  assign({ employee, module, dueDate }) {
    this.visitAssignment();
    this.employeeSelect.select(employee);
    this.moduleSelect.select(module);
    this.dueDateInput.type(dueDate);
    this.assignButton.click();
  }

  // Employee-side actions
  visitMyTrainings() { cy.visit('/my-trainings'); }
  trainingRow(moduleName) { return cy.contains('[data-test^="training-row"]', moduleName); }

  complete(moduleName, { completionDate, notes }) {
    this.visitMyTrainings();
    this.trainingRow(moduleName).find('[data-test="training-complete"]').click();
    cy.get('[data-test="completion-date"]').type(completionDate);
    cy.get('[data-test="completion-notes"]').type(notes);
    cy.get('[data-test="completion-submit"]').click();
  }

  // Supervisor-side approval
  visitApprovals() { cy.visit('/approvals'); }
  approvalRow(moduleName) { return cy.contains('[data-test^="approval-row"]', moduleName); }
  approve(moduleName) { this.approvalRow(moduleName).find('[data-test="approve"]').click(); }
  reject(moduleName) { this.approvalRow(moduleName).find('[data-test="reject"]').click(); }
}
module.exports = new TrainingPage();
