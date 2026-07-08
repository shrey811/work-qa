class EmployeePage {
  visit() { cy.visit('/employees'); }
  get createButton() { return cy.get('[data-test="employee-create"]'); }
  get nameInput() { return cy.get('[data-test="employee-name"]'); }
  get employeeIdInput() { return cy.get('[data-test="employee-id"]'); }
  get emailInput() { return cy.get('[data-test="employee-email"]'); }
  get departmentSelect() { return cy.get('[data-test="employee-department"]'); }
  get supervisorSelect() { return cy.get('[data-test="employee-supervisor"]'); }
  get saveButton() { return cy.get('[data-test="employee-save"]'); }
  get errorBanner() { return cy.get('[data-test="form-error"]'); }

  createEmployee({ name, employeeId, email, department, supervisor }) {
    this.visit();
    this.createButton.click();
    this.nameInput.type(name);
    this.employeeIdInput.type(employeeId);
    this.emailInput.type(email);
    this.departmentSelect.select(department);
    this.supervisorSelect.select(supervisor);
    this.saveButton.click();
  }

  rowFor(employeeId) {
    return cy.get(`[data-test="employee-row-${employeeId}"]`);
  }
}
module.exports = new EmployeePage();
