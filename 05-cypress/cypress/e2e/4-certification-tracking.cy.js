const CertificationPage = require('../pages/CertificationPage');

describe('Certification Expiry Tracking (CERT-002, CERT-003)', () => {
  let employee;

  before(() => {
    cy.loginAs('supervisor');
    cy.apiCreateEmployee({ email: `cert.flow+${Date.now()}@workforcepro.test` }).then((e) => (employee = e));
  });

  it('flags a certification expiring within 30 days, and only that one', () => {
    cy.loginAs('supervisor');

    // Boundary data: inside window (day 15), on the edge (day 30), outside (day 45)
    cy.futureDate(15).then((d) => CertificationPage.addForEmployee(employee.id, { name: 'First Aid Level 1', expiryDate: d }));
    cy.futureDate(30).then((d) => CertificationPage.addForEmployee(employee.id, { name: 'Fire Safety', expiryDate: d }));
    cy.futureDate(45).then((d) => CertificationPage.addForEmployee(employee.id, { name: 'Crane Operation', expiryDate: d }));

    CertificationPage.visitExpiring();
    CertificationPage.expiringList.within(() => {
      cy.contains('First Aid Level 1').should('be.visible');
      cy.contains('Fire Safety').should('be.visible');       // inclusive boundary (day 30)
      cy.contains('Crane Operation').should('not.exist');    // outside window
    });

    CertificationPage.alertBadge.should('contain', '2');
  });
});
