const { defineConfig } = require('cypress');

module.exports = defineConfig({
  e2e: {
    baseUrl: 'http://localhost:3000',
    viewportWidth: 1280,
    viewportHeight: 800,
    defaultCommandTimeout: 8000,
    retries: { runMode: 1, openMode: 0 },
    video: true,
    screenshotOnRunFailure: true,
    env: {
      supervisor: { username: 'supervisor@example.com', password: 'Sup3rvisor!' },
      employee: { username: 'employee@example.com', password: 'Empl0yee!' }
    }
  }
});
