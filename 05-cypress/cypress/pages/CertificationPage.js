class CertificationPage {
  visitExpiring() { cy.visit('/certifications/expiring'); }
  get expiringList() { return cy.get('[data-test="expiring-certifications"]'); }
  get alertBadge() { return cy.get('[data-test="expiring-alert-badge"]'); }

  addForEmployee(employeeId, { name, expiryDate }) {
    cy.visit(`/employees/${employeeId}/certifications`);
    cy.get('[data-test="cert-add"]').click();
    cy.get('[data-test="cert-name"]').type(name);
    cy.get('[data-test="cert-expiry"]').type(expiryDate);
    cy.get('[data-test="cert-save"]').click();
  }
}
module.exports = new CertificationPage();
