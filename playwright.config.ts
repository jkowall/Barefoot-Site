import { defineConfig } from "@playwright/test";

const executablePath = process.env.PLAYWRIGHT_CHROME_EXECUTABLE;

export default defineConfig({
  testDir: "tests",
  timeout: 30_000,
  forbidOnly: Boolean(process.env.CI),
  use: { browserName: "chromium", launchOptions: executablePath ? { executablePath } : {} },
});
