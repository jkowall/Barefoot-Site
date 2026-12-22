import { defineConfig } from "@playwright/test";

const executablePath = process.env.PLAYWRIGHT_CHROME_EXECUTABLE;

export default defineConfig({
  testDir: "tests",
  timeout: 30_000,
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  // `npm test` runs Chromium. CI runs the other two in Playwright's own container.
  projects: [
    { name: "chromium", use: { browserName: "chromium", launchOptions: executablePath ? { executablePath } : {} } },
    { name: "firefox", use: { browserName: "firefox" } },
    { name: "webkit", use: { browserName: "webkit" } },
  ],
});
