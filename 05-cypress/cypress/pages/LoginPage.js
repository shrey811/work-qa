class LoginPage {
  visit() { cy.visit('/login'); }
  get username() { return cy.get('[data-test="login-username"]'); }
  get password() { return cy.get('[data-test="login-password"]'); }
  get submit() { return cy.get('[data-test="login-submit"]'); }

  login(username, password) {
    this.visit();
    this.username.clear().type(username);
    this.password.clear().type(password, { log: false });
    this.submit.click();
    cy.get('[data-test="dashboard"]').should('be.visible');
  }
}
module.exports = new LoginPage();
