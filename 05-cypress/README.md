# WorkForcePro — Cypress E2E Suite

## Structure
```
cypress/
  e2e/            # 4 specs mapped to the assignment scope
  pages/          # Page Object Model (Login, Employee, Training, Certification)
  support/        # Custom commands: loginAs (session-cached), API seeding, date helper
  fixtures/       # Static test data
cypress.config.js # baseUrl, retries, viewport, role credentials via env
```

## Design decisions
- **POM + custom commands:** all selectors live in page objects; specs read as workflow steps.
- **API-seeded state:** every spec creates its own employee via `cy.apiCreateEmployee()` — no shared fixtures, no inter-spec ordering dependency, parallel-safe.
- **`data-test` selectors only:** resilient to CSS/text changes; documented contract with the front-end team.
- **Session-cached auth:** `cy.session()` logs in once per role per run instead of per test.
- **Boundary assertions:** the certification spec seeds day-15/day-30/day-45 data and asserts the day-30 inclusive edge — automation of the exact bug class in DEF-004.

## Running
```bash
npm install
npm run cy:run        # headless
npm run cy:report     # mochawesome HTML report → ./reports
```

## Note on execution
WorkForcePro is a specification, not a hosted application, so this suite runs against `baseUrl: http://localhost:3000` with an agreed `data-test` selector contract. The suite is structured to be pointed at a real build with zero changes beyond credentials — this is exactly how I'd deliver automation ahead of a UI freeze. A sample execution report format is included in `execution-report.md`.
