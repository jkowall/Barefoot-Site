import { defineConfig, type Project } from "@playwright/test";

// An installed Chrome, so that Chromium is not downloaded. CI also installs Firefox and WebKit.
const executablePath = process.env.PLAYWRIGHT_CHROME_EXECUTABLE;
const chromium: Project = { name: "chromium", use: { browserName: "chromium", launchOptions: executablePath ? { executablePath } : {} } };

export default defineConfig({
  testDir: "tests",
  timeout: 30_000,
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  projects: process.env.CI
    ? [chromium, { name: "firefox", use: { browserName: "firefox" } }, { name: "webkit", use: { browserName: "webkit" } }]
    : [chromium],
});
